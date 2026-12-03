import { useEffect, useState } from "react";
import { AppText } from "../../../components/AppText";
import { roleRequest } from "../../auth/store/session";
import { isRecord } from "../../../utils/validation";

type Access =
  { plan: "premium"; max_micros: null } | { plan: "gratuito"; max_micros: 2 };

/** Lee la decisión de Core para explicar el cupo. La flota visible siempre
 * procede de la instantánea de Socket.IO, incluso durante una revalidación. */
export function TrackingAccessNotice({
  guest,
  children,
}: {
  guest: boolean;
  children?: (premium: boolean) => React.ReactNode;
}) {
  const [premium, setPremium] = useState(false);
  const [message, setMessage] = useState("Consultando tu plan…");
  useEffect(() => {
    if (guest) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      const result = await roleRequest(
        "pasajero",
        { path: "pasajero/tiempo-real/acceso" },
        (v): v is { data: Access } =>
          isRecord(v) &&
          isRecord(v.data) &&
          ((v.data.plan === "premium" && v.data.max_micros === null) ||
            (v.data.plan === "gratuito" && v.data.max_micros === 2)),
      );
      if (!active) return;
      setPremium(result.ok && result.data.data.data.plan === "premium");
      setMessage(
        !result.ok
          ? "No se pudo confirmar tu plan."
          : result.data.data.data.plan === "premium"
            ? "Plan Premium · Seguimiento de todos los micros activos."
            : "Plan gratuito · Hasta dos micros por línea.",
      );
      timer = setTimeout(refresh, 15000);
    }
    void refresh();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [guest]);
  return (
    <>
      <AppText variant="small">
        {guest
          ? "Como invitado puedes seguir hasta dos micros por línea."
          : message}
      </AppText>
      {children?.(!guest && premium)}
    </>
  );
}
