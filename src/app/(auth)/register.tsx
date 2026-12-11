import { router } from "expo-router";
import { AuthLayout } from "@/components/AuthLayout";
import { ActionButton } from "@/components/ActionButton";
import { useState } from "react";
import { Checkbox } from "@/components/Checkbox";
import { TextField } from "@/components/TextField";
import { AppText } from "@/components/AppText";
import { colors } from "@/theme";
import { cleanDni, cleanMobile, validDni, validMobile } from "@/features/auth/services/peruvianContact";
import { enter, useSession } from "@/features/auth/store/session";
type Errors = {
  surname?: string;
  dni?: string;
  phone?: string;
  name?: string;
  email?: string;
  pass?: string;
  confirm?: string;
  terms?: string;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const [name, setName] = useState("");
  const { busy, notice } = useSession();
  const [surname, setSurname] = useState("");
  const [dni, setDni] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  const onSubmit = () => {
    const e: Errors = {};
    if (!surname.trim()) e.surname = "Ingresa tu apellido.";
    if (!validDni(dni)) e.dni = "DNI: ocho dígitos numéricos.";
    if (!validMobile(phone)) e.phone = "Celular: nueve dígitos, empieza en 9.";
    if (!name.trim()) e.name = "Ingresa tu nombre.";
    if (!EMAIL_REGEX.test(email.trim()))
      e.email = "Ingresa un correo válido, por ejemplo nombre@correo.com.";
    if (pass.length < 8) e.pass = "Usa al menos 8 caracteres.";
    if (confirm !== pass || !confirm)
      e.confirm = "Las contraseñas no coinciden.";
    if (!terms) e.terms = "Debes aceptar los términos y condiciones.";

    setErrors(e);
    if (Object.keys(e).length > 0) return;

    void enter("register", {
      nombre: name.trim(),
      apellido: surname.trim(),
      dni: dni.trim(),
      telefono: phone.trim(),
      correo: email.trim(),
      password: pass,
    });
  };

  return (
    <AuthLayout
      title="Crear cuenta"
      description="Regístrate para acceder como pasajero."
    >
      <TextField
        label="Nombre"
        maxLength={120}
        placeholder="Tu nombre"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        error={errors.name}
      />

      <TextField
        label="Apellido"
        maxLength={120}
        value={surname}
        onChangeText={setSurname}
        error={errors.surname}
      />
      <TextField
        label="DNI"
        maxLength={8}
        keyboardType="number-pad"
        value={dni}
        onChangeText={(value) => setDni(cleanDni(value))}
        error={errors.dni}
      />
      <TextField
        label="Número de celular"
        prefix="+51"
        keyboardType="number-pad"
        maxLength={9}
        value={phone}
        onChangeText={(value) => setPhone(cleanMobile(value))}
        error={errors.phone}
      />
      <TextField
        maxLength={150}
        label="Correo electrónico"
        placeholder="nombre@correo.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        error={errors.email}
      />

      <TextField
        label="Contraseña"
        placeholder="Mínimo 8 caracteres"
        secure
        value={pass}
        onChangeText={setPass}
        error={errors.pass}
      />

      <TextField
        label="Confirmar contraseña"
        placeholder="Repite tu contraseña"
        secure
        value={confirm}
        onChangeText={setConfirm}
        error={errors.confirm}
      />

      <Checkbox
        checked={terms}
        onChange={setTerms}
        label="Acepto términos y condiciones"
      />

      {errors.terms && (
        <AppText variant="small" style={{ color: colors.errorInk }}>
          {errors.terms}
        </AppText>
      )}
      {notice && <AppText accessibilityRole="alert">{notice}</AppText>}
      <ActionButton loading={busy} title="Crear cuenta" onPress={onSubmit} />
      <ActionButton
        title="Ya tengo cuenta · Iniciar sesión"
        variant="text"
        onPress={() => router.replace("/login")}
      />
    </AuthLayout>
  );
}
