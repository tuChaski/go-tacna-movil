import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import * as Location from "expo-location";
import type { Coordinates } from "../../../types/geo";

const MAX_LAST_AGE_MS = 60_000;
const MAX_LAST_ACCURACY_M = 100;

/** Mantiene una sola observación GPS mientras el mapa está visible y la app activa. */
export function usePassengerLocation(active = true, onPosition?: (point: Coordinates) => void) {
  const [reference, setReference] = useState<Coordinates>();
  const [accuracy, setAccuracy] = useState<number>();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const generation = useRef(0);
  const pending = useRef<Promise<void> | null>(null);
  const subscription = useRef<Location.LocationSubscription | null>(null);
  const last = useRef<Location.LocationObject | null>(null);
  const onPositionRef = useRef(onPosition);
  useEffect(() => { onPositionRef.current = onPosition; }, [onPosition]);

  const accept = useCallback((position: Location.LocationObject) => {
    const previous = last.current;
    const accuracy = position.coords.accuracy ?? 100;
    if (accuracy > 150) return;
    // Evita que una lectura antigua o menos precisa haga retroceder el marcador.
    if (previous && position.timestamp <= previous.timestamp) return;
    if (previous && position.timestamp - previous.timestamp < 5000 &&
      accuracy > (previous.coords.accuracy ?? 1000) * 2) return;
    last.current = position;
    const point = { lat: position.coords.latitude, lng: position.coords.longitude };
    setReference(point);
    setAccuracy(Number.isFinite(accuracy) ? accuracy : undefined);
    onPositionRef.current?.(point);
    setNotice("");
  }, []);

  const locate = useCallback(async () => {
    if (pending.current) return pending.current;
    const current = generation.current;
    const task = (async () => {
      setBusy(true);
      try {
        const existing = await Location.getForegroundPermissionsAsync();
        const permission = existing.granted ? existing : await Location.requestForegroundPermissionsAsync();
        if (current !== generation.current) return;
        if (!permission.granted) {
          setNotice("Permiso de ubicación denegado. Puedes seguir usando el mapa.");
          return;
        }
        if (!(await Location.hasServicesEnabledAsync())) {
          setNotice("Activa la ubicación del dispositivo para centrar el mapa.");
          return;
        }
        const cached = await Location.getLastKnownPositionAsync({
          maxAge: MAX_LAST_AGE_MS,
          requiredAccuracy: MAX_LAST_ACCURACY_M,
        });
        if (current !== generation.current) return;
        if (cached) accept(cached);
        if (!subscription.current) {
          const observer = await Location.watchPositionAsync(
            { accuracy: Location.Accuracy.Balanced, timeInterval: 5000, distanceInterval: 10 },
            (position) => { if (current === generation.current) accept(position); },
          );
          if (current !== generation.current) observer.remove();
          else subscription.current = observer;
        }
        // La lectura de alta precisión afina la posición inicial sin detener el mapa.
        void Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
          .then((position) => { if (current === generation.current) accept(position); })
          .catch(() => { if (current === generation.current && !last.current) setNotice("Ubicación no disponible. El mapa sigue en Tacna."); });
      } catch {
        if (current === generation.current && !last.current)
          setNotice("Ubicación no disponible. El mapa sigue en Tacna.");
      } finally {
        if (current === generation.current) setBusy(false);
      }
    })();
    pending.current = task;
    try { await task; } finally { if (pending.current === task) pending.current = null; }
  }, [accept]);

  const reset = useCallback(() => {
    generation.current++;
    subscription.current?.remove();
    subscription.current = null;
    pending.current = null;
    last.current = null;
    setReference(undefined);
    setAccuracy(undefined);
    setNotice("");
    setBusy(false);
  }, []);

  useEffect(() => {
    if (!active) { subscription.current?.remove(); subscription.current = null; return; }
    void locate();
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") void locate();
      else { subscription.current?.remove(); subscription.current = null; }
    });
    const generationRef = generation;
    return () => { listener.remove(); subscription.current?.remove(); subscription.current = null; generationRef.current++; };
  }, [active, locate]);

  return { reference, accuracy, notice, busy, locate, reset };
}
