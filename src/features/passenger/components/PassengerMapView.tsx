import { Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { colors } from "../../../theme";
import BusFront from "lucide-react-native/icons/bus-front";
import { AppIcon } from "../../../components/AppIcon";
import { routeIdentity } from "../routeIdentity";
import { separateSharedSegments, type VisualLine } from "../../../utils/mapSeparation";
import { getSignalFreshness } from "../../../utils/eta";
import { UserLocationMarker } from "./UserLocationMarker";
import { routeArrows, routeChevron } from "../../../utils/routeArrows";
import { clusterMicros, type MicroCluster } from "../../../utils/microClusters";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import MapView, { Marker, Polyline, type Region } from "react-native-maps";

import type { MapCoordinate } from "../../../utils/geo";
import type { PassengerUnit } from "../../../store/passengerFleet";

export interface PassengerMapProps {
  fitRequest?: number;
  routeId?: number;
  line: MapCoordinate[];
  lines?: VisualLine[];
  units: PassengerUnit[];
  target?: MapCoordinate;
  location?: MapCoordinate;
  locationAccuracy?: number;
  onSelect: (id: number) => void;
  fill?: boolean;
  selectedUnitId?: number;
  onUserPan?: () => void;
}

let lastRegion: Region | undefined;
export function clearPassengerMapCamera() { lastRegion = undefined; }

/** Interpola solo el marcador que recibió otra posición. Un reporte nuevo parte
 * del punto visible y el desmontaje cancela cuadros pendientes al cambiar de ruta. */
const UnitMarker = memo(function UnitMarker({
  unit,
  onSelect,
  stale,
  code,
  selected,
  offset,
}: {
  stale: boolean;
  unit: PassengerUnit;
  onSelect: (id: number) => void;
  code: string;
  selected: boolean;
  offset: boolean;
}) {
  const reduced = useReducedMotion();
  const [coordinate, setCoordinate] = useState({
    latitude: unit.lat,
    longitude: unit.lng,
  });
  const visible = useRef(coordinate);
  useEffect(() => {
    const from = visible.current;
    const to = { latitude: unit.lat, longitude: unit.lng };
    if (from.latitude === to.latitude && from.longitude === to.longitude)
      return;
    let frame: number;
    const start = Date.now();
    function update() {
      const fraction =
        unit.status === "moviendo" && !reduced && !stale
          ? Math.min(1, (Date.now() - start) / 600)
          : 1;
      visible.current = {
        latitude: from.latitude + (to.latitude - from.latitude) * fraction,
        longitude: from.longitude + (to.longitude - from.longitude) * fraction,
      };
      setCoordinate(visible.current);
      if (fraction < 1) frame = requestAnimationFrame(update);
    }
    update();
    return () => cancelAnimationFrame(frame);
  }, [unit.lat, unit.lng, unit.status, reduced, stale]);
  const identity = routeIdentity(`Ruta ${code}`);
  return (
    <Marker
      key={`${unit.microId}/${code}/${stale}/${selected}/${offset}`}
      coordinate={coordinate}
      title={`Micro ${unit.microId} · Ruta ${code}`}
      rotation={unit.heading ?? 0}
      anchor={{ x: 0.5, y: 0.5 }}
      zIndex={selected ? 8 : 4}
      tracksViewChanges={false}
      onPress={() => onSelect(unit.microId)}
    >
      <View collapsable={false} style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }}>
        <View style={{ width: selected ? 32 : 30, height: selected ? 32 : 30, borderRadius: 9,
          borderWidth: selected ? 3 : 2, borderColor: selected ? colors.navy : identity.primary,
          backgroundColor: colors.surface, alignItems: "center", justifyContent: "center",
          opacity: stale ? 0.65 : 1, overflow: "hidden",
          transform: offset ? [{ translateX: 13 }, { translateY: -13 }] : undefined }}>
          <View style={{ position: "absolute", top: 0, height: 4, left: 0, right: 0, backgroundColor: identity.primary }} />
          {identity.secondary && <View style={{ position: "absolute", top: 0, height: 4, left: 0, width: "33%", backgroundColor: identity.secondary }} />}
          {identity.additional && <View style={{ position: "absolute", top: 0, height: 4, right: 0, width: "33%", backgroundColor: identity.additional }} />}
          <AppIcon icon={BusFront} size={11} color={colors.navy} />
          <Text allowFontScaling={false} style={{ fontSize: 9, fontWeight: "800", lineHeight: 10, color: colors.navy }}>{code}</Text>
        </View>
      </View>
    </Marker>
  );
});

