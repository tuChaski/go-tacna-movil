import { useEffect, useRef, useState } from "react";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { View } from "react-native";
import { AppText } from "../../../components/AppText";
import { ActionButton } from "../../../components/ActionButton";
import type { PassengerUnit } from "../../../store/passengerFleet";
import type { Coordinates } from "../../../types/geo";
import { distanceMeters } from "../../../utils/geo";
import { getSignalFreshness } from "../../../utils/eta";

/** Evalúa la distancia directa al punto de espera fijado por el pasajero.
 * La pantalla desmonta esta alerta al salir de la línea o perder el permiso. */
export function ProximityAlert({
  units,
  reference,
  onLocate,
  busy,
  onArrived,
}: {
  units: Record<number, PassengerUnit>;
  reference?: Coordinates;
  onLocate: () => void;
  busy: boolean;
  onArrived?: () => void;
}) {
  const [radius, setRadius] = useState<number>();
  const [arrived, setArrived] = useState<number>();
  const [, refresh] = useState(0);
  // Reevalúa la muestra al avanzar el reloj, incluso si el reporte llegó unos
  // milisegundos antes de que el reloj local alcanzara su timestamp.
  useEffect(() => {
    if (!radius || arrived !== undefined) return;
    const timer = setInterval(() => refresh((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [radius, arrived]);
  const fired = useRef(false);
  const player = useAudioPlayer(
    require("../../../../assets/audio/arrival.wav"),
  );
  const audio = useAudioPlayerStatus(player);
  const near =
    reference && radius && arrived === undefined
      ? Object.values(units).find(
          (unit) =>
            unit.status === "moviendo" &&
            getSignalFreshness(unit.lastSeen) === "recent" &&
            (distanceMeters(unit, reference) ?? Infinity) <= radius,
        )
      : undefined;
  if (near) setArrived(near.microId);
  useEffect(() => {
    if (arrived !== undefined && audio.isLoaded && !fired.current) {
      fired.current = true;
      player.play();
    }
  }, [arrived, player, audio.isLoaded]);
  useEffect(() => {
    if (arrived !== undefined) onArrived?.();
  }, [arrived, onArrived]);
  function reset() {
    player.pause();
    void player.seekTo(0).catch(() => {});
    setRadius(undefined);
    setArrived(undefined);
    fired.current = false;
  }
  return (
    <View style={{ gap: 8 }}>
      <AppText variant="heading">Alerta de cercanía</AppText>
      {!reference ? (
        <ActionButton
          title="Usar mi ubicación como punto de espera"
          variant="outline"
          disabled={busy}
          onPress={onLocate}
        />
      ) : arrived !== undefined ? (
        <>
          <AppText>
            El micro {arrived} está a {radius} m o menos de tu punto de espera.
          </AppText>
          <ActionButton title="Entendido" onPress={reset} />
          <ActionButton
            title="Reproducir aviso"
            variant="outline"
            disabled={!audio.isLoaded}
            onPress={() =>
              void player
                .seekTo(0)
                .then(() => player.play())
                .catch(() => {})
            }
          />
        </>
      ) : radius ? (
        <>
          <AppText>
            Alerta activa a {radius} m. Esperando una posición reciente.
          </AppText>
          <ActionButton
            title="Cancelar alerta"
            variant="outline"
            onPress={reset}
          />
        </>
      ) : (
        <>
          <AppText>
            Recibe un aviso mientras ves esta línea. Se usa la distancia directa
            a tu ubicación consultada.
          </AppText>
          {[200, 500].map((m) => (
            <ActionButton
              key={m}
              title={`Avisarme a ${m} m`}
              variant="outline"
              onPress={() => setRadius(m)}
            />
          ))}
        </>
      )}
    </View>
  );
}
