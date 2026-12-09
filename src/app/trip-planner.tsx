import { router, useIsFocused } from "expo-router";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import { Keyboard, Pressable, ScrollView, TextInput, View } from "react-native";
import { AppText } from "../components/AppText";
import { AppIcon } from "../components/AppIcon";
import { ActionButton } from "../components/ActionButton";
import { IconButton } from "../components/IconButton";
import { BottomSheetCard } from "../components/BottomSheetCard";
import LocateFixed from "lucide-react-native/icons/locate-fixed";
import ArrowDownUp from "lucide-react-native/icons/arrow-down-up";
import MapPin from "lucide-react-native/icons/map-pin";
import { colors, radius, spacing } from "../theme";
import type { Coordinates } from "../types/geo";
import { TripPlannerMap } from "../features/passenger/components/TripPlannerMap";
import { PassengerChrome } from "../features/passenger/components/PassengerChrome";
import { AccountActions } from "../features/auth/components/AccountActions";
import { searchTrip, type TripAlternative, type TripSearchResult } from "../features/passenger/services/tripPlanner";
import { searchPlaces, type PlaceSuggestion } from "../features/passenger/services/placeSearch";
import { createPassengerFleet, type PassengerUnit } from "../store/passengerFleet";

type Field = "origin" | "destination";
const meters = (value: number) => value >= 1000 ? `${(value / 1000).toFixed(1)} km` : `${value} m`;