/** El grupo ocupa 48 dp para el toque; su lista permite elegir cualquier unidad. */
const ClusterMarker = memo(function ClusterMarker({ group, selected, offset, color, onPress }: {
  group: MicroCluster; selected: boolean; offset: boolean; color: string; onPress: () => void;
}) {
  return <Marker key={`${group.key}/${selected}/${offset}/${color}`} coordinate={{ latitude: group.latitude, longitude: group.longitude }}
    title={`${group.members.length} micros cercanos`} zIndex={selected ? 8 : 4}
    anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false} onPress={onPress}>
    <View collapsable={false} style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }}>
      <View style={{ width: 35, height: 35, borderRadius: 18, borderWidth: selected ? 3 : 2,
        borderColor: selected ? colors.navy : color, backgroundColor: colors.surface,
        alignItems: "center", justifyContent: "center",
        transform: offset ? [{ translateX: 13 }, { translateY: -13 }] : undefined }}>
        <Text allowFontScaling={false} style={{ fontSize: 14, fontWeight: "800", color: colors.navy }}>{group.members.length}</Text>
      </View>
    </View>
  </Marker>;
}, (previous, next) => previous.selected === next.selected && previous.offset === next.offset &&
  previous.color === next.color && previous.group.key === next.group.key &&
  previous.group.members.length === next.group.members.length &&
  previous.group.members.every((unit, index) => {
    const updated = next.group.members[index];
    return unit.microId === updated.microId && unit.lat === updated.lat && unit.lng === updated.lng;
  }));

/** Encuadra el trazado al elegir línea y centra solo por acción explícita.
 * El centro de Tacna es una posición inicial de cámara, nunca telemetría. */
