import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Switch, TextInput, View } from "react-native";
import { ScreenLayout } from "../components/ScreenLayout";
import { AppText } from "../components/AppText";
import { ActionButton } from "../components/ActionButton";
import { ScreenStateView } from "../components/ScreenStateView";
import { getDriverWhatsapp, updateDriverWhatsapp } from "../features/driver/services/whatsapp";
import { colors, radius, spacing } from "../theme";

export default function DriverWhatsappScreen() {
  const [loaded, setLoaded] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [number, setNumber] = useState("");
  const [useProfile, setUseProfile] = useState(false);
  const [profileAvailable, setProfileAvailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    let active = true;
    void getDriverWhatsapp().then((result) => {
      if (!active) return;
      if (result.ok) {
        setEnabled(result.data.data.data.autorizado);
        setNumber(result.data.data.data.numero ?? "");
        setProfileAvailable(result.data.data.data.telefono_perfil_disponible);
      } else setNotice(result.error.message);
      setLoaded(true);
    });
    return () => { active = false; };
  }, []);
  async function save() {
    setBusy(true);
    const result = await updateDriverWhatsapp({ autorizado: enabled, numero: number, usar_telefono_perfil: useProfile });
    if (result.ok) {
      setEnabled(result.data.data.data.autorizado);
      setNumber(result.data.data.data.numero ?? "");
      setNotice(enabled ? "Contacto autorizado actualizado." : "Autorización retirada. El número ya no está disponible para pasajeros.");
    } else setNotice(result.error.message);
    setBusy(false);
  }
  return <ScreenLayout title="Contacto de objetos perdidos" onBack={() => router.replace("/driver")}>
    {!loaded ? <ScreenStateView status="loading" /> : <>
      <AppText>El número autorizado solo se ofrecerá a pasajeros que hayan confirmado un viaje contigo. Puedes retirarlo cuando quieras.</AppText>
      <AppText variant="small">Configura este contacto con el vehículo detenido. Responde las consultas cuando no estés manejando.</AppText>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
        <AppText variant="label" style={{ flex: 1 }}>Autorizar contacto por WhatsApp</AppText>
        <Switch value={enabled} onValueChange={setEnabled} />
      </View>
      {enabled && <>
        {profileAvailable && <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          <AppText style={{ flex: 1 }}>Usar mi número del perfil</AppText>
          <Switch value={useProfile} onValueChange={setUseProfile} />
        </View>}
        {!useProfile && <TextInput value={number} onChangeText={setNumber} keyboardType="phone-pad"
          placeholder="Celular de WhatsApp" accessibilityLabel="Número de WhatsApp"
          style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, borderWidth: 1,
            borderRadius: radius.md, minHeight: 52, paddingHorizontal: spacing.md }} />}
        <AppText variant="small">Al guardar autorizas el uso de ese número para consultas sobre objetos perdidos de viajes confirmados.</AppText>
      </>}
      <ActionButton title="Guardar configuración" loading={busy} onPress={() => void save()} />
      {!!notice && <AppText accessibilityRole="alert">{notice}</AppText>}
    </>}
  </ScreenLayout>;
}
