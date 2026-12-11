import { Text, View } from "react-native";
import BusFront from "lucide-react-native/icons/bus-front";
import Footprints from "lucide-react-native/icons/footprints";
import Flag from "lucide-react-native/icons/flag";
import type { LucideIcon } from "lucide-react-native";
import { AppIcon } from "../../../components/AppIcon";
import { UserLocationMarker } from "./UserLocationMarker";
import MapView, { Marker, Polyline } from "react-native-maps";
import type { Coordinates } from "../../../types/geo";
import { routeLabel, type TripAlternative } from "../services/tripPlanner";
import type { PassengerUnit } from "../../../store/passengerFleet";
import { distanceMeters } from "../../../utils/geo";
import { useEffect, useMemo, useRef, useState } from "react";

export interface TripPlannerMapProps {
  origin?: Coordinates;
  userLocation?: Coordinates;
  userAccuracy?: number;
  destination?: Coordinates;
  alternative?: TripAlternative;
  picking?: "origin" | "destination";
  onPick: (point: Coordinates) => void;
  units?: PassengerUnit[];
  fill?: boolean;
}

/** Por debajo de este umbral no se dibuja una etapa peatonal: sería ficticia. */
const MIN_WALK_M = 3;
/** Una caminata más corta se dibuja sin etiqueta propia: la etiqueta chocaría con los marcadores. */
const LABEL_WALK_M = 80;
const WALK_COLOR = "#475569";
const mapPoint = (point: Coordinates) => ({ latitude: point.lat, longitude: point.lng });
const middle = (a: Coordinates, b: Coordinates): Coordinates => ({ lat: (a.lat + b.lat) / 2, lng: (a.lng + b.lng) / 2 });
const walkLabel = (meters: number) => `Camina ${Math.round(meters)} m`;
const pathMiddle = (geometry: { coordinates: [number, number][] } | undefined, fallback: Coordinates): Coordinates => {
  const point = geometry?.coordinates[Math.floor(geometry.coordinates.length / 2)];
  return point ? { lng: point[0], lat: point[1] } : fallback;
};

