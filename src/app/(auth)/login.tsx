import { router } from "expo-router";
import { useState } from "react";
import { AuthLayout } from "@/components/AuthLayout";
import { ActionButton } from "@/components/ActionButton";
import { TextField } from "@/components/TextField";
import { AlertBox } from "@/components/AlertBox";
import { enter, useSession } from "@/features/auth/store/session";

/** La pila abre la vista del rol cuando Core confirma las credenciales. */
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, submit] = useState(false);
  const { busy, notice } = useSession();
  return (
    <AuthLayout
      title="Iniciar sesión"
      description="Accede con tu cuenta de pasajero o conductor."
    >
      <TextField
        label="Correo electrónico"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        error={
          submitted && !email.trim()
            ? "Ingresa tu correo electrónico."
            : undefined
        }
      />
      <TextField
        label="Contraseña"
        value={password}
        onChangeText={setPassword}
        secure
        error={submitted && !password ? "Ingresa tu contraseña." : undefined}
      />
      {notice && (
        <AlertBox variant="info" title="Acceso a la cuenta" message={notice} />
      )}
      <ActionButton
        title="Ingresar"
        loading={busy}
        onPress={() => {
          submit(true);
          if (email.trim() && password)
            void enter("login", { correo: email.trim(), password });
        }}
      />
      <ActionButton
        title="Crear cuenta de pasajero"
        variant="text"
        onPress={() => router.push("/register")}
      />
    </AuthLayout>
  );
}
