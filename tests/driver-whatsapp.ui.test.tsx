import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import DriverWhatsappScreen from "../src/app/driver-whatsapp";
import { getDriverWhatsapp, updateDriverWhatsapp } from "../src/features/driver/services/whatsapp";
import { getCachedProfile, loadAccount } from "../src/features/auth/store/session";

jest.mock("expo-router", () => ({ router: { back: jest.fn() } }));
jest.mock("../src/features/driver/services/whatsapp", () => ({
  getDriverWhatsapp: jest.fn(), updateDriverWhatsapp: jest.fn(),
}));
jest.mock("../src/features/auth/store/session", () => ({
  getCachedProfile: jest.fn(), loadAccount: jest.fn(),
}));
const profile = { nombre: "Ana", apellido: "Torres", telefono: "912345678", rol: "conductor", activo: true };
const response = (autorizado: boolean, numero: string | null) => ({
  ok: true as const,
  data: { statusCode: 200, data: { success: true as const, data: {
    autorizado, numero, telefono_perfil_disponible: true,
  } } },
});
beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(getCachedProfile).mockReturnValue(profile);
  jest.mocked(loadAccount).mockResolvedValue({ ok: true,
    data: { statusCode: 200, data: { success: true, data: profile } } });
  jest.mocked(getDriverWhatsapp).mockResolvedValue(response(true, "51912345678"));
  jest.mocked(updateDriverWhatsapp).mockResolvedValue(response(true, "51987654321"));
});

test("muestra el número del perfil y guarda otro celular válido sin recargar", async () => {
  await render(<DriverWhatsappScreen />);
  expect(await screen.findByText("+51 912345678")).toBeTruthy();
  await act(async () => fireEvent.press(screen.getByText("Usar otro número")));
  await act(async () => fireEvent.changeText(screen.getByLabelText("Número de WhatsApp"), "812345678"));
  expect(screen.getByLabelText("Número de WhatsApp").props.value).toBe("812345678");
  await act(async () => fireEvent.press(screen.getByText("Guardar cambios")));
  expect(await screen.findByText(/Ingresa un celular/)).toBeTruthy();
  expect(updateDriverWhatsapp).not.toHaveBeenCalled();
  await act(async () => fireEvent.changeText(screen.getByLabelText("Número de WhatsApp"), "987654321"));
  await act(async () => fireEvent.press(screen.getByText("Guardar cambios")));
  expect(updateDriverWhatsapp).toHaveBeenCalledWith({ autorizado: true, numero: "987654321", usar_telefono_perfil: false });
  expect(await screen.findByText("Contacto guardado.")).toBeTruthy();
});

test("retira el consentimiento y oculta la selección del número", async () => {
  jest.mocked(updateDriverWhatsapp).mockResolvedValue(response(false, null));
  await render(<DriverWhatsappScreen />);
  await screen.findByText("+51 912345678");
  await act(async () => fireEvent(screen.getByLabelText("Permitir contacto"), "valueChange", false));
  expect(screen.queryByText("Usar otro número")).toBeNull();
  await act(async () => fireEvent.press(screen.getByText("Guardar cambios")));
  await waitFor(() => expect(updateDriverWhatsapp).toHaveBeenCalledWith({ autorizado: false, usar_telefono_perfil: false }));
  expect(screen.getByText("Contacto desactivado.")).toBeTruthy();
});
