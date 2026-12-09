import { router } from "expo-router";
import { AccountScreen } from "../features/auth/components/AccountScreen";
import { endSession } from "../features/auth/store/session";

/** Entrada de cuenta con regreso al flujo público o al mapa autenticado. */
export default function AccountRoute() {
  return (
    <AccountScreen
      onEdit={() => router.push("/edit-profile")}
      onPassword={() => router.push("/change-password")}
      onFavorites={() => router.push("/favorites")}
      onTrips={() => router.push("/my-trips")}
      onBack={() => router.replace("/passenger")}
      onLogin={() => router.replace("/login")}
      onRegister={() => router.replace("/register")}
      onLogout={() => { void endSession(); router.replace("/"); }}
    />
  );
}
