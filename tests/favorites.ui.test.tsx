import { render, fireEvent, screen } from "@testing-library/react-native";
import { useSession, roleRequest } from "../src/features/auth/store/session";
import { FavoriteControl } from "../src/features/passenger/components/FavoriteControl";
import {
  changeFavorite,
  loadFavorites,
  useFavorites,
} from "../src/features/passenger/services/favorites";

jest.mock("../src/features/auth/store/session", () => ({
  ...jest.requireActual("../src/features/auth/store/session"),
  roleRequest: jest.fn(),
}));
const request = jest.mocked(roleRequest);
const route = { id: 71, usuario_id: 4, ruta_id: 16, micro_id: null };
const micro = { id: 72, usuario_id: 4, ruta_id: null, micro_id: 16 };
const ok = (data: unknown) => ({
  ok: true as const,
  data: { statusCode: 200, data },
});
function page(items: unknown[], current = 1, last = 1) {
  return ok({
    success: true,
    data: items,
    links: {},
    meta: { current_page: current, last_page: last },
  });
}
beforeEach(() => {
  request.mockReset();
  useSession.setState({ role: null });
  useSession.setState({ role: "pasajero", name: "Pasajero" });
});
test("carga las páginas y elimina únicamente el favorito de ruta", async () => {
  request
    .mockResolvedValueOnce(page([micro], 1, 2))
    .mockResolvedValueOnce(page([route], 2, 2));
  await loadFavorites();
  expect(useFavorites.getState().items).toEqual([micro, route]);
  request.mockResolvedValueOnce(ok({ success: true }));
  await Promise.all([
    changeFavorite("ruta_id", 16),
    changeFavorite("ruta_id", 16),
  ]);
  expect(request).toHaveBeenCalledTimes(3);
  expect(request.mock.calls[2][1]).toEqual({
    method: "DELETE",
    path: "mis-favoritos/71",
  });
  expect(useFavorites.getState().items).toEqual([micro]);
});
test("una respuesta tardía queda descartada aunque las cuentas tengan el mismo nombre", async () => {
  let finish!: (value: ReturnType<typeof page>) => void;
  request.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const pending = loadFavorites();
  useSession.setState({ role: null });
  useSession.setState({ role: "pasajero" });
  request.mockResolvedValueOnce(page([]));
  await loadFavorites();
  finish(page([route]));
  await pending;
  expect(useFavorites.getState().items).toEqual([]);
});
test("reconcilia un alta de resultado incierto desde el botón del mapa", async () => {
  request.mockResolvedValueOnce(page([]));
  await render(<FavoriteControl kind="ruta_id" id={16} />);
  request.mockResolvedValueOnce({
    ok: false,
    error: { code: "TIMEOUT", message: "Tiempo agotado" },
  });
  await fireEvent.press(await screen.findByText("Guardar ruta en favoritos"));
  expect(await screen.findByText(/No pudimos confirmar/)).toBeTruthy();
  request.mockResolvedValueOnce(page([route]));
  await fireEvent.press(screen.getByText("Actualizar favoritos"));
  expect(await screen.findByText("Quitar ruta de favoritos")).toBeTruthy();
  expect(request.mock.calls.map((call) => call[1].method ?? "GET")).toEqual([
    "GET",
    "POST",
    "GET",
  ]);
});
test("403 muestra el acceso restringido y bloquea escrituras", async () => {
  request.mockResolvedValueOnce({
    ok: false,
    error: { code: "HTTP", statusCode: 403, message: "Acceso restringido" },
  });
  await loadFavorites();
  await changeFavorite("micro_id", 16);
  expect(useFavorites.getState().phase).toBe("denied");
  expect(request).toHaveBeenCalledTimes(1);
});
