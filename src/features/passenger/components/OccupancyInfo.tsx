import { useEffect, useState } from "react";
import { AppText } from "../../../components/AppText";
import { httpClient } from "../../../services/api/httpClient";
import { isRecord } from "../../../utils/validation";

/** La capacidad de la unidad es nominal. Solo un reporte de ocupación
 * permitiría afirmar cuántos pasajeros viajan actualmente. */
export function OccupancyInfo({ id }: { id: number }) {
  const [capacity, setCapacity] = useState<number>();
  useEffect(() => {
    let active = true;
    void httpClient
      .request(
        { path: "micros/" + id },
        (v): v is { data: { capacidad_pasajeros: number } } =>
          isRecord(v) &&
          isRecord(v.data) &&
          v.data.id === id &&
          typeof v.data.capacidad_pasajeros === "number" &&
          Number.isSafeInteger(v.data.capacidad_pasajeros) &&
          v.data.capacidad_pasajeros >= 0,
      )
      .then((result) => {
        if (active && result.ok)
          setCapacity(result.data.data.data.capacidad_pasajeros);
      });
    return () => {
      active = false;
    };
  }, [id]);
  return (
    <>
      <AppText>Aforo no reportado</AppText>
      {capacity !== undefined && (
        <AppText>Capacidad nominal · {capacity} pasajeros</AppText>
      )}
    </>
  );
}
