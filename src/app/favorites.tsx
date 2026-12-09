import { router, useIsFocused } from "expo-router";
import { useEffect } from "react";
import { SectionCard } from "../components/SectionCard";
import { ScreenStateView } from "../components/ScreenStateView";
import Route from "lucide-react-native/icons/route";
import BusFront from "lucide-react-native/icons/bus-front";
import Bookmark from "lucide-react-native/icons/bookmark";
import { routeIdentity } from "../features/passenger/routeIdentity";
import { ScreenLayout } from "../components/ScreenLayout";
import { ActionButton } from "../components/ActionButton";
import { AppText } from "../components/AppText";
import { FavoriteControl } from "../features/passenger/components/FavoriteControl";
import {
  loadFavorites,
  useFavorites,
} from "../features/passenger/services/favorites";

/** Consulta el inventario personal al abrir la pantalla, incluso si el micro dejó de transmitir. */
export default function FavoritesRoute() {
  const focused = useIsFocused();
  const { phase, items, message } = useFavorites();
  useEffect(() => {
    if (focused) void loadFavorites();
  }, [focused]);
  return (
    <ScreenLayout
      title="Mis favoritos"
      onBack={() => router.replace("/account")}
    >
      {!!message && items.length > 0 && <AppText accessibilityRole="alert">{message}</AppText>}
      {(phase === "loading" || phase === "idle") && !items.length ? (
        <ScreenStateView
          status="loading"
          message="Consultando tus favoritos…"
        />
      ) : (phase === "error" || phase === "denied") && !items.length ? (
        <ScreenStateView
          status="error"
          title={phase === "denied" ? "Acceso restringido" : "No se pudieron cargar tus favoritos"}
          message={message}
          onAction={loadFavorites}
        />
      ) : items.length === 0 ? (
        <ScreenStateView
          status="empty"
          title="Aún no tienes favoritos"
          icon={Bookmark}
          message="Guarda una ruta o un micro desde el mapa."
        />
      ) : (
        items.map((item) => (
          <SectionCard
            key={item.id}
            icon={item.ruta_id ? Route : BusFront}
            accent={item.ruta?.nombre_ruta ? routeIdentity(item.ruta.nombre_ruta).primary : undefined}
            title={
              item.ruta_id
                ? (item.ruta?.nombre_ruta ?? "Ruta " + item.ruta_id)
                : "Micro " + item.micro_id
            }
            subtitle={item.ruta_id ? "Línea guardada" : undefined}
          >
            <FavoriteControl
              kind={item.ruta_id ? "ruta_id" : "micro_id"}
              id={(item.ruta_id ?? item.micro_id)!}
            />
            {item.ruta_id && <ActionButton title="Ver trazado" variant="outline"
              onPress={() => router.push({ pathname: "/passenger", params: { ruta: String(item.ruta_id) } })} />}
          </SectionCard>
        ))
      )}
    </ScreenLayout>
  );
}
