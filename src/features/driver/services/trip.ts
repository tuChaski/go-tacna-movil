import { driverRequest } from "../../auth/store/session";
import { isRecord } from "../../../utils/validation";
import type { CoreLocationEmission } from "../../../types/telemetry";

/** Core confirma el cambio de estado antes de que la consola permita transmitir. */
export function changeTrip(start: boolean) {
  return driverRequest(
    {
      path: start ? "conductor/iniciar" : "conductor/finalizar",
      method: "POST",
    },
    (v): v is { success: true } =>
      isRecord(v) &&
      v.success === true &&
      isRecord(v.data) &&
      v.data.estado_operativo === (start ? "en_recorrido" : "sin_conexion"),
  );
}
export function sendPosition(body: CoreLocationEmission) {
  return driverRequest(
    { path: "conductor/posicion", method: "POST", body },
    (v): v is { success: true } =>
      isRecord(v) &&
      v.success === true &&
      isRecord(v.data) &&
      Number.isInteger(v.data.micro_id),
  );
}
