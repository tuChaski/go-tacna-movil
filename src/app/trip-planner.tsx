import * as Location from "expo-location";
import { useIsFocused } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Keyboard, Pressable, ScrollView, TextInput, View, useWindowDimensions } from "react-native";
import { AppText } from "../components/AppText";
import { AppIcon } from "../components/AppIcon";
import { ActionButton } from "../components/ActionButton";
import { IconButton } from "../components/IconButton";
import LocateFixed from "lucide-react-native/icons/locate-fixed";
import ArrowDownUp from "lucide-react-native/icons/arrow-down-up";
import MapPin from "lucide-react-native/icons/map-pin";
import { colors, radius, spacing } from "../theme";
import type { Coordinates } from "../types/geo";
import { TripPlannerMap } from "../features/passenger/components/TripPlannerMap";
import { PassengerChrome } from "../features/passenger/components/PassengerChrome";
import { AccountActions } from "../features/auth/components/AccountActions";
import { routeLabel, searchTrip, type TripAlternative, type TripSearchResult } from "../features/passenger/services/tripPlanner";
import { searchPlaces, type PlaceSuggestion } from "../features/passenger/services/placeSearch";
import { usePassengerLocation } from "../features/passenger/hooks/usePassengerLocation";
import { createPassengerFleet, type PassengerUnit } from "../store/passengerFleet";

type Field = "origin" | "destination";
/** Sin dirección postal se conserva el punto y se muestra una referencia corta que cabe en el campo. */
const approximateLabel = (point: Coordinates) => `Punto en el mapa · ${point.lat.toFixed(3)}, ${point.lng.toFixed(3)}`;
const meters = (value: number) => value >= 1000 ? `${(value / 1000).toFixed(1)} km` : `${value} m`;

