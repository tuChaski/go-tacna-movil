import { render, screen, waitFor } from "@testing-library/react-native";
import { DriverAssignmentScreen } from "../src/features/driver/screens/DriverAssignmentScreen";
import { DriverMap } from "../src/features/driver/components/DriverMap";
import { getDriverProfile, isDriverProfile } from "../src/features/driver/services/assignment";

jest.mock("expo-router", () => ({ router: { push: jest.fn() }, useIsFocused: () => true }));
jest.mock("../src/features/driver/services/assignment", () => ({
  ...jest.requireActual("../src/features/driver/services/assignment"),
  getDriverProfile: jest.fn(),
}));
jest.mock("../src/features/passenger/hooks/usePassengerLocation", () => ({
  usePassengerLocation: () => ({ reference: undefined, accuracy: undefined, notice: "", busy: false, locate: jest.fn() }),
}));
jest.mock("../src/features/driver/components/DriverMap", () => ({
  DriverMap: jest.fn(() => null),
}));
jest.mock("../src/features/driver/components/LiveTripControls", () => ({
  LiveTripControls: () => null,
}));

const empresa = { razon_social: "Transportes Lomas del Sur" };
const assigned = {
  empresa,
  micro_actual: {
    id: 17, ruta_id: 4, placa: "Z7A-218", estado: "disponible",
    ruta: { id: 4, nombre_ruta: "Ruta 16 Viñani - La Cultura", activo: true,
      trazado_ruta: { type: "LineString" as const, coordinates: [[-70.25, -18.01], [-70.24, -18.01]] as [number, number][] } },
  },
};

beforeEach(() => jest.clearAllMocks());

test("valida la asignación real y rechaza geometría mal formada", () => {
  expect(isDriverProfile({ success: true, data: { empresa } })).toBe(true);
  expect(isDriverProfile({ success: true, data: assigned })).toBe(true);
  expect(isDriverProfile({ success: true, data: { empresa, micro_actual: {} } })).toBe(false);
  expect(isDriverProfile({ success: true, data: { ...assigned, micro_actual: {
    ...assigned.micro_actual, ruta: { ...assigned.micro_actual.ruta, trazado_ruta: { type: "Point", coordinates: [] } },
  } } })).toBe(false);
});

test("muestra mapa y controles sin datos administrativos en la pantalla principal", async () => {
  jest.mocked(getDriverProfile).mockResolvedValue({
    ok: true, data: { statusCode: 200, data: { success: true, data: assigned } },
  });
  await render(<DriverAssignmentScreen />);
  await waitFor(() => expect(jest.mocked(DriverMap).mock.lastCall?.[0].profile).toEqual(assigned));
  expect(screen.getByText("Go Tacna")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Mi perfil de conductor" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Gestionar contacto de WhatsApp" })).toBeTruthy();
  expect(screen.queryByText("Z7A-218")).toBeNull();
  expect(screen.queryByText("Actualizar asignación")).toBeNull();
});

test("sin unidad conserva mapa y explica la falta de asignación", async () => {
  jest.mocked(getDriverProfile).mockResolvedValue({
    ok: true, data: { statusCode: 200, data: { success: true, data: { empresa } } },
  });
  await render(<DriverAssignmentScreen />);
  expect(await screen.findByText("Aún no tienes una unidad asignada.")).toBeTruthy();
  expect(jest.mocked(DriverMap)).toHaveBeenCalled();
});
