import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { PassengerMapView } from "../src/features/passenger/components/PassengerMapView";
import type { PassengerUnit } from "../src/store/passengerFleet";

jest.mock("react-native-maps", () => {
  const { Pressable, View } = require("react-native");
  const MapView = (props: { children?: unknown; onRegionChangeComplete?: (value: unknown) => void }) =>
    <View testID="map" onRegionChangeComplete={props.onRegionChangeComplete}>{props.children as never}</View>;
  const Marker = (props: { title?: string; onPress?: () => void; children?: unknown }) =>
    <Pressable accessibilityRole="button" accessibilityLabel={props.title} onPress={props.onPress}>{props.children as never}</Pressable>;
  const Polyline = (props: { coordinates: unknown[] }) => <View testID="line" accessibilityLabel={`${props.coordinates.length} points`} />;
  const Circle = () => <View testID="accuracy" />;
  return { __esModule: true, default: MapView, Marker, Polyline, Circle };
});

const unit = (microId: number, lat = -18.014): PassengerUnit => ({
  microId, rutaId: 16, lat, lng: -70.253, status: "moviendo", speed: 4, lastSeen: Date.now(),
});
const line = [{ id: 16, code: "16", color: "#218C45", coordinates: [
  { latitude: -18.014, longitude: -70.253 }, { latitude: -18.014, longitude: -70.24 },
] }];

test("el grupo permite escoger cualquiera de tres micros sin mover sus coordenadas", async () => {
  const select = jest.fn();
  const units = [unit(7), unit(8, -18.01401), unit(9, -18.01402)];
  await render(<PassengerMapView fill line={[]} lines={line} units={units} onSelect={select} />);
  await act(async () => fireEvent.press(screen.getByRole("button", { name: "3 micros cercanos" })));
  expect(await screen.findByText("3 micros cercanos · cerrar")).toBeTruthy();
  fireEvent.press(screen.getByRole("button", { name: "Seleccionar micro 8 de ruta 16" }));
  expect(select).toHaveBeenCalledWith(8);
  expect(units[1].lat).toBe(-18.01401);
});

test("un micro coincidente con el pasajero conserva ambos marcadores y responde al toque", async () => {
  const select = jest.fn();
  await render(<PassengerMapView fill line={[]} lines={line} units={[unit(7)]}
    location={{ latitude: -18.014, longitude: -70.253 }} locationAccuracy={18} onSelect={select} />);
  expect(screen.getByRole("button", { name: "Mi ubicación" })).toBeTruthy();
  expect(screen.getByTestId("accuracy")).toBeTruthy();
  fireEvent.press(screen.getByRole("button", { name: "Micro 7 · Ruta 16" }));
  expect(select).toHaveBeenCalledWith(7);
});

test("las flechas se dibujan como líneas al seleccionar varios trazados", async () => {
  await render(<PassengerMapView fill line={[]} lines={[...line, { ...line[0], id: 17, code: "17", color: "#DC2626" }]}
    units={[]} onSelect={jest.fn()} />);
  expect(screen.getAllByTestId("line").length).toBeGreaterThan(2);
  expect(screen.queryByRole("button", { name: /Dirección del trazado/ })).toBeNull();
});
