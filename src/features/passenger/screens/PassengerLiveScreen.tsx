import LocateFixed from "lucide-react-native/icons/locate-fixed";
import MapPin from "lucide-react-native/icons/map-pin";
import BusFront from "lucide-react-native/icons/bus-front";
import Bell from "lucide-react-native/icons/bell";
import X from "lucide-react-native/icons/x";
import { IconButton } from "../../../components/IconButton";
import { ScrollView, View } from "react-native";
import { colors, radius, spacing } from "../../../theme";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useStore } from "zustand";
import { ScreenLayout } from "../../../components/ScreenLayout";
import { ScreenStateView } from "../../../components/ScreenStateView";
import { AppText } from "../../../components/AppText";
import { ActionButton } from "../../../components/ActionButton";
import { BottomSheetCard } from "../../../components/BottomSheetCard";
import type { Route, Coordinates } from "../../../types/geo";
import { loadLightCatalog, loadRouteDetail, type LightRoute } from "../services/lightCatalog";
import { RouteSelector } from "../components/RouteSelector";
import { PassengerMapView, clearPassengerMapCamera } from "../components/PassengerMapView";
import {
  createPassengerFleet,
  type PassengerUnit,
} from "../../../store/passengerFleet";
import { usePassengerLocation } from "../hooks/usePassengerLocation";
import { socketClient } from "../../../services/websocket/socketClient";
import {
  toMapCoordinates,
  distanceMeters,
  type MapCoordinate,
} from "../../../utils/geo";
import {
  canRequestEta,
  getSignalFreshness,
  formatEtaMinutes,
} from "../../../utils/eta";

import { ProximityAlert } from "../components/ProximityAlert";
import { OccupancyInfo } from "../components/OccupancyInfo";
import { useSession } from "../../auth/store/session";
import { loadFavorites, useFavorites } from "../services/favorites";
import { routeIdentity } from "../routeIdentity";
import type { VisualLine } from "../../../utils/mapSeparation";

let cachedRoutes: LightRoute[] = [];
let cachedSelection: number[] = [];
let cachedDetails: Record<number, Route> = {};
export function clearPassengerLiveCache() {
  cachedRoutes = [];
  cachedSelection = [];
  cachedDetails = {};
  clearPassengerMapCamera();
}
useSession.subscribe((next, previous) => {
  if (next.generation !== previous.generation || next.role !== previous.role)
    clearPassengerLiveCache();
});

type FavoriteAction = (
  kind: "ruta_id" | "micro_id",
  id: number,
) => React.ReactNode;

/** Consulta el catálogo al entrar y permite forzar revalidación. Solo la selección
 * activa monta una sala. La galería de ejemplos sigue aislada de esta pantalla. */
