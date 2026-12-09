import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, TextInput, View } from "react-native";
import { ScreenLayout } from "../components/ScreenLayout";
import { AppText } from "../components/AppText";
import { ActionButton } from "../components/ActionButton";
import { ScreenStateView } from "../components/ScreenStateView";
import { getTravel, getTravelContact, type TravelContact, type TravelRecord } from "../features/passenger/services/travelHistory";
import { colors, radius, spacing } from "../theme";

export default function TripRecordScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const recordId = Number(id);
  const [record, setRecord] = useState<TravelRecord>();
  const [contact, setContact] = useState<TravelContact>();
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!Number.isSafeInteger(recordId) || recordId <= 0) return;
    let active = true;
    void getTravel(recordId).then((result) => {
      if (!active) return;
      if (result.ok) setRecord(result.data.data.data);
      else setNotice(result.error.message);
    });
    return () => { active = false; };
  }, [recordId]);
  async function prepare() {
    if (!record) return;
    setBusy(true);
    const result = await getTravelContact(record.id);
    if (result.ok) { setContact(result.data.data.data); setMessage(result.data.data.data.mensaje_sugerido); setNotice(""); }
    else { setContact(undefined); setNotice("El contacto de este viaje ya no está disponible."); }
    setBusy(false);
  }
  async function openWhatsapp() {
    if (!record || !contact || !message.trim()) return;
    setBusy(true);
    const current = await getTravelContact(record.id);
    if (!current.ok) { setContact(undefined); setNotice("El conductor retiró o perdió la disponibilidad de contacto."); setBusy(false); return; }
    const url = `${current.data.data.data.url_base}?text=${encodeURIComponent(message.trim())}`;
    try {
      if (!await Linking.canOpenURL(url)) throw new Error("No hay aplicación disponible.");
      await Linking.openURL(url);
    } catch { setNotice("No se pudo abrir WhatsApp. Comprueba que esté instalado o usa su versión web."); }
    setBusy(false);
  }
  return <ScreenLayout title="Detalle del viaje" onBack={() => router.replace("/my-trips")}>
    {!record && !notice && <ScreenStateView status="loading" message="Consultando el viaje…" />}
    {!!notice && <AppText accessibilityRole="alert">{notice}</AppText>}
    {record && <>
      <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm }}>
        <AppText variant="heading">{record.ruta ?? `Ruta ${record.ruta_id}`}</AppText>
        <AppText>Micro · {record.placa ?? `Identificador ${record.micro_id}`}</AppText>
        <AppText>Fecha · {new Date(record.fecha).toLocaleString("es-PE")}</AppText>
        <AppText variant="small">{record.tipo === "confirmado" ? "Abordaje confirmado por ti" :
          "Este registro no confirma que hayas abordado el micro."}</AppText>
      </View>
      {record.tipo === "confirmado" && <View style={{ gap: spacing.sm }}>
        <AppText variant="heading">¿Olvidaste algo en este micro?</AppText>
        {record.contacto_disponible ? <ActionButton title="Contactar por WhatsApp" onPress={() => void prepare()} loading={busy} /> :
          <AppText>El conductor no tiene un contacto autorizado disponible para este viaje.</AppText>}
        {contact && <>
          <AppText variant="small">{contact.aviso}</AppText>
          <TextInput accessibilityLabel="Mensaje para el conductor" multiline value={message} onChangeText={setMessage}
            style={{ backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1,
              borderColor: colors.border, minHeight: 140, textAlignVertical: "top", padding: spacing.md, color: colors.text }} />
          <ActionButton title="Revisar en WhatsApp" onPress={() => void openWhatsapp()} loading={busy} />
          <AppText variant="small">El mensaje se abrirá para que lo revises. La aplicación no lo enviará automáticamente.</AppText>
        </>}
      </View>}
    </>}
  </ScreenLayout>;
}
