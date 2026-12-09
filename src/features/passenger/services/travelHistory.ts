import { roleRequest, useSession } from "../../auth/store/session";
import { httpClient } from "../../../services/api/httpClient";
import { isRecord } from "../../../utils/validation";

export type TravelKind = "consultado" | "seguido" | "confirmado";
export interface TravelRecord {
  id: number;
  tipo: TravelKind;
  estado: string;
  micro_id: number;
  ruta_id: number;
  placa: string | null;
  ruta: string | null;
  fecha: string;
  contacto_disponible: boolean;
}
export interface TravelSettings { historial_consultas: boolean; conservacion_dias: number }
export interface TravelContact { url_base: string; mensaje_sugerido: string; aviso: string }
export interface MicroSummary { id: number; placa: string; ruta_id: number; estado: string }

const positive = (value: unknown) => Number.isSafeInteger(value) && typeof value === "number" && value > 0;
const textOrNull = (value: unknown) => value === null || typeof value === "string";
const envelope = <T>(value: unknown, valid: (item: unknown) => item is T): value is { success: true; data: T } =>
  isRecord(value) && value.success === true && valid(value.data);
const isRecordItem = (value: unknown): value is TravelRecord => isRecord(value)
  && positive(value.id) && positive(value.micro_id) && positive(value.ruta_id)
  && ["consultado", "seguido", "confirmado"].includes(String(value.tipo))
  && typeof value.estado === "string" && textOrNull(value.placa) && textOrNull(value.ruta)
  && typeof value.fecha === "string" && Number.isFinite(Date.parse(value.fecha))
  && typeof value.contacto_disponible === "boolean";
const isSettings = (value: unknown): value is TravelSettings => isRecord(value)
  && typeof value.historial_consultas === "boolean" && positive(value.conservacion_dias);
const isContact = (value: unknown): value is TravelContact => isRecord(value)
  && typeof value.url_base === "string" && /^https:\/\/wa\.me\/\d+$/.test(value.url_base)
  && typeof value.mensaje_sugerido === "string" && typeof value.aviso === "string";
const isMicro = (value: unknown): value is MicroSummary => isRecord(value)
  && positive(value.id) && positive(value.ruta_id) && typeof value.placa === "string"
  && typeof value.estado === "string";

let settingsCache: TravelSettings | undefined;
useSession.subscribe((next, previous) => {
  if (next.generation !== previous.generation || next.role !== previous.role) settingsCache = undefined;
});

export async function getTravelSettings() {
  const result = await roleRequest("pasajero", { path: "mis-viajes/configuracion" },
    (value): value is { success: true; data: TravelSettings } => envelope(value, isSettings));
  if (result.ok) settingsCache = result.data.data.data;
  return result;
}

export async function setTravelSettings(enabled: boolean) {
  const result = await roleRequest("pasajero", { path: "mis-viajes/configuracion", method: "PATCH", body: { historial_consultas: enabled } },
    (value): value is { success: true; data: TravelSettings } => envelope(value, isSettings));
  if (result.ok) settingsCache = result.data.data.data;
  return result;
}

export async function recordTravelActivity(microId: number, type: "consultado" | "seguido") {
  if (useSession.getState().role !== "pasajero") return;
  if (!settingsCache) await getTravelSettings();
  if (!settingsCache?.historial_consultas) return;
  await roleRequest("pasajero", { path: "mis-viajes/actividad", method: "POST", body: { micro_id: microId, tipo: type } },
    (value): value is { success: true; data: TravelRecord } => envelope(value, isRecordItem));
}

export function confirmTravel(microId: number) {
  return roleRequest("pasajero", { path: "mis-viajes/confirmar", method: "POST", body: { micro_id: microId } },
    (value): value is { success: true; data: TravelRecord } => envelope(value, isRecordItem));
}

export function listTravels(page = 1) {
  return roleRequest("pasajero", { path: `mis-viajes?page=${page}` },
    (value): value is { success: true; data: TravelRecord[]; meta: { current_page: number; last_page: number; total: number } } =>
      isRecord(value) && value.success === true && Array.isArray(value.data) && value.data.every(isRecordItem)
      && isRecord(value.meta) && positive(value.meta.current_page) && positive(value.meta.last_page)
      && typeof value.meta.total === "number" && value.meta.total >= 0);
}

export function getTravel(id: number) {
  return roleRequest("pasajero", { path: `mis-viajes/${id}` },
    (value): value is { success: true; data: TravelRecord } => envelope(value, isRecordItem));
}

export function deleteTravel(id: number) {
  return roleRequest("pasajero", { path: `mis-viajes/${id}`, method: "DELETE" },
    (value): value is { success: true; data: null } => isRecord(value) && value.success === true && value.data === null);
}

export function deleteAllTravels() {
  return roleRequest("pasajero", { path: "mis-viajes", method: "DELETE" },
    (value): value is { success: true; data: null } => isRecord(value) && value.success === true && value.data === null);
}

export function getTravelContact(id: number) {
  return roleRequest("pasajero", { path: `mis-viajes/${id}/contacto` },
    (value): value is { success: true; data: TravelContact } => envelope(value, isContact));
}

export function getMicroSummary(id: number) {
  return httpClient.request({ path: `micros/${id}` },
    (value): value is { success: true; data: MicroSummary } => envelope(value, isMicro));
}
