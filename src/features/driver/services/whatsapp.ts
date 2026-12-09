import { driverRequest } from "../../auth/store/session";
import { isRecord } from "../../../utils/validation";

export interface DriverWhatsapp { autorizado: boolean; numero: string | null; telefono_perfil_disponible: boolean }
const valid = (value: unknown): value is { success: true; data: DriverWhatsapp } =>
  isRecord(value) && value.success === true && isRecord(value.data)
  && typeof value.data.autorizado === "boolean"
  && (value.data.numero === null || typeof value.data.numero === "string")
  && typeof value.data.telefono_perfil_disponible === "boolean";

export const getDriverWhatsapp = () => driverRequest({ path: "conductor/whatsapp" }, valid);
export const updateDriverWhatsapp = (body: { autorizado: boolean; numero?: string; usar_telefono_perfil?: boolean }) =>
  driverRequest({ path: "conductor/whatsapp", method: "PATCH", body }, valid);
