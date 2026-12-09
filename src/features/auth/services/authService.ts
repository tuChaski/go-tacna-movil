import { httpClient } from "../../../services/api/httpClient";
import { isRecord } from "../../../utils/validation";

export interface Registration {
  dni: string;
  nombre: string;
  apellido: string;
  telefono: string;
  correo: string;
  password: string;
}

export interface Profile {
  id?: number;
  dni?: string;
  nombre: string;
  apellido?: string;
  correo?: string;
  telefono?: string;
  rol: string;
  activo: boolean;
}
interface Grant {
  success: true;
  data: { token: string; usuario: Profile };
}

/** Comprueba solo los campos del perfil que consume la aplicación. */
function isProfile(value: unknown): value is Profile {
  return (
    isRecord(value) &&
    typeof value.nombre === "string" &&
    typeof value.rol === "string" &&
    typeof value.activo === "boolean"
  );
}

export function authenticate(
  path: "login" | "register",
  body: Registration | { correo: string; password: string },
) {
  return httpClient.request(
    { path: "auth/" + path, method: "POST", body },
    (v): v is Grant =>
      isRecord(v) &&
      v.success === true &&
      isRecord(v.data) &&
      typeof v.data.token === "string" &&
      v.data.token.length > 0 &&
      isProfile(v.data.usuario),
  );
}

export function readProfile(token: string) {
  return httpClient.request(
    { path: "auth/me", headers: { Authorization: "Bearer " + token } },
    (v): v is { success: true; data: Profile } =>
      isRecord(v) && v.success === true && isProfile(v.data),
  );
}

export function revoke(token: string) {
  return httpClient.request(
    {
      path: "auth/logout",
      method: "POST",
      headers: { Authorization: "Bearer " + token },
    },
    (v): v is { success: true } => isRecord(v) && v.success === true,
  );
}

export function saveProfile(token: string, body: Pick<Required<Profile>, "nombre" | "apellido" | "correo" | "telefono">) {
  return httpClient.request(
    { path: "auth/me", method: "PATCH", body, headers: { Authorization: "Bearer " + token } },
    (v): v is { success: true; data: Profile } => isRecord(v) && v.success === true && isProfile(v.data),
  );
}

export function savePassword(token: string, body: { password_actual: string; password: string; password_confirmation: string }) {
  return httpClient.request(
    { path: "auth/password/change", method: "POST", body, headers: { Authorization: "Bearer " + token } },
    (v): v is { success: true } => isRecord(v) && v.success === true,
  );
}
