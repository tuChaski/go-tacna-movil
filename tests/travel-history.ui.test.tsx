import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Linking } from "react-native";
import MyTripsScreen from "../src/app/my-trips";
import TripRecordScreen from "../src/app/trip-record";
import { getTravelSettings, listTravels, getTravel, getTravelContact, setTravelSettings } from "../src/features/passenger/services/travelHistory";

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  useIsFocused: () => true,
  useLocalSearchParams: () => ({ id: "8" }),
}));
jest.mock("../src/features/passenger/services/travelHistory", () => ({
  getTravelSettings: jest.fn(), listTravels: jest.fn(), getTravel: jest.fn(),
  getTravelContact: jest.fn(), setTravelSettings: jest.fn(),
  deleteTravel: jest.fn(), deleteAllTravels: jest.fn(),
}));

const trip = {
  id: 8, tipo: "confirmado" as const, estado: "confirmado_por_pasajero",
  micro_id: 7, ruta_id: 2, placa: "Z7A-218", ruta: "Ruta 2", fecha: "2026-12-09T10:00:00.000Z",
  contacto_disponible: true,
};
const success = <T,>(data: T) => ({ ok: true as const, data: { statusCode: 200, data: { success: true as const, data } } });

test("Mis viajes distingue un abordaje de un micro consultado y permite gestionar la opción", async () => {
  jest.mocked(listTravels).mockResolvedValue({ ok: true, data: { statusCode: 200,
    data: { success: true, data: [trip, { ...trip, id: 9, tipo: "consultado", contacto_disponible: false }],
      meta: { current_page: 1, last_page: 1, total: 2 } } } });
  jest.mocked(getTravelSettings).mockResolvedValue(success({ historial_consultas: false, conservacion_dias: 180 }));
  jest.mocked(setTravelSettings).mockResolvedValue(success({ historial_consultas: true, conservacion_dias: 180 }));
  await render(<MyTripsScreen />);
  expect(await screen.findByText(/Viaje confirmado por ti/)).toBeTruthy();
  expect(screen.getByText(/Micro consultado/)).toBeTruthy();
  await fireEvent(screen.getByRole("switch"), "valueChange", true);
  await waitFor(() => expect(setTravelSettings).toHaveBeenCalledWith(true));
});

test("el contacto abre un borrador revisable y nunca envía el mensaje", async () => {
  jest.mocked(getTravel).mockResolvedValue(success(trip));
  jest.mocked(getTravelContact).mockResolvedValue(success({
    url_base: "https://wa.me/51912345678",
    mensaje_sugerido: "Hola, olvidé un objeto. Descripción: ",
    aviso: "Consulta cuando el conductor no esté manejando.",
  }));
  jest.spyOn(Linking, "canOpenURL").mockResolvedValue(true);
  const open = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
  await render(<TripRecordScreen />);
  await fireEvent.press(await screen.findByRole("button", { name: "Contactar por WhatsApp" }));
  const field = await screen.findByLabelText("Mensaje para el conductor");
  await fireEvent.changeText(field, "Encontré mi viaje; olvidé una mochila.");
  expect(open).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("button", { name: "Revisar en WhatsApp" }));
  await waitFor(() => expect(open).toHaveBeenCalledWith(
    "https://wa.me/51912345678?text=Encontr%C3%A9%20mi%20viaje%3B%20olvid%C3%A9%20una%20mochila."
  ));
});
