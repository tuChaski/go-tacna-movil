import { router, useIsFocused } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import { ScreenLayout } from "../components/ScreenLayout";
import { AppText } from "../components/AppText";
import { ActionButton } from "../components/ActionButton";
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
    <ScreenLayout onBack={() => router.replace("/account")}>
      <AppText variant="title">Mis favoritos</AppText>
      {phase === "loading" || phase === "idle" ? (
        <AppText>Cargando favoritos…</AppText>
      ) : phase === "error" || phase === "denied" ? (
        <>
          <AppText>{message}</AppText>
          <ActionButton title="Volver a consultar" onPress={loadFavorites} />
        </>
      ) : items.length === 0 ? (
        <AppText>
          Aún no tienes favoritos. Guarda una ruta o un micro desde el mapa.
        </AppText>
      ) : (
        items.map((item) => (
          <View key={item.id} style={{ gap: 8 }}>
            <AppText variant="heading">
              {item.ruta_id
                ? (item.ruta?.nombre_ruta ?? "Ruta " + item.ruta_id)
                : "Micro " + item.micro_id}
            </AppText>
            <FavoriteControl
              kind={item.ruta_id ? "ruta_id" : "micro_id"}
              id={(item.ruta_id ?? item.micro_id)!}
            />
          </View>
        ))
      )}
    </ScreenLayout>
  );
}
