import { ActionButton } from "../../../components/ActionButton";
import { AppText } from "../../../components/AppText";
import { endSession, useSession } from "../store/session";
import { router } from "expo-router";

/** Muestra la identidad confirmada y permite salir desde la vista de cada rol. */
export function AccountActions() {
  const { name, busy, role } = useSession();
  return (
    <>
      <AppText>Cuenta de {name}</AppText>
      {role === "pasajero" && (
        <ActionButton
          title="Mi cuenta"
          variant="outline"
          onPress={() => router.push("/account")}
        />
      )}
      <ActionButton
        title="Cerrar sesión"
        variant="text"
        loading={busy}
        onPress={() => void endSession()}
      />
    </>
  );
}
