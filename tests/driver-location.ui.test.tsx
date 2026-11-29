import * as Location from "expo-location";
import {
  ensureLocation,
  watchDriverLocation,
} from "../src/services/location/driverLocation";

jest.mock("expo-location", () => ({
  Accuracy: { High: 4 },
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  watchPositionAsync: jest.fn(),
}));

test("con permiso y GPS apagado se explica cómo habilitarlo", async () => {
  jest
    .mocked(Location.requestForegroundPermissionsAsync)
    .mockResolvedValue({
      granted: true,
    } as Location.LocationPermissionResponse);
  jest.mocked(Location.hasServicesEnabledAsync).mockResolvedValue(false);
  await expect(ensureLocation()).rejects.toThrow(
    "Activa la ubicación del dispositivo.",
  );
});

test("envía las coordenadas recientes y omite velocidad desconocida", async () => {
  const send = jest.fn();
  await watchDriverLocation(send, jest.fn());
  const emit = jest.mocked(Location.watchPositionAsync).mock.calls[0][1];
  const sample: Location.LocationObject = {
    timestamp: Date.now(),
    coords: {
      latitude: -18,
      longitude: -70,
      speed: null,
      accuracy: 1,
      altitude: null,
      altitudeAccuracy: null,
      heading: null,
    },
  };
  emit({ ...sample, timestamp: Date.now() - 20000 });
  emit(sample);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledWith({
    latitud: -18,
    longitud: -70,
    fecha_hora: new Date(sample.timestamp).toISOString(),
  });
});
