import { useMemo, useState } from "react";
import { View } from "react-native";
import LocateFixed from "lucide-react-native/icons/locate-fixed";
import { AppText } from "../../../components/AppText";
import { IconButton } from "../../../components/IconButton";
import { PassengerMapView } from "../../passenger/components/PassengerMapView";
import { routeIdentity } from "../../passenger/routeIdentity";
import type { DriverProfile } from "../services/assignment";
import type { Coordinates } from "../../../types/geo";
import { toMapCoordinates } from "../../../utils/geo";
import type { PassengerUnit } from "../../../store/passengerFleet";
import type { VisualLine } from "../../../utils/mapSeparation";
import { colors, radius, spacing } from "../../../theme";

/** Usa el mapa existente y una posición local. Montarlo nunca publica GPS. */
export function DriverMap({ profile, position, lastSeen, speed = 0, accuracy, onLocate, locating }: {
  profile?: DriverProfile;
  position?: Coordinates;
  lastSeen?: number;
  speed?: number;
  accuracy?: number;
  onLocate: () => void;
  locating: boolean;
}) {
  const [follow, setFollow] = useState(false);
  const micro = profile?.micro_actual;
  const route = micro?.ruta;
  const line = useMemo(() => toMapCoordinates(route?.trazado_ruta), [route?.trazado_ruta]);
  const identity = useMemo(() => route ? routeIdentity(route.nombre_ruta) : undefined, [route]);
  const lines: VisualLine[] = useMemo(() => route && identity ? [{
    id: route.id, code: identity.code, color: identity.primary, coordinates: line,
  }] : [], [route, identity, line]);
  const units: PassengerUnit[] = useMemo(() => micro && position ? [{
    microId: micro.id, rutaId: micro.ruta_id, lat: position.lat, lng: position.lng,
    speed, status: speed > 1 ? "moviendo" : "detenido", lastSeen: lastSeen ?? 0,
  }] : [], [micro, position, speed, lastSeen]);
  const point = position && { latitude: position.lat, longitude: position.lng };
  return <View style={{ flex: 1, minHeight: 0 }}>
    <PassengerMapView fill line={line} lines={lines} units={units} location={point} locationAccuracy={accuracy}
      target={follow ? point : undefined} onUserPan={() => setFollow(false)} onSelect={() => {}} />
    {!line.length && <View style={{ position: "absolute", top: spacing.sm, left: spacing.sm, right: 70,
      padding: spacing.sm, borderRadius: radius.md, backgroundColor: colors.surface }}>
      <AppText variant="small">La ruta asignada aún no tiene trazado publicado.</AppText>
    </View>}
    <View style={{ position: "absolute", right: spacing.md, bottom: spacing.md }}>
      <IconButton label="Centrar en mi ubicación" icon={LocateFixed} disabled={locating}
        onPress={() => { setFollow(true); onLocate(); }} />
    </View>
  </View>;
}
