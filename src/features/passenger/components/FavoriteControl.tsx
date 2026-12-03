import { useEffect } from "react";
import BookmarkPlus from "lucide-react-native/icons/bookmark-plus";
import BookmarkMinus from "lucide-react-native/icons/bookmark-minus";
import { ActionButton } from "../../../components/ActionButton";
import { AppText } from "../../../components/AppText";
import {
  changeFavorite,
  loadFavorites,
  useFavorites,
  type FavoriteKind,
} from "../services/favorites";

/** Comparte el estado confirmado entre el mapa, la ficha y la cuenta del pasajero. */
export function FavoriteControl({
  kind,
  id,
}: {
  kind: FavoriteKind;
  id: number;
}) {
  const { phase, items, message } = useFavorites();
  useEffect(() => {
    if (phase === "idle") void loadFavorites();
  }, [phase]);
  if (phase === "error" || phase === "denied")
    return (
      <>
        <AppText>{message}</AppText>
        <ActionButton
          title="Actualizar favoritos"
          variant="outline"
          onPress={loadFavorites}
        />
      </>
    );
  const saved = items.some((item) => item[kind] === id);
  const label = kind === "ruta_id" ? "ruta" : "micro";
  return (
    <ActionButton
      variant="outline"
      disabled={phase !== "ready"}
      icon={phase === "ready" ? (saved ? BookmarkMinus : BookmarkPlus) : undefined}
      title={
        phase === "loading" || phase === "idle"
          ? "Consultando favoritos…"
          : saved
            ? "Quitar " + label + " de favoritos"
            : "Guardar " + label + " en favoritos"
      }
      onPress={() => void changeFavorite(kind, id)}
    />
  );
}
