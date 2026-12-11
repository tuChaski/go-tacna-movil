import { router } from "expo-router";
import { useState } from "react";
import { ScreenLayout } from "../components/ScreenLayout";
import { TextField } from "../components/TextField";
import { ActionButton } from "../components/ActionButton";
import { AppText } from "../components/AppText";
import { getCachedProfile, updateOwnProfile } from "../features/auth/store/session";
import { cleanMobile, validMobile } from "../features/auth/services/peruvianContact";

export default function EditProfile() {
  const profile = getCachedProfile();
  const [nombre, setNombre] = useState(profile?.nombre ?? "");
  const [apellido, setApellido] = useState(profile?.apellido ?? "");
  const [correo, setCorreo] = useState(profile?.correo ?? "");
  const [telefono, setTelefono] = useState(cleanMobile(profile?.telefono ?? ""));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function save() {
    if (!nombre.trim() || !apellido.trim() || !/^\S+@\S+\.\S+$/.test(correo.trim()) || !validMobile(telefono)) {
      setMessage(!validMobile(telefono) ? "Celular: nueve dígitos, empieza en 9." : "Revisa nombres, apellidos y correo.");
      return;
    }
    setBusy(true);
    const result = await updateOwnProfile({ nombre: nombre.trim(), apellido: apellido.trim(), correo: correo.trim(), telefono: telefono.trim() });
    setBusy(false);
    if (!result.ok) { setMessage(result.error.statusCode === 422 ? "Revisa los datos. El correo puede estar en uso." : result.error.message); return; }
    router.replace("/account");
  }
  return <ScreenLayout title="Editar perfil" onBack={() => router.back()}>
    {profile?.dni && <AppText>DNI · {profile.dni}</AppText>}
    <TextField label="Nombres" value={nombre} onChangeText={setNombre} />
    <TextField label="Apellidos" value={apellido} onChangeText={setApellido} />
    <TextField label="Correo electrónico" value={correo} onChangeText={setCorreo} autoCapitalize="none" keyboardType="email-address" />
    <TextField label="Número de celular" prefix="+51" value={telefono}
      onChangeText={(value) => setTelefono(cleanMobile(value))} keyboardType="number-pad" maxLength={9} />
    {!!message && <AppText accessibilityRole="alert">{message}</AppText>}
    <ActionButton title="Guardar cambios" loading={busy} onPress={() => void save()} />
    <ActionButton title="Cancelar" variant="text" onPress={() => router.back()} />
  </ScreenLayout>;
}
