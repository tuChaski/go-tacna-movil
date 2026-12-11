import { memo, useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Circle, Marker } from "react-native-maps";
import { useReducedMotion } from "react-native-reanimated";
import type { MapCoordinate } from "../../../utils/geo";

/** El punto GPS es azul en ambos mapas; la precisión no representa una ruta. */
export const UserLocationMarker = memo(function UserLocationMarker({
  coordinate, accuracy,
}: { coordinate: MapCoordinate; accuracy?: number }) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(coordinate);
  const previous = useRef(coordinate);
  useEffect(() => {
    const from = previous.current;
    const displacement = Math.hypot(coordinate.latitude - from.latitude, coordinate.longitude - from.longitude);
    if (reduced || displacement > 0.003) {
      previous.current = coordinate;
      setVisible(coordinate);
      return;
    }
    let frame = 0;
    const started = Date.now();
    function tick() {
      const fraction = Math.min(1, (Date.now() - started) / 350);
      const next = {
        latitude: from.latitude + (coordinate.latitude - from.latitude) * fraction,
        longitude: from.longitude + (coordinate.longitude - from.longitude) * fraction,
      };
      previous.current = next;
      setVisible(next);
      if (fraction < 1) frame = requestAnimationFrame(tick);
    }
    tick();
    return () => cancelAnimationFrame(frame);
  }, [coordinate, reduced]);
  return <>
    {accuracy !== undefined && accuracy > 0 && accuracy <= 150 &&
      <Circle center={visible} radius={accuracy} fillColor="rgba(37,99,235,0.14)" strokeColor="rgba(37,99,235,0.3)" strokeWidth={1} />}
    <Marker coordinate={visible} title="Mi ubicación" anchor={{ x: 0.5, y: 0.5 }} zIndex={5} tracksViewChanges={false}>
      <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" }}>
        <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: "#2563EB" }} />
      </View>
    </Marker>
  </>;
});