export default function TripPlannerScreen() {
  const [origin, setOrigin] = useState<Coordinates>();
  const [destination, setDestination] = useState<Coordinates>();
  const [originText, setOriginText] = useState("");
  const [destinationText, setDestinationText] = useState("");
  const [picking, setPicking] = useState<Field>("destination");
  const [result, setResult] = useState<TripSearchResult>();
  const [selectedId, setSelectedId] = useState<number>();
  const [message, setMessage] = useState("Toca el mapa para marcar el destino o busca un lugar.");
  const [busy, setBusy] = useState(false);
  const [activeInput, setActiveInput] = useState<Field>();
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [suggestionsBusy, setSuggestionsBusy] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState(false);
  const [fleet, setFleet] = useState<{ routeId: number; units: PassengerUnit[] }>();
  const [stepsOpen, setStepsOpen] = useState(false);
  const [resultsOpen, setResultsOpen] = useState(true);
  const placeLookup = useRef(0);
  const tripLookup = useRef(0);
  const focused = useIsFocused();
  const chosen = result?.alternativas.find((item) => item.ruta_id === selectedId) ?? result?.alternativas[0];
  const chosenRouteId = chosen?.ruta_id;
  const activeQuery = activeInput === "origin" ? originText : destinationText;
  useEffect(() => {
    if (!activeInput || activeQuery.trim().length < 3) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void searchPlaces(activeQuery, origin, controller.signal)
        .then((items) => { if (!controller.signal.aborted) setSuggestions(items); })
        .catch(() => { if (!controller.signal.aborted) { setSuggestions([]); setSuggestionsError(true); } })
        .finally(() => { if (!controller.signal.aborted) setSuggestionsBusy(false); });
    }, 650);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [activeInput, activeQuery, origin]);
  useEffect(() => {
    if (!focused || !chosenRouteId) return;
    const session = createPassengerFleet(chosenRouteId);
    const unsubscribe = session.store.subscribe((state) => setFleet({ routeId: chosenRouteId, units: Object.values(state.units) }));
    const stop = session.start();
    return () => { stop(); unsubscribe(); };
  }, [focused, chosenRouteId]);

  function clearResult() { placeLookup.current++; tripLookup.current++; setBusy(false); setResult(undefined); setSelectedId(undefined); setStepsOpen(false); }

  function pick(point: Coordinates) {
    clearResult();
    const field = picking;
    const ticket = placeLookup.current;
    Keyboard.dismiss();
    setActiveInput(undefined);
    setSuggestions([]);
    if (field === "origin") { setOrigin(point); setOriginText("Punto marcado en el mapa"); }
    else { setDestination(point); setDestinationText("Punto marcado en el mapa"); }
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

  async function locate() {
    setBusy(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) { setMessage("Puedes elegir el origen en el mapa sin activar la ubicación."); return; }
      if (!await Location.hasServicesEnabledAsync()) { setMessage("Activa la ubicación o elige el origen en el mapa."); return; }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      clearResult();
      setOrigin({ lat: position.coords.latitude, lng: position.coords.longitude });
      setOriginText("Mi ubicación actual");
      setActiveInput(undefined);
      setSuggestions([]);
      setMessage("");
    } catch { setMessage("No pudimos obtener tu ubicación. Puedes elegir un punto en el mapa."); }
    finally { setBusy(false); }
  }

  function chooseSuggestion(field: Field, place: PlaceSuggestion) {
    clearResult();
    if (field === "origin") { setOrigin(place.point); setOriginText(place.title); }
    else { setDestination(place.point); setDestinationText(place.title); }
    setActiveInput(undefined);
    setSuggestions([]);
    Keyboard.dismiss();
    setMessage("");
  }

  async function search() {
    if (!origin || !destination) { setMessage("Marca desde dónde sales y a dónde quieres llegar."); return; }
    const ticket = ++tripLookup.current;
    setActiveInput(undefined);
    setBusy(true);
    setMessage("");
    const response = await searchTrip(origin, destination);
    if (ticket !== tripLookup.current) return;
    if (response.ok) { setResult(response.data); setSelectedId(response.data.alternativas[0]?.ruta_id); setResultsOpen(true); setMessage(response.data.mensaje ?? ""); }
    else setMessage(response.error.message);
    setBusy(false);
  }

  function swap() {
    clearResult();
    setOrigin(destination); setDestination(origin);
    setOriginText(destinationText); setDestinationText(originText);
    setActiveInput(undefined); setSuggestions([]);
  }

  function chooseOnMap(field: Field) {
    setPicking(field);
    setActiveInput(undefined);
    setSuggestions([]);
    setSuggestionsBusy(false);
    Keyboard.dismiss();
    setMessage(field === "origin" ? "Toca el mapa para marcar desde dónde sales." : "Toca el mapa para marcar a dónde vas.");
  }

  return <PassengerChrome active="plan" account={<AccountActions compact />}>
    <View style={{ flex: 1, minHeight: 0 }}>
      <TripPlannerMap fill origin={origin} destination={destination} alternative={chosen} picking={picking} onPick={pick}
        units={fleet && fleet.routeId === chosenRouteId ? fleet.units : []} />
      <View style={{ position: "absolute", top: spacing.compact, left: spacing.md, right: spacing.md,
        backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.md,
        borderWidth: 1, borderColor: colors.border, gap: spacing.sm }}>
        <AppText variant="label" style={{ color: colors.navy }}>Planifica tu viaje</AppText>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary }} />
          <View style={{ flex: 1 }}>
            <AppText variant="small">Desde</AppText>
            <TextInput value={originText} onFocus={() => { setPicking("origin"); setActiveInput("origin"); setSuggestions([]); setSuggestionsBusy(originText.trim().length >= 3); }}
              onChangeText={(text) => { clearResult(); setOriginText(text); setOrigin(undefined); setActiveInput("origin"); setSuggestions([]); setSuggestionsBusy(text.trim().length >= 3); setSuggestionsError(false); }}
              placeholder="Mi ubicación o un lugar" accessibilityLabel="Desde" returnKeyType="done"
              placeholderTextColor={colors.muted} style={{ minHeight: 40, color: colors.text, fontSize: 16, fontWeight: "600" }} />
          </View>
          <IconButton label="Usar mi ubicación" icon={LocateFixed} disabled={busy} onPress={() => void locate()} />
        </View>
        <View style={{ height: 1, backgroundColor: colors.border, marginLeft: 20 }} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <AppIcon icon={MapPin} color={colors.error} size={17} />
          <View style={{ flex: 1 }}>
            <AppText variant="small">Hasta</AppText>
            <TextInput value={destinationText} onFocus={() => { setPicking("destination"); setActiveInput("destination"); setSuggestions([]); setSuggestionsBusy(destinationText.trim().length >= 3); }}
              onChangeText={(text) => { clearResult(); setDestinationText(text); setDestination(undefined); setActiveInput("destination"); setSuggestions([]); setSuggestionsBusy(text.trim().length >= 3); setSuggestionsError(false); }}
              placeholder="¿A dónde vas?" accessibilityLabel="Hasta" returnKeyType="done"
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
              {place.distanceMeters !== undefined && <AppText variant="small">{meters(Math.round(place.distanceMeters))}</AppText>}
            </Pressable>)}
          </ScrollView>}
          <AppText variant="small" style={{ color: colors.muted }}>Lugares: OpenStreetMap / Photon</AppText>
        </View>}
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          {(["origin", "destination"] as const).map((field) => <Pressable key={field}
            accessibilityRole="button" accessibilityLabel={field === "origin" ? "Elegir origen en el mapa" : "Elegir destino en el mapa"}
            accessibilityState={{ selected: picking === field }} onPress={() => chooseOnMap(field)}
            style={{ flex: 1, minHeight: 40, borderRadius: radius.md, flexDirection: "row", gap: spacing.xs,
              alignItems: "center", justifyContent: "center", backgroundColor: picking === field ? "#DBEAFE" : colors.bg }}>
            <AppIcon icon={MapPin} size={17} color={picking === field ? colors.primaryInk : colors.muted} />
            <AppText variant="small" style={{ color: picking === field ? colors.primaryInk : colors.text }}>
              {field === "origin" ? "Marcar origen" : "Marcar destino"}
            </AppText>
          </Pressable>)}
        </View>
      </View>
      <View style={{ position: "absolute", bottom: spacing.md, left: spacing.md, right: spacing.md, gap: spacing.sm }}>
        {!!message && <View style={{ backgroundColor: colors.surface, padding: spacing.sm, borderRadius: radius.md }}>
          <AppText variant="small" accessibilityRole="alert">{message}</AppText>
        </View>}
        {result && result.alternativas.length > 0 && resultsOpen && <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg,
          padding: spacing.compact, gap: spacing.sm, borderWidth: 1, borderColor: colors.border }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <AppText variant="label">Opciones para tu viaje</AppText>
            <Pressable accessibilityRole="button" accessibilityLabel="Ocultar opciones" onPress={() => setResultsOpen(false)}>
              <AppText variant="small" style={{ color: colors.primaryInk }}>Ocultar</AppText>
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 214 }} contentContainerStyle={{ gap: spacing.sm }}>
            {result.alternativas.map((item) => <AlternativeCard key={item.ruta_id} item={item}
              selected={chosen?.ruta_id === item.ruta_id} onPress={() => setSelectedId(item.ruta_id)} />)}
          </ScrollView>
          {chosen && <ActionButton title="Ver pasos del viaje" variant="secondary" onPress={() => setStepsOpen(true)} />}
        </View>}
        {result && result.alternativas.length > 0 && !resultsOpen &&
          <ActionButton title="Ver opciones encontradas" variant="secondary" onPress={() => setResultsOpen(true)} />}
        <ActionButton title="Buscar rutas" loading={busy} disabled={!origin || !destination} onPress={() => void search()} />
      </View>
      <BottomSheetCard visible={stepsOpen && !!chosen} title={chosen?.nombre_ruta ?? "Tu viaje"} onClose={() => setStepsOpen(false)}>
        {chosen && <View style={{ gap: spacing.sm }}>
          <AppText>1. Camina unos {meters(chosen.caminar_origen_m)} hasta el punto sugerido para abordar.</AppText>
          <AppText>2. Toma la {chosen.nombre_ruta} siguiendo el recorrido registrado.</AppText>
          <AppText>3. Desciende en el punto señalado en el mapa.</AppText>
          <AppText>4. Camina unos {meters(chosen.caminar_destino_m)} hasta tu destino.</AppText>
          <AppText variant="small">Las caminatas son aproximadas en línea recta. El abordaje no es un paradero oficial. Confirma el sentido del micro.</AppText>
          {chosen.micros_reportando > 0 && <ActionButton title="Ver micros de esta ruta" variant="secondary"
            onPress={() => router.push({ pathname: "/passenger", params: { ruta: String(chosen.ruta_id) } })} />}
        </View>}
      </BottomSheetCard>
    </View>
  </PassengerChrome>;
}

function AlternativeCard({ item, selected, onPress }: { item: TripAlternative; selected: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress}
    style={{ minHeight: 88, padding: spacing.sm, borderRadius: radius.md, borderWidth: selected ? 2 : 1, borderColor: item.colores.principal, backgroundColor: selected ? "#F0F7FF" : colors.surface, gap: spacing.xs }}>
    <AppText variant="label">{item.clasificacion === "recomendada" ? "Recomendada · " : item.clasificacion === "menos_caminata" ? "Menos caminata · " : ""}{item.nombre_ruta}</AppText>
    <AppText>Camina aprox. {item.caminata_min_aprox} min · Micro {meters(item.distancia_micro_m)}</AppText>
    <AppText variant="small">{item.micros_reportando} {item.micros_reportando === 1 ? "micro transmitiendo" : "micros transmitiendo"}</AppText>
  </Pressable>;
}
