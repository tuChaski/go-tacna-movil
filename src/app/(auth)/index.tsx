import { ScrollView, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { AppHeader } from "@/components/AppHeader";
import { AppText } from "@/components/AppText";
import { ActionButton } from "@/components/ActionButton";
import { MapPreview } from "@/components/MapPreview";
import { restore, useSession } from "@/features/auth/store/session";
import { colors, spacing } from "@/theme";

/** La bienvenida ofrece exploración pública y acceso a los formularios de pasajero. */
export default function Welcome() {
  const { notice, busy } = useSession();
  const { height } = useWindowDimensions();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppHeader location="Tacna, Perú" />
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          width: "100%",
          maxWidth: 600,
          alignSelf: "center",
          padding: spacing.lg,
          gap: spacing.md,
          paddingTop: spacing.lg,
        }}
      >
        <View style={{ height: Math.min(250, Math.max(150, height * 0.25)) }}>
          <MapPreview />
        </View>
        <AppText
          variant="display"
          accessibilityRole="header"
          style={{ color: colors.navy }}
        >
          Tu ciudad, más cerca.
        </AppText>
        <AppText style={{ color: colors.muted }}>
          Encuentra tu ruta y consulta los micros disponibles en Tacna.
        </AppText>
        {notice && <AppText accessibilityRole="alert">{notice}</AppText>}
        {notice && (
          <ActionButton
            title="Revisar sesión"
            variant="text"
            loading={busy}
            onPress={() => void restore()}
          />
        )}
        <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
          <ActionButton
            title="Explorar rutas"
            onPress={() => router.push("/passenger")}
          />
          <ActionButton
            title="Iniciar sesión"
            variant="secondary"
            onPress={() => router.push("/login")}
          />
          <ActionButton
            title="¿No tienes cuenta? Regístrate"
            variant="text"
            onPress={() => router.push("/register")}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
