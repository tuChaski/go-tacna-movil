import { router } from "expo-router";
import { FontAwesome5 } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Pressable, Switch, View } from "react-native";
import { ScreenLayout } from "../components/ScreenLayout";
import { AppText } from "../components/AppText";
import { ActionButton } from "../components/ActionButton";
import { TextField } from "../components/TextField";
import { ScreenStateView } from "../components/ScreenStateView";
import { getDriverWhatsapp, updateDriverWhatsapp } from "../features/driver/services/whatsapp";
import { getCachedProfile, loadAccount } from "../features/auth/store/session";
import { cleanMobile, validMobile } from "../features/auth/services/peruvianContact";
import { colors, radius, spacing } from "../theme";

const national = (value: string) => cleanMobile(value.replace(/^\+?51/, ""));

export default function DriverWhatsappScreen() {
  const [loaded, setLoaded] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [number, setNumber] = useState("");
  const [profileNumber, setProfileNumber] = useState("");
  const [useProfile, setUseProfile] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [more, setMore] = useState(false);
  useEffect(() => {
    let active = true;
    void Promise.all([getDriverWhatsapp(), loadAccount()]).then(([contact, account]) => {
      if (!active) return;
      const phone = national(account.ok ? account.data.data.data.telefono ?? "" : getCachedProfile()?.telefono ?? "");
      setProfileNumber(phone);
      if (contact.ok) {
        const saved = contact.data.data.data;
        setEnabled(saved.autorizado);
        setNumber(national(saved.numero ?? ""));
        setUseProfile(!!phone && saved.numero === `51${phone}`);
      } else setNotice(contact.error.message);
      setLoaded(true);
    });
    return () => { active = false; };
  }, []);
  async function save() {
    if (busy) return;
    if (enabled && !validMobile(useProfile ? profileNumber : number)) {
      setNotice("Ingresa un celular de 9 dígitos que empiece en 9.");
      return;
    }
    setBusy(true);
    setNotice("");
    const result = await updateDriverWhatsapp({
      autorizado: enabled,
      ...(enabled && !useProfile ? { numero: number } : {}),
      usar_telefono_perfil: enabled && useProfile,
    });
    if (result.ok) {
      const saved = result.data.data.data;
      setEnabled(saved.autorizado);
      setNumber(national(saved.numero ?? ""));
      setNotice(saved.autorizado ? "Contacto guardado." : "Contacto desactivado.");
    } else setNotice(result.error.message);
    setBusy(false);
  }
  return <ScreenLayout title="Contacto por WhatsApp" onBack={() => router.back()} compact>
    {!loaded ? <ScreenStateView status="loading" /> : <>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
        <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: "#DCFCE7",
          alignItems: "center", justifyContent: "center" }}>
          <FontAwesome5 name="whatsapp" size={25} color="#15803D" />
        </View>
        <AppText style={{ flex: 1 }}>Permite que los pasajeros autorizados te contacten por objetos olvidados.</AppText>
      </View>
      <View style={{ borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1,
        borderColor: colors.border, padding: spacing.md, gap: spacing.md }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <FontAwesome5 name="whatsapp" size={19} color="#15803D" />
          <AppText variant="label" style={{ flex: 1 }}>Permitir contacto</AppText>
          <Switch accessibilityLabel="Permitir contacto" value={enabled} onValueChange={(value) => {
            setEnabled(value); setNotice("");
          }} />
        </View>
        {enabled && <>
          {validMobile(profileNumber) && <Pressable accessibilityRole="radio"
            accessibilityState={{ checked: useProfile }} onPress={() => setUseProfile(true)}
            style={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <AppText style={{ color: useProfile ? colors.primaryInk : colors.muted }}>{useProfile ? "◉" : "○"}</AppText>
            <AppText>Usar mi número del perfil</AppText>
          </Pressable>}
          {useProfile && validMobile(profileNumber) && <AppText variant="small" style={{ color: colors.muted }}>
            +51 {profileNumber}
          </AppText>}
          <Pressable accessibilityRole="radio" accessibilityState={{ checked: !useProfile }}
            onPress={() => setUseProfile(false)}
            style={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <AppText style={{ color: !useProfile ? colors.primaryInk : colors.muted }}>{!useProfile ? "◉" : "○"}</AppText>
            <AppText>Usar otro número</AppText>
          </Pressable>
          {!useProfile && <TextField label="Número de WhatsApp" prefix="+51" value={number}
            onChangeText={(value) => setNumber(cleanMobile(value))} keyboardType="number-pad"
            maxLength={9} autoComplete="tel-national" />}
        </>}
      </View>
      <AppText variant="small" style={{ color: colors.muted }}>
        Tu número se compartirá solo con pasajeros autorizados. Puedes desactivar el contacto cuando quieras.
      </AppText>
      <AppText variant="small" style={{ color: colors.muted }}>Responde los mensajes cuando estés detenido.</AppText>
      <Pressable accessibilityRole="button" accessibilityLabel="Más información" onPress={() => setMore((value) => !value)}
        style={{ minHeight: 44, justifyContent: "center" }}>
        <AppText variant="small" style={{ color: colors.primaryInk }}>Más información {more ? "⌃" : "⌄"}</AppText>
      </Pressable>
      {more && <AppText variant="small" style={{ color: colors.muted }}>
        El contacto solo se ofrece tras un viaje confirmado. Un número válido no garantiza que tenga WhatsApp.
      </AppText>}
      <ActionButton title="Guardar cambios" loading={busy} onPress={() => void save()} />
      {!!notice && <AppText accessibilityRole="alert" accessibilityLiveRegion="polite">{notice}</AppText>}
    </>}
  </ScreenLayout>;
}