export function PassengerLiveScreen({
  premium,
  initialRouteId,
  trackingAccess,
  favoriteAction,
  onBack,
  account,
  active,
}: {
  premium?: boolean;
  initialRouteId?: number;
  trackingAccess?: (renderRoute: (premium: boolean) => React.ReactNode) => React.ReactNode;
  favoriteAction?: FavoriteAction;
  onBack?: () => void;
  account?: React.ReactNode;
  active: boolean;
}) {
  const [routes, setRoutes] = useState(cachedRoutes);
  const role = useSession((state) => state.role);
  const favoriteItems = useFavorites((state) => state.items);
  useEffect(() => { if (role === "pasajero") void loadFavorites(); }, [role]);
  const favoriteIds = useMemo(() => favoriteItems.flatMap((item) => item.ruta_id ? [item.ruta_id] : []), [favoriteItems]);
  const [message, setMessage] = useState("");
  const [catalogStatus, setCatalogStatus] = useState<
    "loading" | "empty" | "error" | "ready"
  >(cachedRoutes.length ? "ready" : "loading");
  const [selectedIds, setSelectedIds] = useState(() => initialRouteId && !cachedSelection.includes(initialRouteId)
    ? [...cachedSelection.slice(-2), initialRouteId] : cachedSelection);
  const visibleIds = useMemo(
    () => premium || selectedIds.length <= 3 ? selectedIds : selectedIds.slice(0, 3),
    [premium, selectedIds],
  );
  useEffect(() => { cachedSelection = visibleIds; }, [visibleIds]);
  const [details, setDetails] = useState(cachedDetails);
  const [otherUnits, setOtherUnits] = useState<Record<number, PassengerUnit[]>>({});
  const [pendingUnitId, setPendingUnitId] = useState<number>();
  const onFleet = useCallback((id: number, units: PassengerUnit[]) => {
    setOtherUnits((current) => ({ ...current, [id]: units }));
  }, []);
  // La consulta explícita sobrevive al diálogo del sistema. La flota y el ETA
  // siguen desmontándose mientras la pantalla pierde actividad.
  const location = usePassengerLocation();
  useEffect(() => {
    let active = true;
    void loadLightCatalog()
      .then((result) => {
        if (!active) return;
        if (result.ok) {
          cachedRoutes = result.data;
          setRoutes(result.data);
          setCatalogStatus(result.data.length ? "ready" : "empty");
          setMessage(result.data.length ? "" : "No hay líneas disponibles.");
        } else {
          if (!cachedRoutes.length) setCatalogStatus("error");
          setMessage(result.error.message);
        }
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    let current = true;
    for (const id of visibleIds) {
      if (details[id]) continue;
      void loadRouteDetail(id).then((result) => {
        if (!current) return;
        if (!result.ok) { setMessage("No se pudo cargar el recorrido. Quita y vuelve a elegir la ruta."); return; }
        cachedDetails = { ...cachedDetails, [id]: result.data };
        setDetails(cachedDetails);
      });
    }
    return () => { current = false; };
  }, [visibleIds, details]);
  const selected = [...visibleIds].reverse().map((id) => details[id]).find(Boolean);
  const lines = useMemo<VisualLine[]>(() => visibleIds.flatMap((id) => details[id]?.trazado_ruta
    ? [{ id, code: routeIdentity(details[id].nombre_ruta).code, color: routeIdentity(details[id].nombre_ruta).primary, coordinates: toMapCoordinates(details[id].trazado_ruta) }] : []), [visibleIds, details]);
  const inactiveIds = visibleIds.filter((id) => id !== selected?.id && details[id]);
  const backgroundUnits = inactiveIds.flatMap((id) => otherUnits[id] ?? []);
  function activateUnit(id: number) {
    const unit = backgroundUnits.find((item) => item.microId === id);
    if (!unit) return;
    const next = [...visibleIds.filter((routeId) => routeId !== unit.rutaId), unit.rutaId];
    setSelectedIds(next);
    setPendingUnitId(id);
  }
  function toggleRoute(id: number) {
    if (!visibleIds.includes(id) && visibleIds.length >= (premium ? 6 : 3)) {
      setMessage(`Puedes seleccionar hasta ${premium ? 6 : 3} rutas.`);
      return;
    }
    const next = visibleIds.includes(id) ? visibleIds.filter((item) => item !== id) : [...visibleIds, id];
    setSelectedIds(next);
    setMessage("");
  }
  return (
    <ScreenLayout onBack={onBack} headerAction={account} compact scrollable={false}>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title" accessibilityRole="header">
          ¿A dónde vamos?
        </AppText>
        <AppText variant="small" style={{ color: colors.muted }}>
          Elige una línea y encuentra tu micro.
        </AppText>
      </View>
      {catalogStatus !== "ready" && !routes.length && (
        <ScreenStateView
          status={catalogStatus}
          message={message}
          onAction={() => { void loadLightCatalog().then((result) => { if (result.ok) { cachedRoutes = result.data; setRoutes(result.data); setCatalogStatus("ready"); } }); }}
        />
      )}
      {!!message && routes.length > 0 && <AppText variant="small">{message}</AppText>}
      {routes.length > 0 && (
        <RouteSelector
          compact
          selectedIds={visibleIds}
          favoriteIds={favoriteIds}
          routes={routes.map((route) => ({
            route: { id: route.id, nombre_ruta: route.nombre_corto },
            label: route.nombre_corto,
            description: "",
          }))}
          onSelect={toggleRoute}
        />
      )}
      {visibleIds.some((id) => !details[id]) && <AppText variant="small">Cargando recorrido…</AppText>}
      {active && inactiveIds.map((id) => <FleetSubscription key={id} routeId={id} onUnits={onFleet} />)}
      {active && selected && (trackingAccess
        ? trackingAccess((isPremium) => <RouteTracking key={selected.id} premium={isPremium} route={selected} lines={lines} otherUnits={backgroundUnits} onOtherUnit={activateUnit} initialUnitId={pendingUnitId} location={location} favoriteAction={favoriteAction} />)
        : <RouteTracking key={selected.id} premium={Boolean(premium)} route={selected} lines={lines}
            otherUnits={backgroundUnits} onOtherUnit={activateUnit} initialUnitId={pendingUnitId}
            location={location} favoriteAction={favoriteAction} />)}
      {active && !selected && (
        <View style={{ flex: 1, minHeight: 0, borderRadius: radius.lg, overflow: "hidden" }}>
          <PassengerMapView fill line={[]} lines={lines} units={[]} onSelect={() => {}} />
        </View>
      )}
    </ScreenLayout>
  );
}

function FleetSubscription({ routeId, onUnits }: { routeId: number; onUnits: (id: number, units: PassengerUnit[]) => void }) {
  const session = useMemo(() => createPassengerFleet(routeId), [routeId]);
  useEffect(() => session.start(), [session]);
  const fleet = useStore(session.store);
  useEffect(() => { onUnits(routeId, Object.values(fleet.units)); }, [fleet.units, routeId, onUnits]);
  useEffect(() => () => onUnits(routeId, []), [routeId, onUnits]);
  return null;
}

/** La lista accesible y los marcadores abren la misma ficha. El regreso desde
 * segundo plano o el cambio de línea monta una sesión con instantánea nueva. */
function RouteTracking({
  location,
  premium,
  route,
  lines,
  otherUnits,
  onOtherUnit,
  initialUnitId,
  favoriteAction,
}: {
  location: ReturnType<typeof usePassengerLocation>;
  premium: boolean;
  route: Route;
  lines: VisualLine[];
  otherUnits: PassengerUnit[];
  onOtherUnit: (id: number) => void;
  initialUnitId?: number;
  favoriteAction?: FavoriteAction;
}) {
  const session = useMemo(() => createPassengerFleet(route.id), [route.id]);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => session.start(), [session, attempt]);
  const fleet = useStore(session.store);
  const [expanded, setExpanded] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const showAlert = useCallback(() => setAlertOpen(true), []);
  const [selectedId, select] = useState<number | undefined>(initialUnitId);
  const onMapSelect = useCallback((id: number) => {
    if (session.store.getState().units[id]) select(id);
    else onOtherUnit(id);
  }, [session, onOtherUnit]);
  const [filteredId, filterBy] = useState<number>();
  const [target, setTarget] = useState<{
    microId: number;
    point: MapCoordinate;
  }>();
  const point = useMemo(
    () =>
      location.reference && {
        latitude: location.reference.lat,
        longitude: location.reference.lng,
      },
    [location.reference],
  );
  const line = useMemo(
    () => toMapCoordinates(route.trazado_ruta),
    [route.trazado_ruta],
  );
  // El filtro solo cambia la vista. La sala sigue recibiendo posiciones de
  // toda la línea, incluidas las unidades que el pasajero ha ocultado.
  const filteredUnit =
    filteredId === undefined ? undefined : fleet.units[filteredId];
  const units = filteredUnit ? [filteredUnit] : Object.values(fleet.units);
  const unit = selectedId === undefined ? undefined : fleet.units[selectedId];
  useEffect(
    () =>
      session.store.subscribe((state) => {
        // Al retirarse la unidad se cierra su ficha. Un recorrido posterior del
        // mismo micro requiere que el pasajero vuelva a seleccionarlo.
        if (selectedId !== undefined && !state.units[selectedId])
          select(undefined);
        if (target && !state.units[target.microId]) setTarget(undefined);
        // Una interrupción vacía temporalmente la lista. Esperamos datos
        // confirmados antes de concluir que la unidad abandonó la línea.
        if (
          state.phase === "ready" &&
          filteredId !== undefined &&
          !state.units[filteredId]
        )
          filterBy(undefined);
      }),
    [session, selectedId, filteredId, target],
  );
  return (
    <View style={{ flex: 1, minHeight: 0 }}>
      <View style={{ flex: 1, minHeight: 0, borderRadius: radius.lg, overflow: "hidden" }}>
        <PassengerMapView
          fill
          routeId={route.id}
          line={line}
          lines={lines}
          units={[...units, ...otherUnits]}
          selectedUnitId={selectedId}
          target={target && fleet.units[target.microId] ? target.point : point}
          location={point}
          onSelect={onMapSelect}
        />
        <View style={{ position: "absolute", top: 8, left: 8, right: 8, flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View style={{ flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, paddingHorizontal: 10, paddingVertical: 7 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View style={{ width: 6, height: 24, borderRadius: 3, backgroundColor: routeIdentity(route.nombre_ruta).primary }} />
              <AppText variant="label" numberOfLines={1} style={{ flex: 1 }}>{route.nombre_ruta}</AppText>
            </View>
          </View>
          {favoriteAction?.("ruta_id", route.id)}
        </View>
        <View style={{ position: "absolute", right: 8, bottom: 52, gap: 6 }}>
          <IconButton
            label={`Ver unidades · ${units.length}`}
            icon={BusFront}
            onPress={() => setExpanded(true)}
          />
          {premium && <IconButton label="Alerta de cercanía" icon={Bell} onPress={() => setAlertOpen(true)} />}
          <IconButton
            label="Usar mi ubicación para estimar la llegada"
            icon={LocateFixed}
            disabled={location.busy}
            onPress={() => {
              setTarget(undefined);
              void location.locate();
            }}
          />
        </View>
        {!!location.notice && <View style={{ position: "absolute", left: 8, right: 70, bottom: 72, backgroundColor: colors.surface, borderRadius: radius.md, padding: 8 }}>
          <AppText variant="small">{location.notice}</AppText>
        </View>}
        {premium && <View style={{ position: "absolute", left: 8, right: 66, top: 62, maxHeight: "75%", display: alertOpen ? "flex" : "none", borderRadius: radius.md, backgroundColor: colors.surface, padding: 12 }}>
          <View style={{ alignItems: "flex-end" }}><IconButton label="Cerrar alerta" icon={X} onPress={() => setAlertOpen(false)} /></View>
          <ScrollView><ProximityAlert key={JSON.stringify(location.reference)} units={fleet.units} reference={location.reference} onLocate={location.locate} busy={location.busy} onArrived={showAlert} /></ScrollView>
        </View>}
      </View>
      <BottomSheetCard visible={expanded} title={route.nombre_ruta} onClose={() => setExpanded(false)}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={{ width: 24, height: 8, borderRadius: 4, backgroundColor: routeIdentity(route.nombre_ruta).primary }} />
          <AppText variant="small">Ruta {routeIdentity(route.nombre_ruta).code} · referencia visual</AppText>
        </View>
        {filteredId !== undefined && (
          <>
            <AppText>Filtro activo · Micro {filteredId}</AppText>
            <ActionButton
              title="Ver todos los micros"
              variant="outline"
              onPress={() => filterBy(undefined)}
            />
          </>
        )}
        {!line.length && (
          <AppText>Esta línea aún no tiene un trazado publicado.</AppText>
        )}
        {fleet.phase === "waiting" && (
          <AppText variant="small" accessibilityLiveRegion="polite">
            Conectando con los micros de esta línea…
          </AppText>
        )}
        {(fleet.phase === "offline" || fleet.phase === "error") && (
          <ScreenStateView
            status={fleet.phase}
            message={fleet.message}
            onAction={() => setAttempt((value) => value + 1)}
          />
        )}
        {fleet.phase === "ready" && !units.length && (
          <AppText>Esta línea no tiene micros reportados.</AppText>
        )}
        {units.map((item) => (
            <ActionButton
              key={item.microId}
              variant="outline"
              title={`Micro ${item.microId} · ${item.status}`}
              onPress={() => select(item.microId)}
            />
          ))}
      </BottomSheetCard>
      {unit && (
        <UnitDetail
          key={unit.microId}
          favorite={favoriteAction?.("micro_id", unit.microId)}
          premium={premium}
          unit={unit}
          reference={location.reference}
          onFilter={
            filteredId === unit.microId
              ? undefined
              : () => {
                  filterBy(unit.microId);
                  select(undefined);
                }
          }
          onClose={() => select(undefined)}
          onLocate={() => {
            setTarget({
              microId: unit.microId,
              point: { latitude: unit.lat, longitude: unit.lng },
            });
            select(undefined);
          }}
        />
      )}
    </View>
  );
}

/** Renueva el ETA remoto cada 15 s solo con referencia y señal reciente. Al perder
 * elegibilidad, cerrar la ficha o cambiar de micro cancela las confirmaciones pendientes. */
function UnitDetail({
  premium,
  favorite,
  unit,
  reference,
  onClose,
  onLocate,
  onFilter,
}: {
  premium: boolean;
  favorite?: React.ReactNode;
  unit: PassengerUnit;
  reference?: Coordinates;
  onClose: () => void;
  onLocate: () => void;
  onFilter?: () => void;
}) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const eligible = canRequestEta(unit, reference, true, now);
  const id = unit.microId;
  const distance = reference && distanceMeters(unit, reference);
  const freshness = getSignalFreshness(unit.lastSeen, now);
  return (
    <BottomSheetCard visible title={`Micro ${id}`} onClose={onClose}>
      <AppText>
        {unit.status} ·{" "}
        {freshness === "recent"
          ? "Señal reciente"
          : freshness === "stale"
            ? "Señal antigua"
            : "Hora sin verificar"}
      </AppText>
      <AppText variant="small" style={{ color: colors.muted }}>
        Último reporte · {new Date(unit.lastSeen).toLocaleTimeString()}
      </AppText>
      {/* La referencia explica desde dónde se miden la distancia y la llegada. */}
      <AppText variant="label">
        {reference ? "Desde tu ubicación consultada" : "Sin punto de referencia"}
      </AppText>
      <AppText>
        Distancia directa ·{" "}
        {distance === undefined ? "No disponible" : `${Math.round(distance)} m`}
      </AppText>
      {eligible && reference ? (
        <Arrival
          key={`${id}/${reference.lat}/${reference.lng}`}
          id={id}
          reference={reference}
        />
      ) : (
        <AppText>Llegada aproximada · No disponible</AppText>
      )}
      <ActionButton
        title="Ver ubicación del micro"
        icon={MapPin}
        onPress={onLocate}
      />
      {onFilter && (
        <ActionButton
          title="Solo este micro"
          accessibilityLabel={`Mostrar solo el micro ${id}`}
          variant="outline"
          onPress={onFilter}
        />
      )}
      {favorite}
      {premium && <OccupancyInfo id={id} />}
    </BottomSheetCard>
  );
}

/** Solo existe mientras la unidad y la referencia permitan consultar la llegada.
 * Desmontarlo invalida tanto el valor mostrado como la petición en curso. */
function Arrival({ id, reference }: { id: number; reference: Coordinates }) {
  const [eta, setEta] = useState<number>();
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      const result = await socketClient.requestEta(
        { microId: id, ...reference },
        { signal: controller.signal },
      );
      if (!controller.signal.aborted)
        setEta(result.ok ? result.data.etaSeconds : undefined);
    }
    void refresh();
    const timer = setInterval(refresh, 15000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [id, reference]);
  return (
    <AppText>
      Llegada aproximada ·{" "}
      {eta === undefined ? "No disponible" : formatEtaMinutes(eta)}
    </AppText>
  );
}
