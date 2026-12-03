import { ActionButton } from "../../../components/ActionButton";
import { AppText } from "../../../components/AppText";
import { endSession, useSession } from "../store/session";
import { router } from "expo-router";
import UserRound from "lucide-react-native/icons/user-round";
import { IconButton } from "../../../components/IconButton";

/** Muestra la identidad confirmada y permite salir desde la vista de cada rol. */
export function AccountActions({ compact = false }: { compact?: boolean }) {
  const { name, busy, role } = useSession();
  // En el mapa, la cuenta se abre desde el encabezado. El cierre permanece
  // dentro de Mi cuenta, conservando el mismo servicio de sesión segura.
  if (compact && role === "pasajero")
    return (
      <IconButton
        label="Mi cuenta"
        icon={UserRound}
        onPress={() => router.push("/account")}
      />
    );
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
