import { httpClient } from "../../../services/api/httpClient";
import type { Result } from "../../../types/api";
import type { Coordinates } from "../../../types/geo";
import { isRecord } from "../../../utils/validation";

export interface TripAlternative {
  ruta_id: number;
  nombre_ruta: string;
  codigo_ruta: string;
  colores: { principal: string; secundario: string | null; adicional: string | null; verificado: boolean };
  sentido: "trazado_registrado";
  abordaje: Coordinates;
  descenso: Coordinates;
  caminar_origen_m: number;
  caminar_destino_m: number;
  caminata_total_m: number;
  caminata_min_aprox: number;
  distancia_micro_m: number;
  tiempo_viaje_min: null;
  segmento: { type: "LineString"; coordinates: [number, number][] };
  caminata_origen?: { type: "LineString"; coordinates: [number, number][] };
  caminata_destino?: { type: "LineString"; coordinates: [number, number][] };
  precision: { caminata: "linea_recta_aproximada" | "ruta_peatonal"; abordaje: "punto_sugerido_no_paradero"; sentido: "solo_trazado_registrado"; tiempo: "no_disponible" };
  clasificacion: "recomendada" | "menos_caminata" | "otra";
  micros_reportando: number;
}

export interface TripSearchResult {
  alternativas: TripAlternative[];
  radio_busqueda_m: number | null;
  mensaje: string | null;
}

/** El backend entrega «?» como código cuando el nombre de la ruta no empieza con uno: en ese
 * caso se usa el nombre completo para no mostrar «Ruta ?». */
export const routeLabel = (item: Pick<TripAlternative, "codigo_ruta" | "nombre_ruta">) =>
  item.codigo_ruta && item.codigo_ruta !== "?" ? `Ruta ${item.codigo_ruta}` : item.nombre_ruta;

const isPoint = (value: unknown): value is Coordinates =>
  isRecord(value) && typeof value.lat === "number" && Number.isFinite(value.lat) &&
  typeof value.lng === "number" && Number.isFinite(value.lng);

const isGeometry = (value: unknown) => isRecord(value) && value.type === "LineString" &&
  Array.isArray(value.coordinates) && value.coordinates.length >= 2 &&
  value.coordinates.every((point: unknown) => Array.isArray(point) && point.length === 2 &&
    point.every((coordinate: unknown) => typeof coordinate === "number" && Number.isFinite(coordinate)));

const isAlternative = (value: unknown): value is TripAlternative =>
  isRecord(value) && Number.isSafeInteger(value.ruta_id) && typeof value.nombre_ruta === "string" &&
  typeof value.codigo_ruta === "string" && isRecord(value.colores) &&
  typeof value.colores.principal === "string" &&
  (value.colores.secundario === null || typeof value.colores.secundario === "string") &&
  (value.colores.adicional === null || typeof value.colores.adicional === "string") &&
  typeof value.colores.verificado === "boolean" && value.sentido === "trazado_registrado" &&
  isPoint(value.abordaje) && isPoint(value.descenso) &&
  typeof value.caminar_origen_m === "number" && typeof value.caminar_destino_m === "number" &&
  typeof value.caminata_total_m === "number" && typeof value.caminata_min_aprox === "number" &&
  typeof value.distancia_micro_m === "number" && value.tiempo_viaje_min === null &&
  isRecord(value.segmento) && value.segmento.type === "LineString" &&
  Array.isArray(value.segmento.coordinates) && value.segmento.coordinates.length >= 2 &&
  value.segmento.coordinates.every((point: unknown) => Array.isArray(point) && point.length === 2 && point.every((coordinate: unknown) => typeof coordinate === "number" && Number.isFinite(coordinate))) &&
  isRecord(value.precision) && ["linea_recta_aproximada", "ruta_peatonal"].includes(String(value.precision.caminata)) &&
  (value.precision.caminata !== "ruta_peatonal" || (isGeometry(value.caminata_origen) && isGeometry(value.caminata_destino))) &&
  value.precision.abordaje === "punto_sugerido_no_paradero" &&
  value.precision.sentido === "solo_trazado_registrado" && value.precision.tiempo === "no_disponible" &&
  ["recomendada", "menos_caminata", "otra"].includes(String(value.clasificacion)) &&
  Number.isSafeInteger(value.micros_reportando);

const isSearchResponse = (value: unknown): value is { success: true; data: TripSearchResult } =>
  isRecord(value) && value.success === true && isRecord(value.data) &&
  Array.isArray(value.data.alternativas) && value.data.alternativas.every(isAlternative) &&
  (value.data.radio_busqueda_m === null || typeof value.data.radio_busqueda_m === "number") &&
  (value.data.mensaje === null || typeof value.data.mensaje === "string");

export async function searchTrip(origin: Coordinates, destination: Coordinates): Promise<Result<TripSearchResult>> {
  const params = new URLSearchParams({
    origen_lat: String(origin.lat), origen_lng: String(origin.lng),
    destino_lat: String(destination.lat), destino_lng: String(destination.lng),
  });
  const response = await httpClient.request({ path: `viajes/alternativas?${params}`, timeoutMs: 15000 }, isSearchResponse);
  return response.ok ? { ok: true, data: response.data.data.data } : response;
}