export default function TripPlannerScreen() {
  const [userReference, setUserReference] = useState<Coordinates>();
  const [origin, setOrigin] = useState<Coordinates>();
  const [destination, setDestination] = useState<Coordinates>();
  const [originText, setOriginText] = useState("");
  const [destinationText, setDestinationText] = useState("");
  const [picking, setPicking] = useState<Field>();
  const [result, setResult] = useState<TripSearchResult>();
  const [selectedId, setSelectedId] = useState<number>();
  const [message, setMessage] = useState("");
  const [dirty, setDirty] = useState(true);
  const [busy, setBusy] = useState(false);
  const [activeInput, setActiveInput] = useState<Field>();
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [suggestionsBusy, setSuggestionsBusy] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState(false);
  const [fleet, setFleet] = useState<{ routeId: number; units: PassengerUnit[] }>();
  const [collapsed, setCollapsed] = useState(false);
  const [resultsOpen, setResultsOpen] = useState(true);
  const placeLookup = useRef(0);
  const tripLookup = useRef(0);
  const focused = useIsFocused();
  const pendingOrigin = useRef(false);
  const handleLocation = useCallback((point: Coordinates) => {
    setUserReference((previous) => previous && previous.lat.toFixed(2) === point.lat.toFixed(2) &&
      previous.lng.toFixed(2) === point.lng.toFixed(2) ? previous : point);
    if (!pendingOrigin.current) return;
    pendingOrigin.current = false;
    setOrigin(point);
    setOriginText("Mi ubicación actual");
    setPicking(undefined);
    setActiveInput(undefined);
    setSuggestions([]);
    setMessage("");
  }, []);
  const location = usePassengerLocation(focused, handleLocation);
  const { fontScale, height: windowHeight } = useWindowDimensions();
  // El listado crece con el tamaño de texto del sistema, sin pasar del 30 % de la pantalla.
  const listMaxHeight = Math.min(160 * Math.max(1, fontScale), windowHeight * 0.3);
  const chosen = result?.alternativas.find((item) => item.ruta_id === selectedId) ?? result?.alternativas[0];
  const chosenRouteId = chosen?.ruta_id;
  const activeQuery = activeInput === "origin" ? originText : destinationText;
  useEffect(() => {
    if (!activeInput || activeQuery.trim().length < 3) return;


    const controller = new AbortController();
    const timer = setTimeout(() => {
      void searchPlaces(activeQuery, userReference, controller.signal)
        .then((items) => { if (!controller.signal.aborted) setSuggestions(items); })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          if (__DEV__) console.warn("[placeSearch]", error instanceof Error ? `${error.name}: ${error.message}` : error);
          setSuggestions([]); setSuggestionsError(true);
        })
        .finally(() => { if (!controller.signal.aborted) setSuggestionsBusy(false); });
    }, 275);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [activeInput, activeQuery, userReference]);
  useEffect(() => {
    if (!focused || !chosenRouteId) return;
    const session = createPassengerFleet(chosenRouteId);
    const unsubscribe = session.store.subscribe((state) => setFleet({ routeId: chosenRouteId, units: Object.values(state.units) }));
    const stop = session.start();
    return () => { stop(); unsubscribe(); };
  }, [focused, chosenRouteId]);

  function clearResult() { placeLookup.current++; tripLookup.current++; setBusy(false); setDirty(true); setCollapsed(false); }

  function pick(point: Coordinates) {
    const field = picking;
    if (!field) return;
    clearResult();
    setPicking(undefined);
    pendingOrigin.current = false;
    const ticket = placeLookup.current;
    Keyboard.dismiss();
    setSuggestionsBusy(false);
    setActiveInput(undefined);
    setSuggestions([]);
    if (field === "origin") { setOrigin(point); setOriginText(approximateLabel(point)); }
    else { setDestination(point); setDestinationText(approximateLabel(point)); }
    setMessage("");
    void (async () => {
      try {
        const permission = await Location.getForegroundPermissionsAsync();
        if (!permission.granted) return;
        const [place] = await Location.reverseGeocodeAsync({ latitude: point.lat, longitude: point.lng });
        const label = place?.formattedAddress || [place?.street, place?.streetNumber, place?.district].filter(Boolean).join(" ") || place?.name;
        if (label && ticket === placeLookup.current) {
          if (field === "origin") setOriginText(label);
          else setDestinationText(label);
        }
      } catch { /* La ubicación marcada sigue siendo válida sin dirección postal. */ }
    })();
  }

  function locate() {
    clearResult();
    pendingOrigin.current = true;
    if (location.reference) handleLocation(location.reference);
    else void location.locate();
  }

  function chooseSuggestion(field: Field, place: PlaceSuggestion) {
    clearResult();
    pendingOrigin.current = false;
    setPicking(undefined);
    if (field === "origin") { setOrigin(place.point); setOriginText(place.title); }
    else { setDestination(place.point); setDestinationText(place.title); }
    setSuggestionsBusy(false);
    setActiveInput(undefined);
    setSuggestions([]);
    Keyboard.dismiss();
    setMessage("");
  }

  async function search() {
    if (!origin || !destination) { setMessage("Marca desde dónde sales y a dónde quieres llegar."); return; }
    const ticket = ++tripLookup.current;
    setSuggestionsBusy(false);
    setActiveInput(undefined);
    setBusy(true);
    Keyboard.dismiss();
    setMessage("");
    const response = await searchTrip(origin, destination);
    if (ticket !== tripLookup.current) return;
    if (response.ok) { setDirty(false); setCollapsed(response.data.alternativas.length > 0); // El contrato entrega las opciones ordenadas por el score del motor.
      setResult({ ...response.data, alternativas: response.data.alternativas.slice(0, 2) }); setSelectedId(response.data.alternativas[0]?.ruta_id); setResultsOpen(true); setMessage(response.data.mensaje ?? ""); }
    else setMessage(response.error.message);
    setBusy(false);
  }

  function swap() {
    clearResult();
    setPicking(undefined);
    setOrigin(destination); setDestination(origin);
    setOriginText(destinationText); setDestinationText(originText);
    setSuggestionsBusy(false);
    setActiveInput(undefined); setSuggestions([]);
  }

  function chooseOnMap(field: Field) {
    setPicking(field);
    setSuggestionsBusy(false);
    setActiveInput(undefined);
    setSuggestions([]);
    Keyboard.dismiss();
    setMessage(field === "origin" ? "Toca el mapa para marcar desde dónde sales." : "Toca el mapa para marcar a dónde vas.");
  }

  return <PassengerChrome active="plan" account={<AccountActions compact />}>
    <View style={{ flex: 1, minHeight: 0 }}>
      <TripPlannerMap fill userLocation={location.reference} userAccuracy={location.accuracy} origin={origin} destination={destination} alternative={chosen} picking={picking} onPick={pick}
        units={fleet && fleet.routeId === chosenRouteId ? fleet.units : []} />
      <View style={{ position: "absolute", top: spacing.compact, left: spacing.md, right: spacing.md,
        backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.md,
        borderWidth: 1, borderColor: colors.border, gap: spacing.sm }}>
        {collapsed ? <Pressable accessibilityRole="button" accessibilityLabel="Modificar origen y destino" onPress={() => setCollapsed(false)}>
          <AppText variant="label" numberOfLines={1}>{originText}</AppText>
          <AppText variant="small" numberOfLines={1}>{destinationText} · Modificar</AppText>
        </Pressable> : <>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary }} />
          <View style={{ flex: 1 }}>
            <AppText variant="small">Desde</AppText>
            <TextInput value={originText} onFocus={() => { setActiveInput("origin"); setSuggestions([]); setSuggestionsError(false); setPicking(undefined); setSuggestionsBusy(originText.trim().length >= 3); }}
              onChangeText={(text) => { clearResult(); setOriginText(text); setOrigin(undefined); setActiveInput("origin"); setSuggestions([]); setSuggestionsBusy(text.trim().length >= 3); setSuggestionsError(false); }}
              placeholder="Mi ubicación o un lugar" accessibilityLabel="Desde" returnKeyType="done" autoCorrect={false} spellCheck={false}
              selection={activeInput === "origin" ? undefined : { start: 0, end: 0 }}
              placeholderTextColor={colors.muted} style={{ minHeight: 40, color: colors.text, fontSize: 16, fontWeight: "600" }} />
          </View>
          <IconButton label="Usar mi ubicación" icon={LocateFixed} disabled={busy || location.busy} onPress={locate} />
        </View>
        <View style={{ height: 1, backgroundColor: colors.border, marginLeft: 20 }} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <AppIcon icon={MapPin} color={colors.error} size={17} />
          <View style={{ flex: 1 }}>
            <AppText variant="small">Hasta</AppText>
            <TextInput value={destinationText} onFocus={() => { setActiveInput("destination"); setSuggestions([]); setSuggestionsError(false); setPicking(undefined); setSuggestionsBusy(destinationText.trim().length >= 3); }}
              onChangeText={(text) => { clearResult(); setDestinationText(text); setDestination(undefined); setActiveInput("destination"); setSuggestions([]); setSuggestionsBusy(text.trim().length >= 3); setSuggestionsError(false); }}
              placeholder="¿A dónde vas?" accessibilityLabel="Hasta" returnKeyType="done" autoCorrect={false} spellCheck={false}
              selection={activeInput === "destination" ? undefined : { start: 0, end: 0 }}
              placeholderTextColor={colors.muted} style={{ minHeight: 40, color: colors.text, fontSize: 16, fontWeight: "600" }} />
          </View>
          <IconButton label="Intercambiar origen y destino" icon={ArrowDownUp} onPress={swap} />
        </View>
        {activeInput && activeQuery.trim().length >= 3 && <View style={{ borderTopWidth: 1, borderColor: colors.border, paddingTop: spacing.xs }}>
          <AppText variant="small" style={{ color: colors.muted }}>
            {suggestionsBusy ? "Buscando lugares…" : suggestionsError ? "No se pudo consultar lugares. También puedes marcar en el mapa." :
              suggestions.length ? "Elige un lugar" : "No hay coincidencias en Tacna. Prueba otro nombre o marca en el mapa."}
          </AppText>
          {suggestions.length > 0 && <ScrollView keyboardShouldPersistTaps="always" style={{ maxHeight: 220 }}>
            {suggestions.map((place) => <Pressable key={place.id} accessibilityRole="button"
              accessibilityLabel={`Elegir ${place.title}`} onPress={() => chooseSuggestion(activeInput, place)}
              style={{ minHeight: 52, paddingVertical: spacing.xs, flexDirection: "row", alignItems: "center", gap: spacing.sm,
                borderBottomWidth: 1, borderColor: colors.border }}>
              <AppIcon icon={MapPin} size={19} color={colors.primaryInk} />
              <View style={{ flex: 1 }}>
                <AppText variant="label" numberOfLines={1}>{place.title}</AppText>
                <AppText variant="small" numberOfLines={1}>{place.detail}</AppText>
              </View>
              {userReference && place.distanceMeters !== undefined && <AppText variant="small">{meters(Math.round(place.distanceMeters))}</AppText>}
            </Pressable>)}
          </ScrollView>}
          {suggestions.length > 0 && <AppText variant="small" style={{ color: colors.muted }}>© OpenStreetMap contributors</AppText>}
        </View>}
        {activeInput && <Pressable accessibilityRole="button" accessibilityLabel="Elegir en el mapa" onPress={() => chooseOnMap(activeInput)} style={{ minHeight: 48, justifyContent: "center" }}>
          <AppText style={{ color: colors.primaryInk }}>Elegir en el mapa</AppText>
        </Pressable>}
        {result && !dirty && <Pressable accessibilityRole="button" accessibilityLabel="Volver a las opciones" onPress={() => { Keyboard.dismiss(); setActiveInput(undefined); setCollapsed(true); }}
          style={{ minHeight: 48, justifyContent: "center" }}>
          <AppText style={{ color: colors.primaryInk }}>Volver a las opciones</AppText>
        </Pressable>}
        </>}

      </View>
      <View style={{ position: "absolute", bottom: spacing.md, left: spacing.md, right: spacing.md, gap: spacing.sm }}>
        {!!(message || location.notice) && <View style={{ backgroundColor: colors.surface, padding: spacing.sm, borderRadius: radius.md }}>
          <AppText variant="small" accessibilityRole="alert">{message || location.notice}</AppText>
        </View>}
        {result && result.alternativas.length > 0 && resultsOpen && !dirty && collapsed && <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg,
          padding: spacing.compact, gap: spacing.sm, borderWidth: 1, borderColor: colors.border }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flex: 1 }}>
              <AppText variant="label">Opciones para tu viaje</AppText>
              <AppText variant="small" style={{ color: colors.muted }}>{chosen?.precision.caminata === "ruta_peatonal" ? "Caminata por calles · puntos sugeridos" : "Caminata aproximada · puntos sugeridos"}</AppText>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Ocultar opciones" onPress={() => setResultsOpen(false)}>
              <AppText variant="small" style={{ color: colors.primaryInk }}>Ocultar</AppText>
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: listMaxHeight }} contentContainerStyle={{ gap: spacing.sm }}>
            {result.alternativas.map((item) => <AlternativeCard key={item.ruta_id} item={item}
              selected={chosen?.ruta_id === item.ruta_id} onPress={() => setSelectedId(item.ruta_id)} />)}
          </ScrollView>
          {chosen?.precision.caminata === "ruta_peatonal" && <AppText variant="small" style={{ color: colors.muted }}>Recorrido peatonal: © OpenStreetMap contributors</AppText>}

        </View>}
        {result && result.alternativas.length > 0 && !resultsOpen && !dirty && collapsed &&
          <ActionButton title="Ver opciones encontradas" variant="secondary" onPress={() => setResultsOpen(true)} />}
        {(!result || dirty) && <ActionButton title="Buscar rutas" loading={busy} disabled={!origin || !destination} onPress={() => void search()} />}
      </View>

    </View>
  </PassengerChrome>;
}

function AlternativeCard({ item, selected, onPress }: { item: TripAlternative; selected: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress}
    style={{ minHeight: 56, padding: spacing.sm, borderRadius: radius.md, borderWidth: selected ? 2 : 1, borderColor: item.colores.principal, backgroundColor: selected ? "#F0F7FF" : colors.surface, gap: spacing.xs }}>
    <AppText variant="label">{item.clasificacion === "recomendada" ? "Recomendada · " : ""}{routeLabel(item)}</AppText>
    <AppText variant="small">{item.precision.caminata === "ruta_peatonal" ? "" : "~"}{item.caminata_min_aprox} min caminando · {meters(item.distancia_micro_m)} en micro</AppText>
  </Pressable>;
}
