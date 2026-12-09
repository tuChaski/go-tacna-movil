import { router, useIsFocused } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable, Switch, View } from "react-native";
import { ScreenLayout } from "../components/ScreenLayout";
import { AppText } from "../components/AppText";
import { ActionButton } from "../components/ActionButton";
import { ScreenStateView } from "../components/ScreenStateView";
import { routeIdentity } from "../features/passenger/routeIdentity";
import { deleteAllTravels, deleteTravel, getTravelSettings, listTravels, setTravelSettings, type TravelRecord } from "../features/passenger/services/travelHistory";
import { colors, radius, spacing } from "../theme";

const labels = { confirmado: "Viaje confirmado por ti", seguido: "Micro seguido", consultado: "Micro consultado" };

export default function MyTripsScreen() {
  const focused = useIsFocused();
  const [records, setRecords] = useState<TravelRecord[]>([]);
  const [page, setPage] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [optional, setOptional] = useState(false);
  useEffect(() => {
    if (!focused) return;
    let active = true;
    void Promise.all([listTravels(1), getTravelSettings()]).then(([items, settings]) => {
      if (!active) return;
      if (items.ok) {
        setRecords(items.data.data.data);
        setPage(1);
        setLastPage(items.data.data.meta.last_page);
        setError("");
      } else setError(items.error.message);
      if (settings.ok) setOptional(settings.data.data.data.historial_consultas);
      setLoading(false);
    });
    return () => { active = false; };
  }, [focused]);
  async function more() {
    if (busy || page >= lastPage) return;
    setBusy(true);
    const result = await listTravels(page + 1);
    if (result.ok) {
      setRecords((current) => [...current, ...result.data.data.data.filter((item) => !current.some((old) => old.id === item.id))]);
      setPage(page + 1);
      setLastPage(result.data.data.meta.last_page);
    } else setError(result.error.message);
    setBusy(false);
  }
  async function changeOptional(value: boolean) {
    setBusy(true);
    const result = await setTravelSettings(value);
    if (result.ok) {
      setOptional(value);
      if (!value) setRecords((current) => current.filter((item) => item.tipo === "confirmado"));
    } else setError(result.error.message);
    setBusy(false);
  }
  function remove(item: TravelRecord) {
    Alert.alert("Eliminar registro", `¿Eliminar el registro de ${item.placa ?? "este micro"}?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: () => { void (async () => {
        const result = await deleteTravel(item.id);
        if (result.ok) setRecords((current) => current.filter((row) => row.id !== item.id));
        else setError(result.error.message);
      })(); } },
    ]);
  }
  function removeAll() {
    Alert.alert("Borrar Mis viajes", "Se eliminarán todos tus registros guardados. ¿Continuar?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Borrar todo", style: "destructive", onPress: () => { void (async () => {
        const result = await deleteAllTravels();
        if (result.ok) { setRecords([]); setPage(1); setLastPage(1); }
        else setError(result.error.message);
      })(); } },
    ]);
  }
  return <ScreenLayout title="Mis viajes" onBack={() => router.replace("/account")}>
    <View style={{ backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.lg,
      flexDirection: "row", alignItems: "center", gap: spacing.md }}>
      <View style={{ flex: 1 }}>
        <AppText variant="label">Guardar micros consultados</AppText>
        <AppText variant="small">Opcional. Puedes desactivarlo cuando quieras; se borrarán esas consultas.</AppText>
      </View>
      <Switch value={optional} onValueChange={(value) => void changeOptional(value)} disabled={busy || loading} />
    </View>
    {!!error && <AppText accessibilityRole="alert">{error}</AppText>}
    {loading ? <ScreenStateView status="loading" message="Consultando tus viajes…" /> : records.length === 0 ?
      <ScreenStateView status="empty" title="Aún no tienes viajes" message="Tus viajes aparecerán aquí cuando selecciones “Estoy en este micro” desde el mapa." /> : <>
      {records.map((item) => {
        const identity = routeIdentity(item.ruta ?? "");
        return <View key={item.id} style={{ backgroundColor: colors.surface, padding: spacing.md,
          borderRadius: radius.lg, borderLeftWidth: 5, borderLeftColor: identity.primary, gap: spacing.xs }}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Ver ${labels[item.tipo]}, ${item.placa ?? "micro"}`}
            onPress={() => router.push({ pathname: "/trip-record", params: { id: String(item.id) } })}>
            <AppText variant="label">{item.ruta ?? `Ruta ${item.ruta_id}`} · {item.placa ?? `Micro ${item.micro_id}`}</AppText>
            <AppText variant="small">{labels[item.tipo]} · {new Date(item.fecha).toLocaleString("es-PE")}</AppText>
          </Pressable>
          <ActionButton title="Eliminar registro" variant="text" onPress={() => remove(item)} />
        </View>;
      })}
      {page < lastPage && <ActionButton title="Cargar más" variant="outline" loading={busy} onPress={() => void more()} />}
      <ActionButton title="Borrar todo el historial" variant="danger" onPress={removeAll} />
    </>}
  </ScreenLayout>;
}
