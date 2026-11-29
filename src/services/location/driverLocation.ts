import * as Location from "expo-location";
import type { CoreLocationEmission } from "../../types/telemetry";

/** Solo solicita permiso de primer plano por iniciativa del conductor. */
export async function ensureLocation() {
  if (!(await Location.requestForegroundPermissionsAsync()).granted)
    throw new Error("Permite el acceso a tu ubicación para transmitir.");
  if (!(await Location.hasServicesEnabledAsync()))
    throw new Error("Activa la ubicación del dispositivo.");
}

/** Descarta lecturas antiguas. La velocidad desconocida se omite según el contrato de Core. */
export function watchDriverLocation(
  onPosition: (p: CoreLocationEmission) => void,
  onError: () => void,
) {
  return Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.High,
      mayShowUserSettingsDialog: false,
      timeInterval: 4000,
      distanceInterval: 0,
    },
    (sample) => {
      if (Date.now() - sample.timestamp > 15000) return;
      const { latitude, longitude, speed } = sample.coords;
      onPosition({
        latitud: latitude,
        longitud: longitude,
        fecha_hora: new Date(sample.timestamp).toISOString(),
        ...(speed !== null && speed >= 0 ? { velocidad: speed } : {}),
      });
    },
    onError,
  );
}
