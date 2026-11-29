import { useEffect, useState } from "react";
import { ActionButton } from "../../../components/ActionButton";
import { AppText } from "../../../components/AppText";
import { ScreenLayout } from "../../../components/ScreenLayout";
import { AccountActions } from "../../auth/components/AccountActions";
import { LiveTripControls } from "../components/LiveTripControls";
import { getDriverProfile } from "../services/assignment";

/** Consulta la asignación al entrar o al actualizar. El indicador local evita
 * aplicar una respuesta anterior si se desmonta la pantalla o cambia la consulta. */
export function DriverAssignmentScreen() {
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
      {!hasControls && <AccountActions />}
      <AppText variant="heading">Mi asignación</AppText>
      {!result && <AppText>Consultando tu asignación…</AppText>}
      {result && !result.ok && (
        <AppText accessibilityRole="alert">{result.error.message}</AppText>
      )}
      {profile && (
        <>
          <AppText>{profile.empresa.razon_social}</AppText>
          {micro ? (
            <>
              <AppText>Unidad · {micro.placa}</AppText>
              <AppText>
                {micro.ruta?.activo
                  ? micro.ruta.nombre_ruta
                  : "Sin ruta activa asignada."}
              </AppText>
            </>
          ) : (
            <AppText>
              Aún no tienes un micro asignado. Consulta al administrador de tu
              empresa.
            </AppText>
          )}
        </>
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
    </ScreenLayout>
  );
}
