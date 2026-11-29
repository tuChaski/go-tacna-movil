import { ActionButton } from "../../../components/ActionButton";
import { AppText } from "../../../components/AppText";
import { endSession, useSession } from "../store/session";

/** Muestra la identidad confirmada y permite salir desde la vista de cada rol. */
export function AccountActions() {
  const { name, busy } = useSession();
  return (
    <>
      <AppText>Cuenta de {name}</AppText>
      <ActionButton
        title="Cerrar sesión"
        variant="text"
        loading={busy}
        onPress={() => void endSession()}
      />
    </>
  );
}
