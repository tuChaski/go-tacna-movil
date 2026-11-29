import { useEffect, useRef, useState } from "react";
import { Alert, AppState } from "react-native";
import { ActionButton } from "../../../components/ActionButton";
import { AppText } from "../../../components/AppText";
import { AccountActions } from "../../auth/components/AccountActions";
import {
  ensureLocation,
  watchDriverLocation,
} from "../../../services/location/driverLocation";
import { changeTrip, sendPosition } from "../services/trip";

/** Mantiene un único envío en vuelo. Al detener o perder primer plano descarta
 * las muestras nuevas; al finalizar espera el envío pendiente antes del POST de cierre. */
export function LiveTripControls({
  initialRunning,
  onRefresh,
}: {
  initialRunning: boolean;
  onRefresh: () => void;
}) {
  const [running, setRunning] = useState(initialRunning);
  const [transmit, setTransmit] = useState(false);
  const [foreground, setForeground] = useState(
    AppState.currentState === "active",
  );
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const locked = useRef(false),
    enabled = useRef(false),
    alive = useRef(true);
  const pending = useRef<Promise<void> | null>(null);
  useEffect(() => {
    alive.current = true;
    const listener = AppState.addEventListener("change", (state) => {
      if (state !== "active") enabled.current = false;
      setForeground(state === "active");
    });
    return () => {
      alive.current = false;
      enabled.current = false;
      listener.remove();
    };
  }, []);
  useEffect(() => {
    if (!running || !transmit || !foreground) return;
    let cancelled = false;
    let remove: (() => void) | undefined;
    enabled.current = true;
    const failed = () => {
      if (!cancelled) {
        enabled.current = false;
        setTransmit(false);
        setNotice("GPS no disponible. Revisa los permisos y la ubicación.");
      }
    };
    void watchDriverLocation((position) => {
      if (cancelled || !enabled.current || pending.current) return;
      pending.current = sendPosition(position)
        .then((result) => {
          if (!cancelled && enabled.current)
            setNotice(result.ok ? "Posición enviada." : result.error.message);
        })
        .finally(() => {
          pending.current = null;
        });
    }, failed)
      .then((subscription) => {
        if (cancelled) subscription.remove();
        else remove = () => subscription.remove();
      })
      .catch(failed);
    return () => {
      cancelled = true;
      enabled.current = false;
      remove?.();
    };
  }, [running, transmit, foreground]);
  async function operate(start: boolean) {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setNotice("");
    try {
      if (start) {
        await ensureLocation();
        if (!alive.current || AppState.currentState !== "active") return;
        if (!running) {
          const result = await changeTrip(true);
          if (!result.ok)
            throw new Error(
              result.error.message +
                " Actualiza la asignación para confirmar el estado.",
            );
        }
        if (alive.current) {
          setRunning(true);
          setTransmit(true);
        }
      } else {
        enabled.current = false;
        setTransmit(false);
        await pending.current;
        const result = await changeTrip(false);
        if (!result.ok)
          throw new Error(
            "No se confirmó el fin del recorrido. GPS pausado. Vuelve a finalizar.",
          );
        if (alive.current) {
          setRunning(false);
          setNotice("Recorrido finalizado.");
        }
      }
    } catch (error) {
      if (alive.current)
        setNotice(
          error instanceof Error ? error.message : "Operación no disponible.",
        );
    } finally {
      locked.current = false;
      if (alive.current) setBusy(false);
    }
  }
  return (
    <>
      <AppText>{running ? "Recorrido en curso" : "Unidad disponible"}</AppText>
      {notice && <AppText accessibilityLiveRegion="polite">{notice}</AppText>}
      {!transmit && (
        <ActionButton
          title={running ? "Reanudar GPS" : "Iniciar recorrido"}
          disabled={busy}
          onPress={() => void operate(true)}
        />
      )}
      {running && (
        <ActionButton
          title="Finalizar recorrido"
          disabled={busy}
          onPress={() =>
            Alert.alert(
              "¿Finalizar el recorrido?",
              "Se detendrá el envío de ubicación.",
              [
                { text: "Continuar", style: "cancel" },
                { text: "Finalizar", onPress: () => void operate(false) },
              ],
            )
          }
        />
      )}
      {!running && !busy && (
        <>
          <ActionButton title="Actualizar asignación" onPress={onRefresh} />
          <AccountActions />
        </>
      )}
    </>
  );
}
