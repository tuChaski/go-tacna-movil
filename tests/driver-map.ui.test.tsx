import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { DriverMap } from "../src/features/driver/components/DriverMap";
import { PassengerMapView } from "../src/features/passenger/components/PassengerMapView";

jest.mock("../src/features/passenger/components/PassengerMapView", () => ({
  PassengerMapView: jest.fn(() => null),
}));

const profile = {
  empresa: { razon_social: "Transportes Tacna" },
  micro_actual: {
    id: 17, ruta_id: 4, placa: "Z7A-218", estado: "disponible",
    ruta: { id: 4, nombre_ruta: "Ruta 16 Centro", activo: true,
      trazado_ruta: { type: "LineString" as const,
        coordinates: [[-70.25, -18.01], [-70.24, -18.02]] as [number, number][] } },
  },
};

beforeEach(() => jest.clearAllMocks());

test("dibuja la ruta asignada y el micro solo con la posición local", async () => {
  const locate = jest.fn();
  await render(<DriverMap profile={profile} position={{ lat: -18.01, lng: -70.25 }}
    accuracy={12} lastSeen={1000} onLocate={locate} locating={false} />);
  await waitFor(() => expect(PassengerMapView).toHaveBeenCalled());
  const map = jest.mocked(PassengerMapView).mock.lastCall?.[0];
  expect(map?.line).toEqual([
    { latitude: -18.01, longitude: -70.25 },
    { latitude: -18.02, longitude: -70.24 },
  ]);
  expect(map?.units).toEqual([expect.objectContaining({
    microId: 17, rutaId: 4, lat: -18.01, lng: -70.25, status: "detenido",
  })]);
  fireEvent.press(screen.getByRole("button", { name: "Centrar en mi ubicación" }));
  expect(locate).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(jest.mocked(PassengerMapView).mock.lastCall?.[0].target)
    .toEqual({ latitude: -18.01, longitude: -70.25 }));
});

test("sin asignación no inventa una ruta ni un micro", async () => {
  await render(<DriverMap onLocate={() => {}} locating={false} />);
  await waitFor(() => expect(PassengerMapView).toHaveBeenCalled());
  const map = jest.mocked(PassengerMapView).mock.lastCall?.[0];
  expect(map?.line).toEqual([]);
  expect(map?.units).toEqual([]);
  expect(screen.getByText("La ruta asignada aún no tiene trazado publicado.")).toBeTruthy();
});
