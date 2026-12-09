import { ActionButton } from "../../../components/ActionButton";
import { AppText } from "../../../components/AppText";
import { endSession, getCachedProfile, useSession } from "../store/session";
import { router } from "expo-router";
import UserRound from "lucide-react-native/icons/user-round";
import { Pressable, View } from "react-native";
import { AppIcon } from "../../../components/AppIcon";
import { colors, touchTarget } from "../../../theme";

/** Muestra la identidad confirmada y permite salir desde la vista de cada rol. */
export function AccountActions({ compact = false }: { compact?: boolean }) {
  const { name, busy, role } = useSession();
  // En el mapa, la cuenta se abre desde el encabezado. El cierre permanece
  // dentro de Mi cuenta, conservando el mismo servicio de sesión segura.
  if (compact) {
    const surname = getCachedProfile()?.apellido ?? "";
    const initials = `${name.trim().slice(0, 1)}${surname.trim().slice(0, 1) || name.trim().slice(1, 2)}`.toUpperCase();
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Mi cuenta"
        accessibilityHint={role ? `Cuenta de ${name}` : "Cuenta de invitado"}
        onPress={() => router.push("/account")}
        style={{ ...touchTarget, alignItems: "center", justifyContent: "center" }}
      >
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: role ? colors.mint : colors.border, alignItems: "center", justifyContent: "center" }}>
          {role ? <AppText variant="label" style={{ color: colors.navy }}>{initials || "GT"}</AppText> : <AppIcon icon={UserRound} size={19} color={colors.navy} />}
        </View>
      </Pressable>
    );
  }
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
