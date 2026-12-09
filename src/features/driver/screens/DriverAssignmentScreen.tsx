import { useEffect, useState } from "react";
import { ActionButton } from "../../../components/ActionButton";
import { StatusBadge } from "../../../components/StatusBadge";
import { AppText } from "../../../components/AppText";
import { ScreenLayout } from "../../../components/ScreenLayout";
import { AccountActions } from "../../auth/components/AccountActions";
import { LiveTripControls } from "../components/LiveTripControls";
import { getDriverProfile } from "../services/assignment";
import { SectionCard } from "../../../components/SectionCard";
import { ScreenStateView } from "../../../components/ScreenStateView";
import BusFront from "lucide-react-native/icons/bus-front";

/** Consulta la asignación al entrar o al actualizar. El indicador local evita
 * aplicar una respuesta anterior si se desmonta la pantalla o cambia la consulta. */
export function DriverAssignmentScreen({ onWhatsapp }: { onWhatsapp?: () => void } = {}) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] =
    useState<Awaited<ReturnType<typeof getDriverProfile>>>();
  useEffect(() => {
    let active = true;
    void getDriverProfile().then((value) => {
      if (active) setResult(value);
    });
    return () => {
      active = false;
    };
  }, [attempt]);
  const profile = result?.ok ? result.data.data.data : undefined;
  const micro = profile?.micro_actual;
  const hasControls =
    micro && (micro.ruta?.activo || micro.estado === "en_recorrido");
  function refresh() {
    setResult(undefined);
    setAttempt((value) => value + 1);
  }
  return (
    <ScreenLayout title="Modo conductor">
      {!result && (
        <ScreenStateView
          status="loading"
          message="Consultando tu asignación…"
        />
      )}
      {result && !result.ok && (
        <AppText accessibilityRole="alert">{result.error.message}</AppText>
      )}
      {profile && (
        <SectionCard
          title={micro ? "Unidad · " + micro.placa : "Mi asignación"}
          icon={BusFront}
          subtitle={profile.empresa.razon_social}
        >
          {micro ? (
            <>
              <AppText>
                {micro.ruta?.activo
                  ? micro.ruta.nombre_ruta
                  : "Sin ruta activa asignada."}
              </AppText>
            </>
          ) : (
            <>
              <StatusBadge label="Sin unidad asignada" tone="neutral" />
              <AppText>
                Aún no tienes un micro asignado. Consulta al administrador de tu
                empresa.
              </AppText>
            </>
          )}
        </SectionCard>
      )}
      {hasControls ? (
        <LiveTripControls
          initialRunning={micro.estado === "en_recorrido"}
          onRefresh={refresh}
        />
      ) : (
        <ActionButton
          title="Actualizar asignación"
          disabled={!result}
          onPress={refresh}
        />
      )}
      {!hasControls && <AccountActions />}
      {onWhatsapp && <ActionButton title="Contacto para objetos perdidos" variant="outline" onPress={onWhatsapp} />}
    </ScreenLayout>
  );
}
