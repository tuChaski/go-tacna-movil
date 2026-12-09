import { httpClient } from "../../../services/api/httpClient";
import { isGeoJsonLineString, type Route } from "../../../types/geo";
import { isRecord } from "../../../utils/validation";
import { type Result } from "../../../types/api";

export interface LightRoute { id: number; nombre_corto: string }
const isLightRoute = (value: unknown): value is LightRoute =>
  isRecord(value) && typeof value.id === "number" && Number.isSafeInteger(value.id) && value.id > 0 &&
  typeof value.nombre_corto === "string";
const isCatalog = (value: unknown): value is { success: true; data: LightRoute[] } =>
  isRecord(value) && value.success === true && Array.isArray(value.data) && value.data.every(isLightRoute);

let catalog: LightRoute[] | undefined;
let catalogAt = 0;
let pendingCatalog: Promise<Result<LightRoute[]>> | undefined;
const details = new Map<number, Route>();
const pendingDetails = new Map<number, Promise<Result<Route>>>();

/** El listado no contiene geometría. Las peticiones concurrentes comparten trabajo. */
export function loadLightCatalog(force = false): Promise<Result<LightRoute[]>> {
  if (!force && catalog?.length && Date.now() - catalogAt < 24 * 60 * 60 * 1000)
    return Promise.resolve({ ok: true, data: catalog });
  if (pendingCatalog) return pendingCatalog;
  pendingCatalog = httpClient.request({ path: "rutas/catalogo" }, isCatalog)
    .then((result): Result<LightRoute[]> => {
      if (!result.ok) return catalog ? { ok: true, data: catalog } : result;
      catalog = result.data.data.data;
      catalogAt = Date.now();
      return { ok: true, data: catalog };
    }).finally(() => { pendingCatalog = undefined; });
  return pendingCatalog;
}

/** Se consulta solo tras elegir una ruta; un resultado tardío puede ignorarse en la vista. */
export function loadRouteDetail(id: number): Promise<Result<Route>> {
  const cached = details.get(id);
  if (cached) return Promise.resolve({ ok: true, data: cached });
  const pending = pendingDetails.get(id);
  if (pending) return pending;
  const request = Promise.all([
    httpClient.request({ path: `rutas/${id}/basica` }, (v): v is { success: true; data: Route } =>
      isRecord(v) && v.success === true && isRecord(v.data) &&
      v.data.id === id && typeof v.data.nombre_ruta === "string" &&
      Number.isSafeInteger(v.data.empresa_id) && typeof v.data.activo === "boolean"),
    httpClient.request({ path: `rutas/${id}/trazado` }, (v): v is { success: true; data: { id: number; trazado_ruta: Route["trazado_ruta"] } } =>
      isRecord(v) && v.success === true && isRecord(v.data) && v.data.id === id &&
      (v.data.trazado_ruta == null || isGeoJsonLineString(v.data.trazado_ruta))),
  ]).then((results): Result<Route> => {
    const [basic, line] = results;
    if (!basic.ok) return basic;
    if (!line.ok) return line;
    const route = { ...basic.data.data.data, trazado_ruta: line.data.data.data.trazado_ruta };
    details.set(id, route);
    return { ok: true, data: route };
  }).finally(() => { pendingDetails.delete(id); });
  pendingDetails.set(id, request);
  return request;
}
