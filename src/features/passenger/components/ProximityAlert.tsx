import { useEffect, useRef, useState } from "react";
import { useAudioPlayer } from "expo-audio";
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
}: {
  units: Record<number, PassengerUnit>;
  reference?: Coordinates;
  onLocate: () => void;
  busy: boolean;
}) {
  const [radius, setRadius] = useState<number>();
  const [arrived, setArrived] = useState<number>();
  const fired = useRef(false);
  const player = useAudioPlayer(
    require("../../../../assets/audio/arrival.wav"),
  );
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
    if (arrived !== undefined && !fired.current) {
      fired.current = true;
      player.play();
    }
  }, [arrived, player]);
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
