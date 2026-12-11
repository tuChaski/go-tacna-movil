import { router, Stack } from "expo-router";
import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { restore, useSession } from "../features/auth/store/session";
import { ScreenStateView } from "../components/ScreenStateView";

/** El servidor confirma el rol al abrir o reanudar. El invitado conserva el mapa público. */
export function AppNavigator() {
  const { role, ready } = useSession();
  const previousRole = useRef(role);
  useEffect(() => {
    // La restauración publica el rol antes de terminar. No consumir ese cambio
    // hasta disponer del navegador: de lo contrario se pierde la redirección.
    if (!ready) return;
    // Al confirmar acceso o restaurarlo, llevar al usuario a la pantalla de su
    // rol. Las visitas posteriores a cuenta y favoritos conservan su destino.
    if (role && previousRole.current !== role)
      router.replace(role === "conductor" ? "/driver" : "/passenger");
    previousRole.current = role;
  }, [role, ready]);
  useEffect(() => {
    void restore();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void restore();
    });
    return () => subscription.remove();
  }, []);
  if (!ready) return <ScreenStateView status="loading" />;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!role}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={role !== "conductor"}>
        <Stack.Screen name="passenger" />
        <Stack.Screen name="trip-planner" />
      </Stack.Protected>
      <Stack.Protected guard={role === "pasajero"}>
        <Stack.Screen name="favorites" />
        <Stack.Screen name="my-trips" />
        <Stack.Screen name="trip-record" />
      </Stack.Protected>
      <Stack.Protected guard={role === "conductor"}>
        <Stack.Screen name="driver" options={{ gestureEnabled: false }} />
        <Stack.Screen name="driver-profile" />
        <Stack.Screen name="driver-whatsapp" />
      </Stack.Protected>
      <Stack.Protected guard={__DEV__}>
        <Stack.Screen name="ui-preview" />
      </Stack.Protected>
    </Stack>
  );
}
