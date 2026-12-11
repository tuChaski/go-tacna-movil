import { driverRequest } from "../../auth/store/session";
import { isRecord } from "../../../utils/validation";
import { isGeoJsonLineString, type Route } from "../../../types/geo";

export interface DriverProfile {
  empresa: { razon_social: string };
  micro_actual?: {
    id: number;
    placa: string;
    estado: string;
    ruta_id: number;
    ruta?: Pick<Route, "id" | "nombre_ruta" | "activo" | "trazado_ruta"> | null;
  } | null;
}

/** El mapa utiliza solo la asignación confirmada por Core. */
export function isDriverProfile(value: unknown): value is { success: true; data: DriverProfile } {
  if (!isRecord(value) || value.success !== true || !isRecord(value.data)) return false;
  const { empresa, micro_actual: micro } = value.data;
  if (!isRecord(empresa) || typeof empresa.razon_social !== "string") return false;
  if (micro == null) return true;
  if (!isRecord(micro) || !Number.isSafeInteger(micro.id) || !Number.isSafeInteger(micro.ruta_id)
    || typeof micro.placa !== "string" || typeof micro.estado !== "string") return false;
  if (micro.ruta == null) return true;
  const ruta = micro.ruta;
  return isRecord(ruta) && ruta.id === micro.ruta_id &&
    typeof ruta.nombre_ruta === "string" && typeof ruta.activo === "boolean" &&
    (ruta.trazado_ruta == null || isGeoJsonLineString(ruta.trazado_ruta));
}

export function getDriverProfile() {
  return driverRequest({ path: "conductor/perfil" }, isDriverProfile);
}
