import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import { AppState } from "react-native";
import { useEffect, useRef, useState } from "react";
import { PassengerLiveScreen } from "../features/passenger/screens/PassengerLiveScreen";
import { useSession } from "../features/auth/store/session";
import { ActionButton } from "../components/ActionButton";
import { AccountActions } from "../features/auth/components/AccountActions";
import { FavoriteControl } from "../features/passenger/components/FavoriteControl";
import { IconButton } from "../components/IconButton";
import BookmarkPlus from "lucide-react-native/icons/bookmark-plus";
import { appRoutes } from "../navigation/routes";
import { TrackingAccessNotice } from "../features/passenger/components/TrackingAccessNotice";

/** Desmonta la sesión al salir o pasar a segundo plano. Así ninguna consulta de
 * ubicación, confirmación ETA o lista de otra sesión se presenta al volver. */
export default function PassengerRoute() {
  const { ruta } = useLocalSearchParams<{ ruta?: string }>();
  const initialRouteId = Number(ruta);
  const role = useSession((state) => state.role);
  const generation = useSession((state) => state.generation);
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
    <TrackingAccessNotice guest={!role}>{(premium) => <PassengerLiveScreen
      key={`${role ?? "guest"}/${generation}`}
      premium={premium}
      initialRouteId={Number.isSafeInteger(initialRouteId) && initialRouteId > 0 ? initialRouteId : undefined}
      favoriteAction={(kind, id) =>
        role === "pasajero" ? (
          <FavoriteControl kind={kind} id={id} compact={kind === "ruta_id"} />
        ) : (
          kind === "ruta_id" ? <IconButton label="Guardar ruta en favoritos. Iniciar sesión" icon={BookmarkPlus} onPress={() => router.push("/login")} /> :
          <ActionButton title="Inicia sesión para guardar favoritos" variant="text" onPress={() => router.push("/login")} />
        )
      }
      active={focused && active !== "background" && active !== "inactive"}
      account={<AccountActions compact />}
      onBack={role ? undefined : () => router.replace(appRoutes.welcome)}
    />}</TrackingAccessNotice>
  );
}