export function TripPlannerMap({ origin, userLocation, userAccuracy, destination, alternative, picking, onPick, units = [], fill = false }: TripPlannerMapProps) {
  const map = useRef<MapView>(null);
  const userMoved = useRef(false);
  const centeredOnUser = useRef(false);
  const coordinates = alternative?.segmento.coordinates;
  const ride = useMemo(() => coordinates?.map(([lng, lat]) => ({ latitude: lat, longitude: lng })) ?? [], [coordinates]);
  const [ready, setReady] = useState(false);

  const actualWalk = alternative?.precision.caminata === "ruta_peatonal";
  const walkStart = origin && alternative ? (actualWalk ? alternative.caminar_origen_m : distanceMeters(origin, alternative.abordaje) ?? 0) : 0;
  const walkEnd = destination && alternative ? (actualWalk ? alternative.caminar_destino_m : distanceMeters(alternative.descenso, destination) ?? 0) : 0;
  const showWalkStart = !!origin && !!alternative && walkStart > MIN_WALK_M;
  const hasCode = !!alternative && alternative.codigo_ruta !== "" && alternative.codigo_ruta !== "?";
  const showWalkEnd = !!destination && !!alternative && walkEnd > MIN_WALK_M;

  useEffect(() => {
    if (!ready || !userLocation || origin || destination || userMoved.current || centeredOnUser.current) return;
    centeredOnUser.current = true;
    map.current?.animateToRegion({ ...mapPoint(userLocation), latitudeDelta: 0.008, longitudeDelta: 0.008 }, 250);
  }, [ready, userLocation, origin, destination]);

  // Una alternativa nueva permite volver a enfocar; el gesto manual lo bloquea hasta entonces.
  useEffect(() => { userMoved.current = false; }, [alternative?.ruta_id]);
  useEffect(() => {
    if (!ready || userMoved.current) return;
    // Se enfoca la primera acción del viaje, sin encuadrar el recorrido completo.
    const target = alternative
      ? (showWalkStart && origin ? middle(origin, alternative.abordaje) : alternative.abordaje)
      : origin ?? destination;
    if (!target) return;
    const span = alternative && showWalkStart ? Math.max(0.006, (walkStart / 111_000) * 2.4) : 0.008;
    map.current?.animateToRegion({ ...mapPoint(target), latitudeDelta: span, longitudeDelta: span }, 250);
    // Solo depende de los puntos que definen la primera acción.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [origin?.lat, origin?.lng, destination?.lat, destination?.lng, alternative?.ruta_id, alternative?.abordaje.lat, alternative?.abordaje.lng, ready]);

  return <MapView
    ref={map}
    style={fill ? { flex: 1, width: "100%" } : { width: "100%", height: 310, borderRadius: 16 }}
    toolbarEnabled={false}
    onMapReady={() => setReady(true)}
    onPanDrag={() => { userMoved.current = true; }}
    initialRegion={{ latitude: -18.014, longitude: -70.253, latitudeDelta: 0.008, longitudeDelta: 0.008 }}
    onPress={(event) => picking && onPick({ lat: event.nativeEvent.coordinate.latitude, lng: event.nativeEvent.coordinate.longitude })}
  >
    {userLocation && <UserLocationMarker coordinate={mapPoint(userLocation)} accuracy={userAccuracy} />}
    {origin && <TripPoint point={origin} label="Origen" showLabel={!alternative} detail={showWalkStart ? `${walkLabel(walkStart)} hasta el punto de abordaje (aproximado)` : undefined} icon={Footprints} color="#2563EB" />}
    {destination && <TripPoint point={destination} label="Destino" showLabel={!alternative} detail={showWalkEnd ? `${walkLabel(walkEnd)} desde el punto de descenso (aproximado)` : undefined} icon={Flag} color="#B91C1C" />}
    {alternative && <>
      <Polyline coordinates={ride} strokeColor={alternative.colores.principal} strokeWidth={4}
        lineCap="round" lineJoin="round" />
      {actualWalk && alternative.caminata_origen && showWalkStart &&
        <Polyline coordinates={alternative.caminata_origen.coordinates.map(([lng, lat]) => ({latitude: lat, longitude: lng}))}
          strokeColor="#F8FAFC" strokeWidth={6} lineDashPattern={[8, 5]} />}
      {actualWalk && alternative.caminata_origen && showWalkStart &&
        <Polyline coordinates={alternative.caminata_origen.coordinates.map(([lng, lat]) => ({latitude: lat, longitude: lng}))}
          strokeColor="#1E40AF" strokeWidth={3} lineDashPattern={[8, 5]} />}
      {actualWalk && alternative.caminata_destino && showWalkEnd &&
        <Polyline coordinates={alternative.caminata_destino.coordinates.map(([lng, lat]) => ({latitude: lat, longitude: lng}))}
          strokeColor="#F8FAFC" strokeWidth={6} lineDashPattern={[8, 5]} />}
      {actualWalk && alternative.caminata_destino && showWalkEnd &&
        <Polyline coordinates={alternative.caminata_destino.coordinates.map(([lng, lat]) => ({latitude: lat, longitude: lng}))}
          strokeColor="#1E40AF" strokeWidth={3} lineDashPattern={[8, 5]} />}
      {showWalkStart && origin && walkStart >= LABEL_WALK_M &&
        <TripPoint point={actualWalk ? pathMiddle(alternative.caminata_origen, origin) : origin}
          label={`Camina ${actualWalk ? "" : "~"}${Math.round(walkStart)} m`} icon={Footprints} color={WALK_COLOR} compact />}
      {showWalkEnd && destination && walkEnd >= LABEL_WALK_M &&
        <TripPoint point={actualWalk ? pathMiddle(alternative.caminata_destino, destination) : destination}
          label={`Camina ${actualWalk ? "" : "~"}${Math.round(walkEnd)} m`} icon={Footprints} color={WALK_COLOR} compact />}
      <TripPoint point={alternative.abordaje} label={hasCode ? `Sube aquí · ${routeLabel(alternative)}` : "Sube aquí"}
        detail={`${hasCode ? "" : `${alternative.nombre_ruta} · `}Punto sugerido, no es un paradero oficial`} icon={BusFront} color="#16A34A" />
      <TripPoint point={alternative.descenso} label="Baja aquí"
        detail="Punto sugerido, no es un paradero oficial" icon={BusFront} color="#B45309" />
    </>}
    {units.filter((unit) => unit.status !== "desconectado").map((unit) =>
      <Marker key={`micro-${unit.microId}`} coordinate={{ latitude: unit.lat, longitude: unit.lng }}
        title={`Micro ${unit.microId} · ${alternative?.nombre_ruta ?? "Ruta"}`}
        pinColor={alternative?.colores.principal ?? "#2563EB"} />)}
  </MapView>;
}

interface TripPointProps {
  point: Coordinates; label: string; detail?: string; icon: LucideIcon; color: string; compact?: boolean; showLabel?: boolean;
}

/** Cambiar el texto remonta el marcador: Android lo guarda como imagen y, si no, conservaría la anterior. */
function TripPoint(props: TripPointProps) {
  return <TripPointView key={`${props.label}|${props.showLabel ?? true}`} {...props} />;
}

/** Marcador compacto con icono reconocible. El detalle se consulta al tocarlo para no
 * superponer instrucciones largas sobre las calles. Describe puntos sugeridos, nunca
 * paraderos oficiales. */
function TripPointView({ point, label, detail, icon, color, compact = false, showLabel = true }: TripPointProps) {
  // Se dibuja un instante y luego se congela, para no gastar rendimiento al mover el mapa.
  const [tracking, setTracking] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setTracking(false), 500);
    return () => clearTimeout(timer);
  }, []);
  return <Marker coordinate={mapPoint(point)} title={label} description={detail}
    anchor={{ x: 0.5, y: compact ? 0 : 1 }} tracksViewChanges={tracking}>
    <View collapsable={false} style={{ alignItems: "center", padding: 2 }}>
      {!compact && <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: color, alignItems: "center", justifyContent: "center" }}>
        <AppIcon icon={icon} size={18} color={color} />
      </View>}
      {showLabel && <Text numberOfLines={1} style={{ backgroundColor: "#FFFFFF", color: "#142D43", fontSize: 11, fontWeight: "700", borderRadius: 4, paddingHorizontal: 4, borderWidth: compact ? 1 : 0, borderColor: color }}>{label}</Text>}
    </View>
  </Marker>;
}
