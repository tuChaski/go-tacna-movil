import { toByteArray } from "base64-js";
import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { httpClient, type HttpRequest } from "../../../services/api/httpClient";
import { failure, type Validator } from "../../../types/api";
import { socketClient } from "../../../services/websocket/socketClient";
import { env } from "../../../config/env";
import {
  authenticate,
  readProfile,
  revoke,
  saveProfile,
  savePassword,
  type Profile,
  type Registration,
} from "../services/authService";

// Cada entorno conserva su propio token para evitar enviarlo a otra API.
const key =
  "gotacna.session." +
  Array.from(env.apiBaseUrl ?? "", (c) =>
    c.charCodeAt(0).toString(16).padStart(4, "0"),
  ).join("");
type Role = "pasajero" | "conductor";
interface Session {
  // Identifica el acceso actual sin exponer el token ni depender del nombre del pasajero.
  generation: number;
  ready: boolean;
  busy: boolean;
  role: Role | null;
  name: string;
  notice: string;
}
export const useSession = create<Session>(() => ({
  generation: 0,
  ready: false,
  busy: false,
  role: null,
  name: "",
  notice: "",
}));
const update = useSession.setState;
let currentToken: string | null = null;
let cachedProfile: Profile | undefined;
export function getCachedProfile() { return cachedProfile; }

// Solo el rol pasajero confirmado presenta su credencial al canal de pasajeros.
useSession.subscribe((next, previous) => {
  if (next.role !== previous.role || next.generation !== previous.generation) {
    socketClient.setPassengerToken(next.role === "pasajero" ? currentToken : null);
  }
});

/** Consulta el perfil con el token privado vigente. Descarta respuestas de una
 * cuenta que haya salido durante la petición y aplica el cierre ante un rechazo. */
export async function loadAccount() {
  const token = currentToken;
  if (!token || !useSession.getState().role)
    return failure("CANCELLED", "Inicia sesión para consultar tu cuenta.");
  const result = await readProfile(token);
  if (currentToken !== token)
    return failure("CANCELLED", "La sesión ha cambiado.");
  if (result.ok) cachedProfile = result.data.data.data;
  if (!result.ok && [401, 403].includes(result.error.statusCode ?? 0))
    await endSession("Tu sesión ya no está activa.");
  return result;
}

export async function updateOwnProfile(body: Pick<Required<Profile>, "nombre" | "apellido" | "correo" | "telefono">) {
  const token = currentToken;
  if (!token) return failure("CANCELLED", "Inicia sesión para continuar.");
  const result = await saveProfile(token, body);
  if (token !== currentToken) return failure("CANCELLED", "La sesión ha cambiado.");
  if (result.ok) {
    cachedProfile = result.data.data.data;
    update({ name: cachedProfile.nombre });
  }
  return result;
}

export async function changeOwnPassword(body: { password_actual: string; password: string; password_confirmation: string }) {
  const token = currentToken;
  if (!token) return failure("CANCELLED", "Inicia sesión para continuar.");
  const result = await savePassword(token, body);
  if (token !== currentToken) return failure("CANCELLED", "La sesión ha cambiado.");
  if (result.ok) await endSession("Contraseña actualizada. Inicia sesión nuevamente.");
  return result;
}

/** Firma peticiones privadas del rol indicado en la misma sesión que las solicitó. Si el
 * usuario sale durante la consulta, se descarta el resultado privado. */
export async function roleRequest<T>(
  role: Role,
  request: HttpRequest,
  validate: Validator<T>,
) {
  const token = currentToken;
  if (!token || useSession.getState().role !== role) {
    return failure("CANCELLED", "Inicia sesión para continuar.");
  }
  const result = await httpClient.request(
    {
      ...request,
      headers: { ...request.headers, Authorization: "Bearer " + token },
    },
    validate,
  );
  if (currentToken !== token)
    return failure("CANCELLED", "La sesión ha cambiado.");
  if (!result.ok && result.error.statusCode === 401)
    await endSession("Tu sesión ya no está activa.");
  return result;
}
/** Conserva el contrato de las operaciones de recorrido del conductor. */
export function driverRequest<T>(request: HttpRequest, validate: Validator<T>) {
  return roleRequest("conductor", request, validate);
}
let expiration: ReturnType<typeof setTimeout> | undefined;

