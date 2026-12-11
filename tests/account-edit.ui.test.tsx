import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { router } from "expo-router";
import EditProfile from "../src/app/edit-profile";
import ChangePassword from "../src/app/change-password";
import { changeOwnPassword, updateOwnProfile } from "../src/features/auth/store/session";

jest.mock("expo-router", () => ({ router: { back: jest.fn(), replace: jest.fn() } }));
jest.mock("../src/features/auth/store/session", () => ({
  getCachedProfile: () => ({ id: 1, dni: "12345678", nombre: "Ana", apellido: "Torres", correo: "ana@example.com", telefono: "999111222", rol: "pasajero", activo: true }),
  updateOwnProfile: jest.fn(), changeOwnPassword: jest.fn(),
}));

test("el perfil conserva DNI y guarda solo campos editables", async () => {
  jest.mocked(updateOwnProfile).mockResolvedValueOnce({ ok: true } as never);
  await render(<EditProfile />);
  expect(screen.getByText("DNI · 12345678")).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText("Nombres"), "María");
  await fireEvent.press(screen.getByRole("button", { name: "Guardar cambios" }));
  await waitFor(() => expect(updateOwnProfile).toHaveBeenCalledWith({
    nombre: "María", apellido: "Torres", correo: "ana@example.com", telefono: "999111222",
  }));
  expect(router.replace).toHaveBeenCalledWith("/account");
});

test("la contraseña nueva debe coincidir y cierra la vista tras guardarse", async () => {
  jest.mocked(changeOwnPassword).mockResolvedValueOnce({ ok: true } as never);
  await render(<ChangePassword />);
  await fireEvent.changeText(screen.getByLabelText("Contraseña actual"), "anterior123");
  await fireEvent.changeText(screen.getByLabelText("Nueva contraseña"), "nueva12345");
  await fireEvent.changeText(screen.getByLabelText("Confirmar contraseña"), "distinta123");
  await fireEvent.press(screen.getByRole("button", { name: "Cambiar contraseña" }));
  expect(changeOwnPassword).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText("Confirmar contraseña"), "nueva12345");
  await fireEvent.press(screen.getByRole("button", { name: "Cambiar contraseña" }));
  await waitFor(() => expect(changeOwnPassword).toHaveBeenCalledWith({
    password_actual: "anterior123", password: "nueva12345", password_confirmation: "nueva12345",
  }));
  expect(router.replace).toHaveBeenCalledWith("/login");
});

test("editar perfil rechaza un celular que no comienza en 9", async () => {
  jest.mocked(updateOwnProfile).mockClear();
  await render(<EditProfile />);
  await fireEvent.changeText(screen.getByLabelText("Número de celular"), "812345678");
  await fireEvent.press(screen.getByRole("button", { name: "Guardar cambios" }));
  expect(screen.getByText("Celular: nueve dígitos, empieza en 9.")).toBeTruthy();
  expect(updateOwnProfile).not.toHaveBeenCalled();
});
