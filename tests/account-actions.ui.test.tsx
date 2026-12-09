import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { AccountActions } from "../src/features/auth/components/AccountActions";
import { endSession, useSession } from "../src/features/auth/store/session";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("../src/features/auth/store/session", () => ({
  useSession: jest.fn(),
  endSession: jest.fn(),
  getCachedProfile: jest.fn(() => ({ apellido: "Prueba" })),
}));

beforeEach(() => jest.clearAllMocks());

test("la cuenta compacta abre el perfil y reserva el cierre para la vista de cuenta", async () => {
  jest
    .mocked(useSession)
    .mockReturnValue({
      role: "pasajero",
      name: "Pasajero de prueba",
      busy: false,
    } as never);
  await render(<AccountActions compact />);
  expect(screen.getByText("PP")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Cerrar sesión" })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Mi cuenta" }));
  expect(router.push).toHaveBeenCalledWith("/account");
  expect(endSession).not.toHaveBeenCalled();
});

test("el invitado ve un avatar distinto y puede abrir Mi cuenta", async () => {
  jest.mocked(useSession).mockReturnValue({ role: null, name: "", busy: false } as never);
  await render(<AccountActions compact />);
  await fireEvent.press(screen.getByRole("button", { name: "Mi cuenta" }));
  expect(router.push).toHaveBeenCalledWith("/account");
});

test("el conductor conserva el cierre cuando su consola permite acciones de cuenta", async () => {
  jest
    .mocked(useSession)
    .mockReturnValue({
      role: "conductor",
      name: "Conductor de prueba",
      busy: false,
    } as never);
  await render(<AccountActions />);
  expect(screen.queryByRole("button", { name: "Mi cuenta" })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Cerrar sesión" }));
  expect(endSession).toHaveBeenCalledTimes(1);
});
