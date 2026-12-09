import { router } from "expo-router";
import { useState } from "react";
import { ScreenLayout } from "../components/ScreenLayout";
import { TextField } from "../components/TextField";
import { ActionButton } from "../components/ActionButton";
import { AppText } from "../components/AppText";
import { changeOwnPassword } from "../features/auth/store/session";

export default function ChangePassword() {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function save() {
    if (!actual || nueva.length < 8 || nueva !== confirmacion) {
      setMessage("Comprueba tu contraseña actual y que las nuevas coincidan (mínimo 8 caracteres).");
      return;
    }
    setBusy(true);
    const result = await changeOwnPassword({ password_actual: actual, password: nueva, password_confirmation: confirmacion });
    setBusy(false);
    if (!result.ok) { setMessage(result.error.statusCode === 422 ? "La contraseña actual es incorrecta o la nueva no es válida." : result.error.message); return; }
    router.replace("/login");
  }
  return <ScreenLayout title="Cambiar contraseña" onBack={() => router.back()}>
    <TextField label="Contraseña actual" secure value={actual} onChangeText={setActual} />
    <TextField label="Nueva contraseña" secure value={nueva} onChangeText={setNueva} />
    <TextField label="Confirmar contraseña" secure value={confirmacion} onChangeText={setConfirmacion} />
    {!!message && <AppText accessibilityRole="alert">{message}</AppText>}
    <ActionButton title="Cambiar contraseña" loading={busy} onPress={() => void save()} />
    <ActionButton title="Cancelar" variant="text" onPress={() => router.back()} />
  </ScreenLayout>;
}