/** La firma y el rol los verifica Core. El vencimiento local permite retirar la vista aunque se pierda la red. */
function scheduleExpiration(token: string) {
  clearTimeout(expiration);
  const payload = token.split(".")[1];
  const bytes = toByteArray(
    payload.padEnd(Math.ceil(payload.length / 4) * 4, "="),
  );
  const claims = JSON.parse(String.fromCharCode(...bytes));
  if (!Number.isFinite(claims.exp) || claims.exp * 1000 <= Date.now())
    throw new Error("La sesión venció.");
  const deadline = claims.exp * 1000;
  function checkExpiration() {
    const remaining = deadline - Date.now();
    if (remaining > 0) {
      expiration = setTimeout(checkExpiration, Math.min(2147483647, remaining));
    } else if (currentToken === token) {
      void endSession("Tu sesión venció. Inicia sesión nuevamente.");
    }
  }
  checkExpiration();
}

function allowed(role: string): role is Role {
  return role === "conductor" || role === "pasajero";
}

/** Elimina primero el acceso en memoria y después las credenciales del dispositivo. */
export async function endSession(notice = "") {
  const token = currentToken;
  currentToken = null;
  cachedProfile = undefined;
  clearTimeout(expiration);
  update({ role: null, name: "", notice, busy: true });
  try {
    if (Platform.OS !== "web") await SecureStore.deleteItemAsync(key);
  } catch {
    update({
      notice:
        "No se pudo limpiar el almacenamiento seguro. Vuelve a intentar el cierre.",
    });
  } finally {
    // La limpieza local ya terminó: no bloquear la pantalla inicial mientras
    // el servidor confirma la revocación del token anterior.
    update({ busy: false, ready: true });
    if (token) {
      const revoked = await revoke(token);
      if (
        currentToken === null &&
        !revoked.ok &&
        !notice &&
        !useSession.getState().notice &&
        revoked.error.statusCode !== 401
      ) {
        update({
          notice:
            "Saliste de este dispositivo. No se pudo confirmar el cierre en el servidor.",
        });
      }
    }
  }
}

/** Abre una sola solicitud por pulsación y publica el rol después de proteger el token. */
export async function enter(
  path: "login" | "register",
  body: Registration | { correo: string; password: string },
) {
  if (useSession.getState().busy) return;
  update({ busy: true, notice: "" });
  try {
    const result = await authenticate(path, body);
    if (!result.ok) {
      const status = result.error.statusCode;
      update({
        notice:
          status === 401
            ? "Correo o contraseña incorrectos."
            : status === 422
              ? "Revisa los datos. El DNI o correo pueden estar registrados."
              : result.error.message,
      });
      return;
    }
    const { token, usuario } = result.data.data.data;
    if (!allowed(usuario.rol) || !usuario.activo) {
      await revoke(token);
      update({
        notice:
          "Esta cuenta no tiene acceso móvil. Para administración, utiliza el panel web.",
      });
      return;
    }
    try {
      scheduleExpiration(token);
      if (Platform.OS !== "web") await SecureStore.setItemAsync(key, token);
    } catch {
      await revoke(token);
      update({
        notice: "No se pudo guardar una sesión segura en este dispositivo.",
      });
      return;
    }
    currentToken = token;
    cachedProfile = usuario;
    update({
      role: usuario.rol,
      name: usuario.nombre,
      ready: true,
      generation: useSession.getState().generation + 1,
    });
  } catch {
    update({
      notice: "No se pudo iniciar una sesión segura. Intenta nuevamente.",
    });
  } finally {
    update({ busy: false });
  }
}

/** Recupera el token privado y consulta el rol vigente antes de habilitar la consola. */
export async function restore() {
  if (useSession.getState().busy) return;
  update({ busy: true });
  try {
    const token =
      currentToken ??
      (Platform.OS === "web" ? null : await SecureStore.getItemAsync(key));
    if (!token) {
      update({ notice: "" });
      return;
    }
    currentToken = token;
    try {
      scheduleExpiration(token);
    } catch {
      await endSession("Tu sesión venció. Inicia sesión nuevamente.");
      return;
    }
    const result = await readProfile(token);
    if (currentToken !== token) return;
    if (!result.ok) {
      if ([401, 403].includes(result.error.statusCode ?? 0))
        await endSession("Tu sesión ya no está activa.");
      else
        update({
          role: null,
          name: "",
          notice:
            "No se pudo verificar tu sesión. Puedes explorar como invitado o reintentar.",
        });
      return;
    }
    const profile = result.data.data.data;
    cachedProfile = profile;
    if (!allowed(profile.rol) || !profile.activo) {
      await endSession("Cuenta sin acceso móvil.");
      return;
    }
    update({ role: profile.rol, name: profile.nombre, notice: "" });
  } catch {
    update({
      role: null,
      name: "",
      notice: "No se pudo recuperar la sesión segura.",
    });
  } finally {
    update({ ready: true, busy: false });
  }
}
