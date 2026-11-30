import { router } from "expo-router";
import { AccountScreen } from "../features/auth/components/AccountScreen";

/** Entrada de cuenta con regreso al flujo público o al mapa autenticado. */
export default function AccountRoute() {
  return (
    <AccountScreen
      onBack={() => router.replace("/passenger")}
      onLogin={() => router.replace("/login")}
      onRegister={() => router.replace("/register")}
    />
  );
}
