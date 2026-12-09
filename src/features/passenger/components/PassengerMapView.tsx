import { Text, View, useWindowDimensions } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { colors } from "../../../theme";
import BusFront from "lucide-react-native/icons/bus-front";
import { AppIcon } from "../../../components/AppIcon";
import { routeHalo, routeIdentity } from "../routeIdentity";
import { separateSharedSegments, type VisualLine } from "../../../utils/mapSeparation";
import { getSignalFreshness } from "../../../utils/eta";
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
  onSelect: (id: number) => void;
  fill?: boolean;
  selectedUnitId?: number;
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
}: {
  stale: boolean;
  unit: PassengerUnit;
  onSelect: (id: number) => void;
  code: string;
  selected: boolean;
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
      key={`${unit.microId}/${code}/${stale}/${selected}`}
      coordinate={coordinate}
      title={`Micro ${unit.microId} · Ruta ${code}`}
      rotation={unit.heading ?? 0}
      flat={unit.heading !== undefined}
      anchor={{ x: 0.5, y: 0.5 }}
      zIndex={selected ? 3 : 1}
      tracksViewChanges={false}
      onPress={() => onSelect(unit.microId)}
    >
      <View style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
        <View style={{ width: selected ? 34 : 30, height: selected ? 34 : 30, borderRadius: 9, borderWidth: selected ? 3 : 2, borderColor: selected ? colors.navy : identity.primary, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", opacity: stale ? 0.6 : 1, overflow: "hidden" }}>
          <View style={{ position: "absolute", top: 0, height: 4, left: 0, right: 0, backgroundColor: identity.primary }} />
          {identity.secondary && <View style={{ position: "absolute", top: 0, height: 4, left: 0, width: "33%", backgroundColor: identity.secondary }} />}
          {identity.additional && <View style={{ position: "absolute", top: 0, height: 4, right: 0, width: "33%", backgroundColor: identity.additional }} />}
          <AppIcon icon={BusFront} size={12} color={colors.navy} />
          <Text allowFontScaling={false} style={{ fontSize: 9, fontWeight: "800", lineHeight: 10, color: colors.navy }}>{code}</Text>
        </View>
      </View>
    </Marker>
  );
});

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
  onSelect,
  fill = false,
  selectedUnitId,
}: PassengerMapProps) {
  const { height } = useWindowDimensions();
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
  const [ready, setReady] = useState(false);
  const [mapHeight, setMapHeight] = useState(Math.max(200, height * 0.56));
  const [zoomBucket, setZoomBucket] = useState(() => Math.pow(2, Math.round(Math.log2((lastRegion?.latitudeDelta ?? 0.018) * 111320 / Math.max(200, height * 0.56)) * 2) / 2));
  const displayLines = useMemo(() => lines ? separateSharedSegments(lines, zoomBucket) : undefined, [lines, zoomBucket]);
  const overlays = useMemo(() => [
    ...(displayLines?.flatMap(({ id, color, coordinates }) => coordinates.length > 1 ? [
      <Polyline key={`${id}-halo`} coordinates={coordinates} strokeColor={routeHalo(color)} strokeWidth={8} />,
    ] : []) ?? []),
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
  const selectionKey = lines ? lines.map((item) => item.id).join(",") : String(routeId ?? "");
  useEffect(() => {
    if (!ready || !selectionKey) return;
    const coordinates = lines ? lines.flatMap((item) => item.coordinates) : line;
    if (coordinates.length < 2) return;
    let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
    for (const point of coordinates) {
      minLat = Math.min(minLat, point.latitude);
      maxLat = Math.max(maxLat, point.latitude);
      minLng = Math.min(minLng, point.longitude);
      maxLng = Math.max(maxLng, point.longitude);
    }
    map.current?.fitToCoordinates([
      { latitude: minLat, longitude: minLng },
      { latitude: maxLat, longitude: maxLng },
    ], { edgePadding: { top: 68, right: 65, bottom: 85, left: 30 }, animated: !reduced });
    // Se ajusta al cambiar la selección; los reportes GPS no reinician la cámara.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, selectionKey, reduced]);
  useEffect(() => {
    if (ready && target)
      map.current?.animateToRegion(
        { ...target, latitudeDelta: 0.015, longitudeDelta: 0.015 },
        reduced ? 0 : 200,
      );
  }, [ready, target, reduced]);
  return (
    <MapView
      ref={map}
      // La barra de direcciones de Android cubriría el botón «Usar mi ubicación».
      toolbarEnabled={false}
      style={fill ? { flex: 1, borderRadius: 16 } : { height: Math.max(200, height * 0.56), borderRadius: 16 }}
      onLayout={(event) => setMapHeight(event.nativeEvent.layout.height)}
      onMapReady={() => setReady(true)}
      onRegionChangeComplete={(region) => {
        lastRegion = region;
        const metersPerPixel = region.latitudeDelta * 111320 / Math.max(1, mapHeight);
        const nextBucket = Math.pow(2, Math.round(Math.log2(Math.max(0.05, metersPerPixel)) * 2) / 2);
        setZoomBucket((previous) => previous === nextBucket ? previous : nextBucket);
      }}
      initialRegion={lastRegion ?? {
        latitude: -18.014,
        longitude: -70.253,
        latitudeDelta: 0.018,
        longitudeDelta: 0.018,
      }}
    >
      {overlays}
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
      {location && (
        <Marker coordinate={location} title="Mi ubicación" pinColor="green" />
      )}
      {units.map((unit) => (
        <UnitMarker
          key={unit.microId}
          unit={unit}
          stale={getSignalFreshness(unit.lastSeen, now) !== "recent"}
          code={lines?.find((item) => item.id === unit.rutaId)?.code ?? "?"}
          selected={unit.microId === selectedUnitId}
          onSelect={onSelect}
        />
      ))}
    </MapView>
  );
}
