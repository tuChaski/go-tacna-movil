import MapView, { Marker, Polyline } from "react-native-maps";
import type { Coordinates } from "../../../types/geo";
import type { TripAlternative } from "../services/tripPlanner";
import type { PassengerUnit } from "../../../store/passengerFleet";
import { useEffect, useRef, useState } from "react";

export interface TripPlannerMapProps {
  origin?: Coordinates;
  destination?: Coordinates;
  alternative?: TripAlternative;
  picking: "origin" | "destination";
  onPick: (point: Coordinates) => void;
  units?: PassengerUnit[];
  fill?: boolean;
}

const mapPoint = (point: Coordinates) => ({ latitude: point.lat, longitude: point.lng });

export function TripPlannerMap({ origin, destination, alternative, onPick, units = [], fill = false }: TripPlannerMapProps) {
  const map = useRef<MapView>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const points = [origin, destination, alternative?.abordaje, alternative?.descenso].filter((point): point is Coordinates => !!point);
    if (points.length > 1) map.current?.fitToCoordinates(points.map(mapPoint), {
      edgePadding: { top: 180, right: 48, bottom: 240, left: 48 }, animated: true,
    });
    else if (points[0]) map.current?.animateToRegion({ ...mapPoint(points[0]), latitudeDelta: 0.025, longitudeDelta: 0.025 }, 250);
  }, [origin, destination, alternative, ready]);
  return <MapView
    ref={map}
    style={fill ? { flex: 1, width: "100%" } : { width: "100%", height: 310, borderRadius: 16 }}
    toolbarEnabled={false}
    onMapReady={() => setReady(true)}
    initialRegion={{ latitude: -18.014, longitude: -70.253, latitudeDelta: 0.055, longitudeDelta: 0.055 }}
    onPress={(event) => onPick({ lat: event.nativeEvent.coordinate.latitude, lng: event.nativeEvent.coordinate.longitude })}
  >
    {origin && <Marker coordinate={mapPoint(origin)} title="Origen" pinColor="#2563EB" />}
    {destination && <Marker coordinate={mapPoint(destination)} title="Destino" pinColor="#DC2626" />}
    {alternative && <>
      <Polyline coordinates={alternative.segmento.coordinates.map(([lng, lat]) => ({ latitude: lat, longitude: lng }))}
        strokeColor={alternative.colores.principal} strokeWidth={5} />
      {origin && <Polyline coordinates={[mapPoint(origin), mapPoint(alternative.abordaje)]}
        strokeColor="#475569" strokeWidth={2} lineDashPattern={[6, 6]} />}
      {destination && <Polyline coordinates={[mapPoint(alternative.descenso), mapPoint(destination)]}
        strokeColor="#475569" strokeWidth={2} lineDashPattern={[6, 6]} />}
      <Marker coordinate={mapPoint(alternative.abordaje)} title="Punto sugerido para abordar" pinColor="#16A34A" />
      <Marker coordinate={mapPoint(alternative.descenso)} title="Punto sugerido para descender" pinColor="#F59E0B" />
    </>}
    {units.filter((unit) => unit.status !== "desconectado").map((unit) =>
      <Marker key={`micro-${unit.microId}`} coordinate={{ latitude: unit.lat, longitude: unit.lng }}
        title={`Micro ${unit.microId} · ${alternative?.nombre_ruta ?? "Ruta"}`} pinColor={alternative?.colores.principal ?? "#2563EB"} />)}
  </MapView>;
}
