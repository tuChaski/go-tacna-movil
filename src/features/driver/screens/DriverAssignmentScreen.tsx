import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Pressable, StyleSheet, View } from "react-native";
import { router, useIsFocused } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import UserRound from "lucide-react-native/icons/user-round";
import MessageCircle from "lucide-react-native/icons/message-circle";
import { BrandMark } from "../../../components/AppHeader";
import { AppIcon } from "../../../components/AppIcon";
import { AppText } from "../../../components/AppText";
import { ActionButton } from "../../../components/ActionButton";
import { ScreenStateView } from "../../../components/ScreenStateView";
import { colors, radius, spacing, touchTarget } from "../../../theme";
import { getCachedProfile, useSession } from "../../auth/store/session";
import { usePassengerLocation } from "../../passenger/hooks/usePassengerLocation";
import { DriverMap } from "../components/DriverMap";
import { LiveTripControls } from "../components/LiveTripControls";
import { getDriverProfile, type DriverProfile } from "../services/assignment";
import type { Coordinates } from "../../../types/geo";
import type { CoreLocationEmission } from "../../../types/telemetry";

/** Consulta la asignación al abrir y al volver al primer plano. Durante un
 * recorrido conserva la unidad visible hasta que Core confirme el cierre. */
export function DriverAssignmentScreen({ onWhatsapp }: { onWhatsapp?: () => void } = {}) {
  const [profile, setProfile] = useState<DriverProfile>();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [capturing, setCapturing] = useState(false);
  const [tripRunning, setTripRunning] = useState(false);
  const [driverPoint, setDriverPoint] = useState<Coordinates>();
  const [positionSeenAt, setPositionSeenAt] = useState<number>();
  const [speed, setSpeed] = useState(0);
  const runningRef = useRef(false);
  const requestId = useRef(0);
  const name = useSession((state) => state.name);
  const focused = useIsFocused();
  const onLocalPosition = useCallback(() => {
    setPositionSeenAt(Date.now());
    setSpeed(0);
  }, []);
  const location = usePassengerLocation(!capturing, onLocalPosition);
  const refresh = useCallback(async (force = false) => {
    if (runningRef.current && !force) return;
    const current = ++requestId.current;
    const result = await getDriverProfile();
    if (current !== requestId.current) return;
    if (result.ok) {
      const next = result.data.data.data;
      setProfile(next);
      setTripRunning(next.micro_actual?.estado === "en_recorrido");
      runningRef.current = next.micro_actual?.estado === "en_recorrido";
      setMessage("");
    } else setMessage(result.error.message);
    setLoading(false);
  }, []);
  useEffect(() => {
    if (focused) void Promise.resolve().then(() => refresh());
  }, [focused, refresh]);
  useEffect(() => {
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    const generation = requestId;
    return () => { generation.current++; listener.remove(); };
  }, [refresh]);
  const onTripStateChange = useCallback((running: boolean) => {
    runningRef.current = running;
    setTripRunning(running);
  }, []);
  const onPosition = useCallback((sample: CoreLocationEmission) => {
    setDriverPoint({ lat: sample.latitud, lng: sample.longitud });
    setPositionSeenAt(sample.fecha_hora ? Date.parse(sample.fecha_hora) || Date.now() : Date.now());
    setSpeed(sample.velocidad ?? 0);
  }, []);
  const onRefresh = useCallback(() => { runningRef.current = false; void refresh(true); }, [refresh]);
  const micro = profile?.micro_actual;
  const hasControls = !!micro && (!!micro.ruta?.activo || micro.estado === "en_recorrido");
  const position = capturing ? driverPoint ?? location.reference : location.reference;
  const initials = `${name.trim().slice(0, 1)}${getCachedProfile()?.apellido?.trim().slice(0, 1) ?? ""}`.toUpperCase();
  return <SafeAreaView style={styles.screen}>
    <View style={styles.header}>
      <BrandMark />
      <AppText variant="heading" style={styles.brand}>Go Tacna</AppText>
      <Pressable accessibilityRole="button" accessibilityLabel="Mi perfil de conductor"
        onPress={() => router.push("/driver-profile")}
        style={styles.profileButton}>
        {initials ? <AppText variant="label" style={{ color: colors.navy }}>{initials}</AppText>
          : <AppIcon icon={UserRound} size={20} color={colors.navy} />}
      </Pressable>
    </View>
    <View style={styles.map}>
      <DriverMap profile={profile} position={position} lastSeen={positionSeenAt} speed={speed}
        accuracy={location.accuracy} onLocate={() => { void location.locate(); }} locating={location.busy} />
      {!!location.notice && <View style={styles.mapNotice}>
        <AppText variant="small">{location.notice}</AppText>
      </View>}
    </View>
    <View style={styles.panel}>
      <View style={styles.handle} />
      {loading && <AppText variant="small">Consultando tu asignación…</AppText>}
      {!loading && !!message && <ScreenStateView status="error" message={message}
        onAction={() => { setLoading(true); void refresh(true); }} />}
      {!loading && !message && !micro && <AppText variant="label">Aún no tienes una unidad asignada.</AppText>}
      {!loading && !message && micro && !hasControls && <AppText variant="label">La ruta asignada no está activa.</AppText>}
      {hasControls && <LiveTripControls key={micro.id} initialRunning={tripRunning}
        gpsAvailable={!tripRunning && !!location.reference && !location.notice} onPosition={onPosition}
        onCapturingChange={setCapturing} onTripStateChange={onTripStateChange} onRefresh={onRefresh} />}
      <ActionButton title="Gestionar contacto de WhatsApp" icon={MessageCircle} variant="outline"
        onPress={onWhatsapp ?? (() => router.push("/driver-whatsapp"))} />
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { height: 58, backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: colors.border,
    paddingHorizontal: spacing.md, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  brand: { color: colors.navy, flex: 1 },
  profileButton: { ...touchTarget, width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.mint, alignItems: "center", justifyContent: "center" },
  map: { flex: 1, minHeight: 0 },
  mapNotice: { position: "absolute", top: 8, left: 8, right: 70, padding: 8,
    borderRadius: radius.md, backgroundColor: colors.surface },
  panel: { backgroundColor: colors.surface, borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl, padding: spacing.md, paddingBottom: spacing.lg,
    gap: spacing.md, borderTopWidth: 1, borderColor: colors.border },
  handle: { width: 38, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: "center" },
});