export function PassengerMapView({
  routeId,
  fitRequest,
  line,
  lines,
  units,
  target,
  location,
  locationAccuracy,
  onSelect,
  fill = false,
  selectedUnitId,
  onUserPan,
}: PassengerMapProps) {
  const { height, width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const [now, setNow] = useState(Date.now);
  // Una posición nueva puede llegar entre dos pulsos del reloj de frescura.
  useEffect(() => {
    if (!units.length) return;
    const pulse = setTimeout(() => setNow(Date.now()), 0);
    return () => clearTimeout(pulse);
  }, [units]);
  const hasUnits = units.length > 0;
  useEffect(() => {
    if (!hasUnits) return;
    const clock = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(clock);
  }, [hasUnits]);
  const map = useRef<MapView>(null);
  const firstLocationCentered = useRef(false);
  const userPanned = useRef(false);
  const [ready, setReady] = useState(false);
  const [mapHeight, setMapHeight] = useState(Math.max(200, height * 0.56));
  const [mapWidth, setMapWidth] = useState(width);
  const [region, setRegion] = useState<Region>(lastRegion ?? {
    latitude: -18.014, longitude: -70.253, latitudeDelta: 0.008, longitudeDelta: 0.008,
  });
  const [activeGroupKey, setActiveGroupKey] = useState<string>();
  const [zoomBucket, setZoomBucket] = useState(() => Math.pow(2, Math.round(Math.log2((lastRegion?.latitudeDelta ?? 0.008) * 111320 / Math.max(200, height * 0.56)) * 2) / 2));
  const displayLines = useMemo(() => lines ? separateSharedSegments(lines, zoomBucket) : undefined, [lines, zoomBucket]);
  const overlays = useMemo(() => [
    ...(displayLines?.flatMap(({ id, color, coordinates }) => coordinates.length > 1 ? [
      <Polyline key={id} coordinates={coordinates} strokeColor={color} strokeWidth={4} />,
    ] : []) ?? []),
    ...(displayLines?.flatMap(({ id, code, color, coordinates }) => coordinates.length > 1 ? [
      <Marker key={`ruta-${id}`} coordinate={coordinates[0]} title={`Ruta ${code}`} tracksViewChanges={false}>
      <View style={{ minWidth: 26, paddingHorizontal: 3, borderRadius: 6, backgroundColor: colors.surface, borderWidth: 2, borderColor: color, alignItems: "center" }}>
        <Text allowFontScaling={false} style={{ fontSize: 10, fontWeight: "800", color: colors.navy }}>{code}</Text>
      </View>
      </Marker>,
    ] : []) ?? []),
  ], [displayLines]);
  const directionLines = useMemo(() => (displayLines ?? [{ id: routeId ?? 0, color: colors.navy, coordinates: line }])
    .flatMap(({ id, color, coordinates }) => routeArrows(coordinates, zoomBucket).flatMap((arrow, index) => {
      const chevron = routeChevron(arrow, zoomBucket);
      return [
        <Polyline key={`sentido-halo-${id}-${index}`} coordinates={chevron} strokeColor={colors.surface} strokeWidth={6} lineCap="round" lineJoin="round" />,
        <Polyline key={`sentido-${id}-${index}`} coordinates={chevron} strokeColor={color} strokeWidth={3} lineCap="round" lineJoin="round" />,
      ];
    })), [displayLines, routeId, line, zoomBucket]);
  const groups = useMemo(() => clusterMicros(units, { ...region, width: mapWidth, height: mapHeight }),
    [units, region, mapWidth, mapHeight]);
  const activeGroup = groups.find((group) => group.key === activeGroupKey && group.members.length > 1);
  const nearLocation = (latitude: number, longitude: number) => !!location &&
    Math.hypot((latitude - location.latitude) * mapHeight / region.latitudeDelta,
      (longitude - location.longitude) * mapWidth / region.longitudeDelta) < 24;
  useEffect(() => {
    if (ready && target)
      map.current?.animateToRegion(
        { ...target, latitudeDelta: lastRegion?.latitudeDelta ?? 0.008, longitudeDelta: lastRegion?.longitudeDelta ?? 0.008 },
        reduced ? 0 : 200,
      );
  }, [ready, target, reduced]);
  useEffect(() => {
    if (!ready || !location || firstLocationCentered.current || userPanned.current || target) return;
    firstLocationCentered.current = true;
    map.current?.animateToRegion({ ...location, latitudeDelta: 0.008, longitudeDelta: 0.008 }, reduced ? 0 : 250);
  }, [ready, location, target, reduced]);
  return (
    <View style={fill ? { flex: 1, borderRadius: 16, overflow: "hidden" } : { height: Math.max(200, height * 0.56), borderRadius: 16, overflow: "hidden" }}
      onLayout={(event) => {
        const { height: nextHeight, width: nextWidth } = event.nativeEvent.layout;
        setMapHeight((value) => value === nextHeight ? value : nextHeight);
        setMapWidth((value) => value === nextWidth ? value : nextWidth);
      }}>
    <MapView
      ref={map}
      // La barra de direcciones de Android cubriría el botón «Usar mi ubicación».
      toolbarEnabled={false}
      style={{ flex: 1 }}
      onMapReady={() => setReady(true)}
      onPanDrag={() => { userPanned.current = true; onUserPan?.(); }}
      onRegionChangeComplete={(region) => {
        lastRegion = region;
        setRegion(region);
        const metersPerPixel = region.latitudeDelta * 111320 / Math.max(1, mapHeight);
        const nextBucket = Math.pow(2, Math.round(Math.log2(Math.max(0.05, metersPerPixel)) * 2) / 2);
        setZoomBucket((previous) => previous === nextBucket ? previous : nextBucket);
      }}
      initialRegion={lastRegion ?? {
        latitude: -18.014,
        longitude: -70.253,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      }}
    >
      {overlays}
      {directionLines}
      {!lines && line.length > 1 && (
        <Polyline
          coordinates={line}
          strokeColor={colors.navy}
          strokeWidth={4}
        />
      )}
      {!lines && line.length > 1 && (
        <>
          <Marker
            coordinate={line[0]}
            title="Inicio del trazado"
            pinColor={colors.navy}
          />
          <Marker
            coordinate={line[line.length - 1]}
            title="Fin del trazado"
            pinColor={colors.navy}
          />
        </>
      )}
      {location && <UserLocationMarker coordinate={location} accuracy={locationAccuracy} />}
      {groups.map((group) => group.members.length === 1 ? (
        <UnitMarker key={group.key} unit={group.members[0]}
          stale={getSignalFreshness(group.members[0].lastSeen, now) !== "recent"}
          code={lines?.find((item) => item.id === group.members[0].rutaId)?.code ?? "?"}
          selected={group.members[0].microId === selectedUnitId}
          offset={nearLocation(group.latitude, group.longitude)} onSelect={onSelect} />
      ) : (
        <ClusterMarker key={group.key} group={group}
          selected={group.members.some((unit) => unit.microId === selectedUnitId)}
          offset={nearLocation(group.latitude, group.longitude)}
          color={lines?.find((line) => line.id === group.members[0].rutaId)?.color ?? colors.navy}
          onPress={() => setActiveGroupKey(group.key)} />
      ))}
    </MapView>
    {activeGroup && <View style={{ position: "absolute", bottom: 8, left: 8, right: 62,
      maxHeight: 190, borderRadius: 12, borderWidth: 1, borderColor: colors.border,
      backgroundColor: colors.surface, padding: 8 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Cerrar grupo de micros"
        onPress={() => setActiveGroupKey(undefined)} style={{ minHeight: 35, justifyContent: "center" }}>
        <Text style={{ fontWeight: "700", color: colors.navy }}>{activeGroup.members.length} micros cercanos · cerrar</Text>
      </Pressable>
      <ScrollView nestedScrollEnabled>
        {activeGroup.members.map((unit) => {
          const identity = routeIdentity(`Ruta ${lines?.find((item) => item.id === unit.rutaId)?.code ?? unit.rutaId}`);
          return <Pressable key={unit.microId} accessibilityRole="button"
            accessibilityLabel={`Seleccionar micro ${unit.microId} de ruta ${identity.code}`}
            onPress={() => { setActiveGroupKey(undefined); onSelect(unit.microId); }}
            style={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View style={{ width: 10, height: 26, borderRadius: 4, backgroundColor: identity.primary }} />
            <Text style={{ color: colors.navy, fontWeight: "600" }}>Ruta {identity.code} · Micro {unit.microId}</Text>
          </Pressable>;
        })}
      </ScrollView>
    </View>}
    </View>
  );
}
