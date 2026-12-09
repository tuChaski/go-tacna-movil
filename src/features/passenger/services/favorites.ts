import { create } from "zustand";
import { roleRequest, useSession } from "../../auth/store/session";
import {
  isPaginatedResponse,
  type PaginatedResponse,
} from "../../../types/api";
import { isRecord } from "../../../utils/validation";

export type FavoriteKind = "ruta_id" | "micro_id";
export interface Favorite {
  id: number;
  usuario_id: number;
  ruta_id: number | null;
  micro_id: number | null;
  ruta?: { nombre_ruta: string };
}
const positive = (v: unknown) =>
  typeof v === "number" && Number.isSafeInteger(v) && v > 0;

/** Comprueba el destino exclusivo antes de habilitar una baja por ID de favorito. */
function isFavorite(v: unknown): v is Favorite {
  return (
    isRecord(v) &&
    positive(v.id) &&
    positive(v.usuario_id) &&
    ((positive(v.ruta_id) && v.micro_id === null) ||
      (positive(v.micro_id) && v.ruta_id === null)) &&
    (v.ruta === undefined ||
      (isRecord(v.ruta) && typeof v.ruta.nombre_ruta === "string"))
  );
}

interface FavoritesState {
  phase: "idle" | "loading" | "ready" | "saving" | "error" | "denied";
  items: Favorite[];
  message: string;
}
const initial: FavoritesState = { phase: "idle", items: [], message: "" };
export const useFavorites = create<FavoritesState>(() => initial);
let generation = 0;
let lastLoaded = 0;
useSession.subscribe((next, prev) => {
  if (next.role !== prev.role || next.generation !== prev.generation) {
    generation++;
    lastLoaded = 0;
    useFavorites.setState(initial);
  }
});

function report(
  error: { statusCode?: number; message: string },
  uncertain = false,
) {
  useFavorites.setState({
    phase: error.statusCode === 403 ? "denied" : "error",
    message:
      error.statusCode === 403
        ? "Tu cuenta no tiene acceso a favoritos."
        : uncertain
          ? "No pudimos confirmar el cambio. Actualiza tus favoritos para comprobarlo."
          : error.message,
  });
}

/** Recupera todas las páginas dentro de la misma sesión y publica la lista completa de una vez. */
export async function loadFavorites() {
  const { phase } = useFavorites.getState();
  if (
    phase === "loading" || (phase === "ready" && Date.now() - lastLoaded < 60_000) ||
    phase === "saving" ||
    useSession.getState().role !== "pasajero"
  )
    return;
  const version = generation;
  useFavorites.setState({ phase: "loading", message: "" });
  const items = new Map<number, Favorite>();
  for (let page = 1; ; page++) {
    const result = await roleRequest(
      "pasajero",
      { path: "mis-favoritos?page=" + page },
      (v): v is PaginatedResponse<Favorite> =>
        isPaginatedResponse(v, isFavorite) &&
        v.success &&
        v.meta.current_page === page &&
        Number.isSafeInteger(v.meta.last_page) &&
        (v.meta.last_page ?? 0) >= page,
    );
    if (version !== generation) return;
    if (!result.ok) return report(result.error);
    const response = result.data.data;
    for (const item of response.data) items.set(item.id, item);
    if (page === response.meta.last_page) break;
  }
  lastLoaded = Date.now();
  useFavorites.setState({ items: Array.from(items.values()), phase: "ready", message: "" });
}

/** Serializa las escrituras. Si se pierde la respuesta, solo una lectura permite volver a editar. */
export async function changeFavorite(kind: FavoriteKind, id: number) {
  const { phase, items } = useFavorites.getState();
  if (phase !== "ready" || useSession.getState().role !== "pasajero") return;
  const version = generation;
  const existing = items.find((item) => item[kind] === id);
  useFavorites.setState({ phase: "saving" });
  if (existing) {
    const result = await roleRequest(
      "pasajero",
      { path: "mis-favoritos/" + existing.id, method: "DELETE" },
      (v): v is { success: true } =>
        isRecord(v) && v.success === true && v.data == null,
    );
    if (version !== generation) return;
    if (!result.ok) return report(result.error, true);
    useFavorites.setState({
      phase: "ready",
      items: items.filter((item) => item.id !== existing.id),
    });
  } else {
    const result = await roleRequest(
      "pasajero",
      { path: "mis-favoritos", method: "POST", body: { [kind]: id } },
      (v): v is { data: Favorite } =>
        isRecord(v) &&
        v.success === true &&
        isFavorite(v.data) &&
        v.data[kind] === id,
    );
    if (version !== generation) return;
    if (!result.ok) return report(result.error, true);
    useFavorites.setState({
      phase: "ready",
      items: [result.data.data.data, ...items],
    });
  }
}
