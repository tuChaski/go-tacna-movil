import { driverRequest } from "../../auth/store/session";
import { isRecord } from "../../../utils/validation";

interface DriverProfile {
  empresa: { razon_social: string };
  micro_actual?: {
    placa: string;
    estado: string;
    ruta?: { nombre_ruta: string; activo: boolean } | null;
  } | null;
}

/** Core omite micro_actual y ruta cuando falta la relación correspondiente.
 * Una respuesta mal formada debe mostrar un error y permitir reintentar. */
export function isDriverProfile(
  value: unknown,
): value is { success: true; data: DriverProfile } {
  if (!isRecord(value) || value.success !== true || !isRecord(value.data))
    return false;
  const { empresa, micro_actual: micro } = value.data;
  if (!isRecord(empresa) || typeof empresa.razon_social !== "string")
    return false;
  if (micro == null) return true;
  if (
    !isRecord(micro) ||
    typeof micro.placa !== "string" ||
    typeof micro.estado !== "string"
  )
    return false;
  return (
    micro.ruta == null ||
    (isRecord(micro.ruta) &&
      typeof micro.ruta.nombre_ruta === "string" &&
      typeof micro.ruta.activo === "boolean")
  );
}

export function getDriverProfile() {
  return driverRequest({ path: "conductor/perfil" }, isDriverProfile);
}
