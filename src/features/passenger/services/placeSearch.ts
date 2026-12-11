import type { Coordinates } from "../../../types/geo";
import { distanceMeters } from "../../../utils/geo";
import { isRecord } from "../../../utils/validation";

export interface PlaceSuggestion {
  id: string;
  title: string;
  detail: string;
  point: Coordinates;
  distanceMeters?: number;
}

const TACNA = { lat: -18.014, lng: -70.253 };
const BOUNDS = "-70.7,-18.4,-69.8,-17.6";
const USER_AGENT = "GoTacna/1.0 (aplicacion movil de transporte, Tacna)";
const cache = new Map<string, { at: number; places: PlaceSuggestion[] }>();

/** Photon ofrece búsqueda por nombre. Su servidor público sirve para pruebas ocasionales;
 * EXPO_PUBLIC_PLACES_URL permite usar una instancia propia sin cambiar la pantalla. */
export async function searchPlaces(query: string, reference = TACNA, signal?: AbortSignal): Promise<PlaceSuggestion[]> {
  const text = query.trim();
  if (text.length < 3) return [];
  const approximateLat = Number(reference.lat.toFixed(2));
  const approximateLng = Number(reference.lng.toFixed(2));
  const key = `${text.toLocaleLowerCase("es-PE")}:${approximateLat}:${approximateLng}`;
  const saved = cache.get(key);
  if (saved && Date.now() - saved.at < 5 * 60_000) return saved.places;

  const base = process.env.EXPO_PUBLIC_PLACES_URL || "https://photon.komoot.io/api/";
  const url = new URL(base);
  url.searchParams.set("q", text);
  url.searchParams.set("bbox", BOUNDS);
  url.searchParams.set("lat", String(approximateLat));
  url.searchParams.set("lon", String(approximateLng));
  url.searchParams.set("limit", "8");
  // La instancia pública no admite «es»: default conserva los nombres locales de OSM.
  url.searchParams.set("lang", "default");
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener("abort", onAbort);
  let timeout: ReturnType<typeof setTimeout>;
  // El plazo independiente también resuelve si el transporte ignora abort().
  const deadline = new Promise<never>((_, reject) => {
    timeout = setTimeout(() => {
      controller.abort();
      reject(new Error("La búsqueda tardó demasiado. Intenta nuevamente."));
    }, 8000);
  });
  let body: unknown;
  const startedAt = Date.now();
  try {
    body = await Promise.race([
      (async () => {
        // Photon rechaza con 403 el User-Agent «okhttp/*» que React Native envía por defecto en
        // Android. Se identifica la app, como piden las condiciones de uso del servicio público.
        const response = await fetch(url.toString(), { signal: controller.signal, headers: { Accept: "application/json", "User-Agent": USER_AGENT } });
        if (!response.ok) throw new Error("La búsqueda de lugares no está disponible.");
        return response.json();
      })(),
      deadline,
    ]);
  } finally {
    clearTimeout(timeout!);
    signal?.removeEventListener("abort", onAbort);
  }
  if (__DEV__) console.info(`[placeSearch] Photon ${Date.now() - startedAt} ms`);
  if (!isRecord(body) || !Array.isArray(body.features)) throw new Error("La búsqueda devolvió datos inválidos.");
  const places: PlaceSuggestion[] = [];
  const seen = new Set<string>();
  for (const feature of body.features) {
    if (!isRecord(feature) || !isRecord(feature.geometry) || !isRecord(feature.properties)) continue;
    const coordinates = feature.geometry.coordinates;
    if (!Array.isArray(coordinates) || coordinates.length < 2 ||
        typeof coordinates[0] !== "number" || typeof coordinates[1] !== "number") continue;
    const point = { lat: coordinates[1], lng: coordinates[0] };
    if (!Number.isFinite(point.lat) || !Number.isFinite(point.lng) ||
        point.lat < -18.4 || point.lat > -17.6 || point.lng < -70.7 || point.lng > -69.8) continue;
    const props = feature.properties;
    const title = [props.name, props.street].find((value): value is string => typeof value === "string" && value.trim().length > 0);
    if (!title || /(?:openstreetmap|contributors|©|attribution)/i.test(title)) continue;
    const detail = [props.street === title ? undefined : props.street, props.housenumber, props.district, props.city]
      .filter((value): value is string => typeof value === "string" && value.trim().length > 0 && !/(?:openstreetmap|contributors|©|attribution)/i.test(value)).join(" · ") || "Tacna";
    const dedupe = `${title.toLocaleLowerCase("es-PE")}:${point.lat.toFixed(4)}:${point.lng.toFixed(4)}`;
    if (seen.has(dedupe)) continue;
    seen.add(dedupe);
    places.push({ id: String(props.osm_id ?? dedupe), title, detail, point,
      distanceMeters: distanceMeters(reference, point) });
    if (places.length === 5) break;
  }
  cache.set(key, { at: Date.now(), places });
  return places;
}
