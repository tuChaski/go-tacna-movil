import { router, useIsFocused } from "expo-router";
import { AppState } from "react-native";
import { useEffect, useRef, useState } from "react";
import { PassengerLiveScreen } from "../features/passenger/screens/PassengerLiveScreen";
import { useSession } from "../features/auth/store/session";
import { AccountActions } from "../features/auth/components/AccountActions";
import { appRoutes } from "../navigation/routes";

/** Desmonta la sesión al salir o pasar a segundo plano. Así ninguna consulta de
 * ubicación, confirmación ETA o lista de otra sesión se presenta al volver. */
export default function PassengerRoute() {
  const role = useSession((state) => state.role);
  const previousRole = useRef(role);
  useEffect(() => {
    if (previousRole.current === "pasajero" && role === null)
      router.replace("/");
    previousRole.current = role;
  }, [role]);
  const focused = useIsFocused();
  const [active, setActive] = useState(AppState.currentState);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", setActive);
    return () => subscription.remove();
  }, []);
  return (
    <PassengerLiveScreen
      active={focused && active !== "background" && active !== "inactive"}
      account={role ? <AccountActions /> : undefined}
      onBack={role ? undefined : () => router.replace(appRoutes.welcome)}
    />
  );
}
