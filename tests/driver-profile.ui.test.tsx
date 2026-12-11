import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { router } from "expo-router";
import DriverProfileScreen from "../src/app/driver-profile";
import { getDriverProfile } from "../src/features/driver/services/assignment";
import { endSession, getCachedProfile, loadAccount } from "../src/features/auth/store/session";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true } }));
jest.mock("../src/features/driver/services/assignment", () => ({ getDriverProfile: jest.fn() }));
jest.mock("../src/features/auth/store/session", () => ({
  getCachedProfile: jest.fn(), loadAccount: jest.fn(), endSession: jest.fn(),
}));
const profile = { nombre: "Luis", apellido: "Montoya", rol: "conductor", activo: true };

test("el perfil concentra placa, ruta, empresa y accesos de cuenta", async () => {
  jest.mocked(getCachedProfile).mockReturnValue(profile);
  jest.mocked(loadAccount).mockResolvedValue({ ok: true,
    data: { statusCode: 200, data: { success: true, data: profile } } });
  jest.mocked(getDriverProfile).mockResolvedValue({ ok: true,
    data: { statusCode: 200, data: { success: true, data: {
      empresa: { razon_social: "Transportes Tacna" },
      micro_actual: { id: 17, ruta_id: 4, placa: "Z7A-218", estado: "disponible",
        ruta: { id: 4, nombre_ruta: "Ruta 16 Centro", activo: true, trazado_ruta: null } },
    } } } });
  await render(<DriverProfileScreen />);
  expect(await screen.findByText("Z7A-218", { exact: false })).toBeTruthy();
  expect(screen.getByText("Luis Montoya")).toBeTruthy();
  expect(screen.getByText("Transportes Tacna")).toBeTruthy();
  expect(screen.getByText("Ruta 16 Centro")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Editar perfil" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Cambiar contraseña" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Cerrar sesión" })).toBeTruthy();
  fireEvent.press(screen.getByRole("button", { name: "Cerrar sesión" }));
  await waitFor(() => expect(endSession).toHaveBeenCalledTimes(1));
  expect(router.replace).toHaveBeenCalledWith("/");
});
