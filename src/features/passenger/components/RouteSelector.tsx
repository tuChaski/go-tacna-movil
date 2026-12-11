import { useEffect, useMemo, useRef, useState } from "react";
import { FlatList, Pressable, TextInput, View } from "react-native";
import Search from "lucide-react-native/icons/search";
import Route from "lucide-react-native/icons/route";
import Check from "lucide-react-native/icons/check";
import X from "lucide-react-native/icons/x";
import Star from "lucide-react-native/icons/star";
import { routeHalo, routeIdentity } from "../routeIdentity";
import { AppIcon } from "../../../components/AppIcon";
import { AppText } from "../../../components/AppText";
import {
  colors,
  radius,
  spacing,
  touchTarget,
} from "../../../theme";
import type { PreviewRoute } from "../data/passengerPreview";

/** Trata acentos, espacios y guiones como variantes de la misma búsqueda. */
function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\s-]+/g, "");
}
export function routeLabel(name: string) {
  return name.replace(/^(?:línea|linea|ruta)\s+([\d][\w-]*|[a-z])$/i, "$1");
}
type Choice = Omit<PreviewRoute, "route"> & { route: Pick<PreviewRoute["route"], "id" | "nombre_ruta">; companyName?: string };
/** Filtra el catálogo en memoria conservando el orden original dentro de cada grupo. */
export function RouteSelector({
  routes,
  selectedId,
  selectedIds,
  favoriteIds = [],
  onSelect,
  panel = false,
  renderFavorite,
  searchText,
}: {
  routes: Choice[];
  selectedId?: number;
  selectedIds?: number[];
  favoriteIds?: number[];
  onSelect: (id: number) => void;
  compact?: boolean;
  panel?: boolean;
  renderFavorite?: (id: number) => React.ReactNode;
  searchText?: string;
}) {
  const [query, setQuery] = useState("");
  const list = useRef<FlatList<Choice>>(null);
  const selectionKey = (selectedIds ?? (selectedId === undefined ? [] : [selectedId])).join(",");
  useEffect(() => {
    list.current?.scrollToOffset({ offset: 0, animated: true });
  }, [selectionKey]);
  const results = useMemo(() => {
    const term = normalize(searchText ?? query);
    if (!term) {
      const selected = new Set(selectedIds ?? (selectedId === undefined ? [] : [selectedId]));
      const favorites = new Set(favoriteIds);
      const priority = (id: number) => selected.has(id) ? 0 : favorites.has(id) ? 1 : 2;
      return [...routes].sort((a, b) => priority(a.route.id) - priority(b.route.id));
    }
    const exact: Choice[] = [],
      partial: Choice[] = [];
    for (const item of routes) {
      const terms = [
        item.label,
        item.route.nombre_ruta,
        item.companyName ?? "",
      ].map(normalize);
      if (terms.includes(term)) exact.push(item);
      else if (terms.some((value) => value.includes(term))) partial.push(item);
    }
    const found = [...exact, ...partial];
    const selected = new Set(selectedIds ?? (selectedId === undefined ? [] : [selectedId]));
    const favorites = new Set(favoriteIds);
    const priority = (id: number) => selected.has(id) ? 0 : favorites.has(id) ? 1 : 2;
    return found.sort((a, b) => priority(a.route.id) - priority(b.route.id));
  }, [query, searchText, routes, selectedId, selectedIds, favoriteIds]);
  return (
    <View style={{ gap: panel ? 0 : 8, flex: panel ? 1 : undefined, minHeight: 0 }}>
      {!panel && <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.controlBorder,
          borderRadius: radius.lg,
          paddingLeft: 14,
        }}
      >
        <AppIcon icon={Search} size={18} color={colors.muted} />
        <TextInput
          placeholder="Buscar una línea"
          accessibilityLabel="Buscar ruta"
          value={query}
          onChangeText={setQuery}
          placeholderTextColor={colors.muted}
          style={{ flex: 1, minHeight: 48, color: colors.text, fontSize: 16 }}
        />
        {!!query && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Limpiar búsqueda"
            style={{
              ...touchTarget,
              alignItems: "center",
              justifyContent: "center",
            }}
            onPress={() => setQuery("")}
          >
            <AppIcon icon={X} />
          </Pressable>
        )}
      </View>}
      {results.length ? (
        <FlatList
          ref={list}
          horizontal={!panel}
          keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false}
          data={results}
          extraData={selectedIds ?? selectedId}
          keyExtractor={(item) => String(item.route.id)}
          contentContainerStyle={panel ? { paddingBottom: spacing.sm } : { gap: spacing.sm, paddingVertical: spacing.xs }}
          renderItem={({ item }) => {
            const selected = selectedIds ? selectedIds.includes(item.route.id) : selectedId === item.route.id;
            const identity = routeIdentity(item.label);
            const favorite = favoriteIds.includes(item.route.id);
            if (panel) return (
              <Pressable accessibilityRole="button"
                accessibilityLabel={`${selected ? "Quitar" : "Seleccionar"} ${item.route.nombre_ruta}${favorite ? ", favorita" : ""}`}
                accessibilityState={{ selected }} onPress={() => onSelect(item.route.id)}
                style={({ pressed }) => ({ ...touchTarget, minHeight: 54, paddingHorizontal: spacing.md,
                  flexDirection: "row", alignItems: "center", gap: spacing.compact,
                  borderBottomWidth: 1, borderLeftWidth: selected ? 4 : 0, borderColor: selected ? identity.primary : colors.border,
                  backgroundColor: selected ? colors.infoBg : colors.surface, opacity: pressed ? 0.7 : 1 })}>
                <View style={{ minWidth: 48, height: 38, borderRadius: radius.sm, backgroundColor: identity.primary,
                  alignItems: "center", justifyContent: "center" }}>
                  <AppText variant="heading" style={{ color: routeHalo(identity.primary) }}>{identity.code}</AppText>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText variant="label" numberOfLines={1}>{item.label}</AppText>
                  {!!item.description && <AppText variant="small" numberOfLines={1} style={{ color: colors.muted }}>{item.description}</AppText>}
                </View>
                {renderFavorite ? <View onStartShouldSetResponder={() => true} onResponderRelease={(event) => event.stopPropagation()}>{renderFavorite(item.route.id)}</View>
                  : <Star size={20} color={favorite ? "#B77900" : colors.muted} fill={favorite ? "#FACC15" : "none"} />}
                {selected && <AppIcon icon={Check} size={18} color={colors.primaryInk} />}
              </Pressable>
            );
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${selected ? "Quitar" : "Seleccionar"} ${item.route.nombre_ruta}`}
                accessibilityState={{ selected }}
                onPress={() => onSelect(item.route.id)}
                style={({ pressed }) => ({
                  ...touchTarget,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingHorizontal: 14,
                  paddingVertical: spacing.compact,
                  maxWidth: 280,
                  borderRadius: radius.full,
                  flexDirection: "row",
                  gap: 7,
                  backgroundColor: selected ? colors.infoBg : colors.surface,
                  borderWidth: selected ? 2 : 1,
                  borderColor: selected ? colors.navy : colors.border,
                  opacity: pressed ? 0.72 : 1,
                })}
              >
                <View style={{ width: 13, height: 25, borderRadius: 4, overflow: "hidden", backgroundColor: identity.primary }}>
                  {identity.secondary && <View style={{ height: 5, backgroundColor: identity.secondary }} />}
                  {identity.additional && <View style={{ height: 4, backgroundColor: identity.additional }} />}
                </View>
                <AppIcon icon={selected ? Check : Route} size={17} color={colors.navy} />
                <AppText
                  variant="label"
                  style={{
                    color: colors.navy,
                    flexShrink: 1,
                  }}
                >
                  {item.label}
                </AppText>
              </Pressable>
            );
          }}
        />
      ) : (
        !!(searchText ?? query) && (
          <AppText variant="small">
            Ninguna línea coincide con tu búsqueda.
          </AppText>
        )
      )}
    </View>
  );
}
