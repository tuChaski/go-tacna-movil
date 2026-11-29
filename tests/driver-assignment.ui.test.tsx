import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";
import { DriverAssignmentScreen } from "../src/features/driver/screens/DriverAssignmentScreen";
import {
  getDriverProfile,
  isDriverProfile,
} from "../src/features/driver/services/assignment";

jest.mock("../src/features/driver/services/assignment", () => ({
  ...jest.requireActual("../src/features/driver/services/assignment"),
  getDriverProfile: jest.fn(),
}));
jest.mock("../src/features/auth/components/AccountActions", () => ({
  AccountActions: () => null,
}));

const empresa = { razon_social: "Transportes Lomas del Sur" };
const assigned = {
  empresa,
  micro_actual: {
    placa: "Z7A-218",
    estado: "disponible",
    ruta: { nombre_ruta: "Viñani - La Cultura", activo: true },
  },
};

test("distingue relaciones opcionales de una respuesta inválida", () => {
  expect(isDriverProfile({ success: true, data: { empresa } })).toBe(true);
  expect(isDriverProfile({ success: true, data: assigned })).toBe(true);
  expect(
    isDriverProfile({ success: true, data: { empresa, micro_actual: {} } }),
  ).toBe(false);
});

test("la consola permite actualizar una asignación inicialmente vacía", async () => {
  const get = jest.mocked(getDriverProfile);
  get.mockResolvedValueOnce({
    ok: true,
    data: { statusCode: 200, data: { success: true, data: { empresa } } },
  });
  get.mockResolvedValueOnce({
    ok: true,
    data: { statusCode: 200, data: { success: true, data: assigned } },
  });
  await render(<DriverAssignmentScreen />);
  expect(await screen.findByText(/Aún no tienes un micro/)).toBeTruthy();
  await fireEvent.press(
    screen.getByRole("button", { name: "Actualizar asignación" }),
  );
  await waitFor(() => expect(screen.getByText(/Z7A-218/)).toBeTruthy());
  expect(screen.getByText("Viñani - La Cultura")).toBeTruthy();
});
