import { router } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import BusFront from "lucide-react-native/icons/bus-front";
import Building2 from "lucide-react-native/icons/building-2";
import KeyRound from "lucide-react-native/icons/key-round";
import MessageCircle from "lucide-react-native/icons/message-circle";
import LogOut from "lucide-react-native/icons/log-out";
import UserRound from "lucide-react-native/icons/user-round";
import { ScreenLayout } from "../components/ScreenLayout";
import { AppIcon } from "../components/AppIcon";
import { AppText } from "../components/AppText";
import { ActionButton } from "../components/ActionButton";
import { SectionCard } from "../components/SectionCard";
import { getCachedProfile, loadAccount, endSession } from "../features/auth/store/session";
import { getDriverProfile, type DriverProfile } from "../features/driver/services/assignment";
import { routeIdentity, routeTitle } from "../features/passenger/routeIdentity";
import { colors, spacing } from "../theme";

export default function DriverProfileScreen() {
  const [profile, setProfile] = useState(getCachedProfile());
  const [assignment, setAssignment] = useState<DriverProfile>();
  const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    void Promise.all([loadAccount(), getDriverProfile()]).then(([account, assigned]) => {
      if (!active) return;
      if (account.ok) setProfile(account.data.data.data);
      if (assigned.ok) setAssignment(assigned.data.data.data);
      else setMessage(assigned.error.message);
    });
    return () => { active = false; };
  }, []);
  const micro = assignment?.micro_actual;
  const route = micro?.ruta;
  const identity = route ? routeIdentity(route.nombre_ruta) : undefined;
  const name = `${profile?.nombre ?? "Conductor"} ${profile?.apellido ?? ""}`.trim();
  const initials = `${profile?.nombre?.[0] ?? ""}${profile?.apellido?.[0] ?? ""}`.toUpperCase();
  return <ScreenLayout title="Mi perfil" onBack={() => router.canGoBack() ? router.back() : router.replace("/driver")} compact>
    <View style={{ alignItems: "center", gap: spacing.xs }}>
      <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: colors.mint,
        alignItems: "center", justifyContent: "center" }}>
        {initials ? <AppText variant="heading" style={{ color: colors.navy }}>{initials}</AppText>
          : <AppIcon icon={UserRound} size={28} color={colors.navy} />}
      </View>
      <AppText variant="heading">{name}</AppText>
      <AppText variant="small" style={{ color: colors.muted }}>Conductor</AppText>
    </View>
    <SectionCard title="Mi unidad" icon={BusFront}>
      {micro ? <>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: identity?.primary ?? colors.muted,
            alignItems: "center", justifyContent: "center" }}>
            <AppText variant="label" style={{ color: colors.surface }}>{identity?.code ?? "?"}</AppText>
          </View>
          <AppText variant="label" style={{ flex: 1 }}>{route ? routeTitle(route.nombre_ruta) : "Sin ruta activa"}</AppText>
        </View>
        <AppText>Placa · {micro.placa}</AppText>
        <AppText variant="small">Unidad {micro.id}</AppText>
        {route && <AppText variant="small">{route.nombre_ruta}</AppText>}
      </> : <AppText>Aún no tienes una unidad asignada.</AppText>}
      {assignment && <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
        <AppIcon icon={Building2} size={17} color={colors.muted} />
        <AppText variant="small" style={{ flex: 1 }}>{assignment.empresa.razon_social}</AppText>
      </View>}
    </SectionCard>
    {!!message && <AppText accessibilityRole="alert">{message}</AppText>}
    <ActionButton title="Editar perfil" icon={UserRound} variant="outline" onPress={() => router.push("/edit-profile")} />
    <ActionButton title="Cambiar contraseña" icon={KeyRound} variant="outline" onPress={() => router.push("/change-password")} />
    <ActionButton title="Gestionar contacto de WhatsApp" icon={MessageCircle} variant="outline" onPress={() => router.push("/driver-whatsapp")} />
    <ActionButton title="Cerrar sesión" icon={LogOut} variant="text" onPress={() => { void endSession(); router.replace("/"); }} />
  </ScreenLayout>;
}
