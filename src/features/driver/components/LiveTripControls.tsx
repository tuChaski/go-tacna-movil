import { useEffect, useRef, useState } from "react";
import { Alert, AppState, Pressable, View } from "react-native";
import MapPin from "lucide-react-native/icons/map-pin";
import Radio from "lucide-react-native/icons/radio";
import Play from "lucide-react-native/icons/play";
import Square from "lucide-react-native/icons/square";
import { ActionButton } from "../../../components/ActionButton";
import { AppIcon } from "../../../components/AppIcon";
import { AppText } from "../../../components/AppText";
import { ensureLocation, watchDriverLocation } from "../../../services/location/driverLocation";
import type { CoreLocationEmission } from "../../../types/telemetry";
import { changeTrip, sendPosition } from "../services/trip";
import { colors, radius, spacing } from "../../../theme";

/** Conserva el circuito existente: un envío en vuelo, pausa fuera de primer plano y
 * cierre confirmado en Core. La vista no confunde permiso GPS con entrega al servidor. */
export function LiveTripControls({ initialRunning, onRefresh, gpsAvailable = false,
  onPosition, onCapturingChange, onTripStateChange }: {
  initialRunning: boolean;
  onRefresh: () => void;
  gpsAvailable?: boolean;
  onPosition?: (position: CoreLocationEmission) => void;
  onCapturingChange?: (capturing: boolean) => void;
  onTripStateChange?: (running: boolean) => void;
}) {
  const [running, setRunning] = useState(initialRunning);
  const [transmit, setTransmit] = useState(false);
  const [foreground, setForeground] = useState(AppState.currentState === "active");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [delivery, setDelivery] = useState<"waiting" | "confirmed" | "failed">("waiting");
  const [gpsSampleSeen, setGpsSampleSeen] = useState(false);
  const capturing = running && transmit && foreground;
  const locked = useRef(false), enabled = useRef(false), alive = useRef(true);
  const pending = useRef<Promise<void> | null>(null);
  const onPositionRef = useRef(onPosition);
  useEffect(() => { onPositionRef.current = onPosition; }, [onPosition]);
  useEffect(() => { onCapturingChange?.(capturing); }, [capturing, onCapturingChange]);
  useEffect(() => { onTripStateChange?.(running); }, [running, onTripStateChange]);
  useEffect(() => {
    alive.current = true;
    const listener = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        enabled.current = false;
        setDelivery("waiting");
        setGpsSampleSeen(false);
      }
      setForeground(state === "active");
    });
    return () => { alive.current = false; enabled.current = false; listener.remove(); };
  }, []);
  // Un recorrido guardado por Core retoma la captura local al abrir la pantalla.
  useEffect(() => {
    if (!initialRunning) return;
    let cancelled = false;
    void Promise.resolve().then(() => ensureLocation()).then(() => {
      if (!cancelled && alive.current && AppState.currentState === "active") setTransmit(true);
    }).catch(() => { if (!cancelled && alive.current) setNotice("Activa el GPS para reanudar el envío."); });
    return () => { cancelled = true; };
  }, [initialRunning]);
  useEffect(() => {
    if (!capturing) return;
    let cancelled = false;
    let remove: (() => void) | undefined;
    enabled.current = true;
    const failed = () => {
      if (!cancelled) {
        enabled.current = false;
        setTransmit(false);
        setDelivery("waiting");
        setGpsSampleSeen(false);
        setNotice("GPS no disponible. Revisa los permisos.");
      }
    };
    void watchDriverLocation((position) => {
      if (cancelled || !enabled.current) return;
      setGpsSampleSeen(true);
      onPositionRef.current?.(position);
      if (pending.current) return;
      pending.current = sendPosition(position)
        .then((result) => {
          if (!cancelled && enabled.current) {
            setDelivery(result.ok ? "confirmed" : "failed");
            if (!result.ok) setNotice(result.error.message);
            else setNotice("");
          }
        }).finally(() => { pending.current = null; });
    }, failed).then((subscription) => {
      if (cancelled) subscription.remove();
      else remove = () => subscription.remove();
    }).catch(failed);
    return () => { cancelled = true; enabled.current = false; remove?.(); };
  }, [capturing]);
  async function operate(start: boolean) {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setNotice("");
    try {
      if (start) {
        await ensureLocation();
        if (!alive.current || AppState.currentState !== "active") return;
        if (!running) {
          const result = await changeTrip(true);
          if (!result.ok) throw new Error(result.error.message);
        }
        if (alive.current) {
          setRunning(true);
          setDelivery("waiting");
          setTransmit(true);
        }
      } else {
        enabled.current = false;
        setTransmit(false);
        await pending.current;
        const result = await changeTrip(false);
        if (!result.ok) throw new Error("No se confirmó el fin del recorrido. GPS pausado. Vuelve a finalizar.");
        if (alive.current) {
          setRunning(false);
          setNotice("Recorrido finalizado.");
          onRefresh();
        }
      }
    } catch (error) {
      if (alive.current) setNotice(error instanceof Error ? error.message : "Operación no disponible.");
    } finally {
      locked.current = false;
      if (alive.current) setBusy(false);
    }
  }
  const activeDelivery = capturing && delivery === "confirmed";
  const gpsActive = gpsAvailable || (capturing && gpsSampleSeen);
  return <View style={{ gap: spacing.md }}>
    <View style={{ flexDirection: "row", gap: spacing.sm }}>
      <Pressable accessibilityRole="button" accessibilityLabel={gpsActive ? "GPS activo" : "GPS desactivado"}
        onPress={() => { if (running && !transmit && !busy) void operate(true); }}
        style={{ flex: 1, minHeight: 44, borderRadius: radius.full, flexDirection: "row", alignItems: "center",
          justifyContent: "center", gap: 5, backgroundColor: gpsActive ? "#E3F7EA" : colors.infoBg }}>
        <AppIcon icon={MapPin} size={16} color={gpsActive ? colors.successInk : colors.muted} />
        <AppText variant="small" style={{ color: gpsActive ? colors.successInk : colors.muted }}>
          {gpsActive ? "GPS activo" : "GPS desactivado"}
        </AppText>
      </Pressable>
      <View style={{ flex: 1, minHeight: 44, borderRadius: radius.full, flexDirection: "row", alignItems: "center",
        justifyContent: "center", gap: 5, backgroundColor: activeDelivery ? "#E3F7EA" : colors.infoBg }}>
        <AppIcon icon={Radio} size={16} color={activeDelivery ? colors.successInk : colors.muted} />
        <AppText variant="small" style={{ color: activeDelivery ? colors.successInk : colors.muted }}>
          {activeDelivery ? "Transmitiendo" : "Sin transmisión"}
        </AppText>
      </View>
    </View>
    <ActionButton title={running ? "Finalizar recorrido" : "Iniciar recorrido"}
      icon={running ? Square : Play} variant={running ? "danger" : "primary"}
      loading={busy} onPress={() => running
        ? Alert.alert("¿Finalizar el recorrido?", "Se detendrá el envío de ubicación.", [
          { text: "Continuar", style: "cancel" },
          { text: "Finalizar", onPress: () => void operate(false) },
        ])
        : void operate(true)} />
    {!!notice && <AppText variant="small" accessibilityRole="alert" accessibilityLiveRegion="polite">
      {notice}
    </AppText>}
  </View>;
}
