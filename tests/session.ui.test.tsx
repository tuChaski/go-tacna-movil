import * as SecureStore from "expo-secure-store";
import { httpClient } from "../src/services/api/httpClient";
import {
  endSession,
  enter,
  restore,
  useSession,
} from "../src/features/auth/store/session";

jest.mock("expo-secure-store", () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));
const api = jest.spyOn(httpClient, "request");
const credentials = { correo: "prueba@example.test", password: "ejemplo" };
const token = (seconds: number) =>
  "header." +
  Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + seconds }),
  ).toString("base64url") +
  ".signature";
const profile = (rol: string) => ({ rol, nombre: "Prueba", activo: true });
function ok(data: unknown) {
  return { ok: true as const, data: { data, statusCode: 200 } };
}

afterEach(async () => {
  api.mockResolvedValue(ok({ success: true }));
  await endSession();
  jest.clearAllMocks();
});

test.each(["pasajero", "conductor"])(
  "abre sesión %s y conserva únicamente el token",
  async (rol) => {
    const jwt = token(3600);
    api.mockResolvedValueOnce(
      ok({ success: true, data: { usuario: profile(rol), token: jwt } }),
    );
    await enter("login", credentials);
    expect(useSession.getState().role).toBe(rol);
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      expect.any(String),
      jwt,
    );
    api.mockResolvedValueOnce(ok({ success: true }));
    await endSession();
    expect(useSession.getState().role).toBeNull();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalled();
    expect(api).toHaveBeenLastCalledWith(
      expect.objectContaining({
        path: "auth/logout",
        headers: { Authorization: "Bearer " + jwt },
      }),
      expect.any(Function),
    );
  },
);

test("dos intentos de ingreso simultáneos producen una sola solicitud HTTP", async () => {
  const denied = { ok: false as const, error: { code: "HTTP" as const, statusCode: 401, message: "Inválido" } };
  api.mockResolvedValue(denied);
  // La segunda pulsación llega antes de que se procese la respuesta de la primera.
  await Promise.all([enter("login", credentials), enter("login", credentials)]);
  expect(api).toHaveBeenCalledTimes(1);
  expect(useSession.getState().busy).toBe(false);
  await enter("login", credentials);
  expect(api).toHaveBeenCalledTimes(2);
});

test("el panel administrativo queda fuera del móvil", async () => {
  api.mockResolvedValueOnce(
    ok({
      success: true,
      data: { usuario: profile("admin_empresa"), token: token(100) },
    }),
  );
  api.mockResolvedValueOnce(ok({ success: true }));
  await enter("login", credentials);
  expect(useSession.getState().role).toBeNull();
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
});

test("restaura con el perfil de Core y retira el acceso si Core invalida el token", async () => {
  jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(token(300));
  api.mockResolvedValueOnce(ok({ success: true, data: profile("conductor") }));
  await restore();
  expect(useSession.getState().role).toBe("conductor");
  api.mockResolvedValueOnce({
    ok: false,
    error: { code: "HTTP", statusCode: 401, message: "Inválido" },
  });
  await restore();
  expect(useSession.getState().role).toBeNull();
  expect(SecureStore.deleteItemAsync).toHaveBeenCalled();
});

test("al recuperar sin red conserva el token para reintentar sin habilitar la consola", async () => {
  jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(token(300));
  api.mockResolvedValueOnce({
    ok: false,
    error: { code: "NETWORK", message: "Sin conexión" },
  });
  await restore();
  expect(useSession.getState().role).toBeNull();
  expect(SecureStore.deleteItemAsync).not.toHaveBeenCalled();
  api.mockResolvedValueOnce(ok({ success: true, data: profile("conductor") }));
  await restore();
  expect(useSession.getState().role).toBe("conductor");
});

test("un token vencido al reabrir exige identificarse nuevamente", async () => {
  jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(token(-10));
  api.mockResolvedValueOnce(ok({ success: true }));
  await restore();
  expect(useSession.getState().role).toBeNull();
  expect(useSession.getState().notice).toMatch(/venció/);
});

test("el token vence también mientras la consola sigue abierta", async () => {
  jest.useFakeTimers();
  try {
    api.mockResolvedValueOnce(
      ok({
        success: true,
        data: { usuario: profile("conductor"), token: token(10) },
      }),
    );
    await enter("login", credentials);
    expect(useSession.getState().role).toBe("conductor");
    api.mockResolvedValueOnce(ok({ success: true }));
    await jest.advanceTimersByTimeAsync(11000);
    expect(useSession.getState().role).toBeNull();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalled();
  } finally {
    jest.useRealTimers();
  }
});

test("si el dispositivo no puede guardar el JWT, revoca el acceso recién emitido", async () => {
  api.mockResolvedValueOnce(
    ok({
      success: true,
      data: { usuario: profile("pasajero"), token: token(120) },
    }),
  );
  api.mockResolvedValueOnce(ok({ success: true }));
  jest.mocked(SecureStore.setItemAsync).mockRejectedValueOnce(new Error());
  await enter("login", credentials);
  expect(useSession.getState().role).toBeNull();
  expect(api).toHaveBeenLastCalledWith(
    expect.objectContaining({ path: "auth/logout" }),
    expect.any(Function),
  );
});

test("el cierre sin red retira el acceso local y comunica el resultado", async () => {
  api.mockResolvedValueOnce(
    ok({
      success: true,
      data: { usuario: profile("pasajero"), token: token(300) },
    }),
  );
  await enter("login", credentials);
  api.mockResolvedValueOnce({
    ok: false,
    error: { code: "NETWORK", message: "Sin red" },
  });
  await endSession();
  expect(useSession.getState().role).toBeNull();
  expect(useSession.getState().notice).toMatch(/este dispositivo/);
  expect(SecureStore.deleteItemAsync).toHaveBeenCalled();
});
