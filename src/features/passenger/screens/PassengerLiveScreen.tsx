import LocateFixed from "lucide-react-native/icons/locate-fixed";
import MapPin from "lucide-react-native/icons/map-pin";
import RouteIcon from "lucide-react-native/icons/route";
import { SectionCard } from "../../../components/SectionCard";
import BusFront from "lucide-react-native/icons/bus-front";
import Scan from "lucide-react-native/icons/scan";
import { IconButton } from "../../../components/IconButton";
import { View } from "react-native";
import { colors, routeColor, radius, spacing } from "../../../theme";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "zustand";
import { ScreenLayout } from "../../../components/ScreenLayout";
import { ScreenStateView } from "../../../components/ScreenStateView";
import { AppText } from "../../../components/AppText";
import { ActionButton } from "../../../components/ActionButton";
import { BottomSheetCard } from "../../../components/BottomSheetCard";
import type { Route, Coordinates } from "../../../types/geo";
import {
  passengerCatalogService,
  type RouteCatalog,
} from "../services/catalogService";
import { RouteSelector, routeLabel } from "../components/RouteSelector";
import { PassengerMapView } from "../components/PassengerMapView";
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

type FavoriteAction = (
  kind: "ruta_id" | "micro_id",
  id: number,
) => React.ReactNode;

/** Consulta el catálogo al entrar y permite forzar revalidación. Solo la selección
 * activa monta una sala. La galería de ejemplos sigue aislada de esta pantalla. */
export function PassengerLiveScreen({
  trackingAccess,
  favoriteAction,
  onBack,
  account,
  active,
}: {
  trackingAccess?: (
    renderRoute: (premium: boolean) => React.ReactNode,
  ) => React.ReactNode;
  favoriteAction?: FavoriteAction;
  onBack?: () => void;
  account?: React.ReactNode;
  active: boolean;
}) {
  const [catalog, setCatalog] = useState<RouteCatalog>();
  const [message, setMessage] = useState("Cargando líneas…");
  const [catalogStatus, setCatalogStatus] = useState<
    "loading" | "empty" | "error" | "ready"
  >("loading");
  const [attempt, setAttempt] = useState(0);
  const [routeId, setRouteId] = useState<number>();
  // La consulta explícita sobrevive al diálogo del sistema. La flota y el ETA
  // siguen desmontándose mientras la pantalla pierde actividad.
  const location = usePassengerLocation();
  useEffect(() => {
    let active = true;
    void passengerCatalogService
      .load({ refresh: attempt > 0 })
      .then((result) => {
        if (!active) return;
        if (result.ok) {
          setCatalog(result.data);
          setCatalogStatus(result.data.routes.length ? "ready" : "empty");
          setMessage(
            result.data.routes.length ? "" : "No hay líneas disponibles.",
          );
        } else {
          setCatalogStatus("error");
          setMessage(result.error.message);
        }
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  const selected = catalog?.routes.find((route) => route.id === routeId);
  function renderRoute(premium: boolean) {
    return (
      selected && (
        <RouteTracking
          key={selected.id}
          premium={premium}
          route={selected}
          location={location}
          favoriteAction={favoriteAction}
        />
      )
    );
  }
  return (
    <ScreenLayout onBack={onBack} headerAction={account} compact>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title" accessibilityRole="header">
          ¿A dónde vamos?
        </AppText>
        <AppText variant="small" style={{ color: colors.muted }}>
          Elige una línea y encuentra tu micro.
        </AppText>
      </View>
      {catalogStatus !== "ready" && (
        <ScreenStateView
          status={catalogStatus}
          message={message}
          onAction={() => setAttempt((value) => value + 1)}
        />
      )}
      {catalog?.source === "cache" && (
        <AppText variant="small" style={{ color: colors.muted }}>
          Catálogo guardado · {new Date(catalog.fetchedAt).toLocaleString()}
          {catalog.stale ? " · pendiente de actualizar" : ""}
        </AppText>
      )}
      {catalog?.warning && (
        <AppText variant="small">{catalog.warning.message}</AppText>
      )}
      {catalog && (
        <RouteSelector
          compact
          selectedId={selected?.id}
          routes={catalog.routes.map((route) => ({
            route,
            label: routeLabel(route.nombre_ruta),
            description: "",
          }))}
          onSelect={(id) => {
            if (id !== routeId) location.reset();
            setRouteId(id);
          }}
        />
      )}
      {active &&
        selected &&
        (trackingAccess ? trackingAccess(renderRoute) : renderRoute(false))}
      {active && !selected && (
        <View style={{ borderRadius: radius.lg, overflow: "hidden" }}>
          <PassengerMapView line={[]} units={[]} onSelect={() => {}} />
        </View>
      )}
      <ActionButton
        variant="text"
        title="Actualizar líneas"
        onPress={() => setAttempt((value) => value + 1)}
      />
    </ScreenLayout>
  );
}

/** La lista accesible y los marcadores abren la misma ficha. El regreso desde
 * segundo plano o el cambio de línea monta una sesión con instantánea nueva. */
function RouteTracking({
  location,
  premium,
  route,
  favoriteAction,
}: {
  location: ReturnType<typeof usePassengerLocation>;
  premium: boolean;
  route: Route;
  favoriteAction?: FavoriteAction;
}) {
  const session = useMemo(() => createPassengerFleet(route.id), [route.id]);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => session.start(), [session, attempt]);
  const fleet = useStore(session.store);
  const [expanded, setExpanded] = useState(false);
  const [fitRequest, fit] = useState(0);
  const [selectedId, select] = useState<number>();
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
    <>
      <View style={{ borderRadius: radius.lg, overflow: "hidden" }}>
        <PassengerMapView
          fitRequest={fitRequest}
          routeId={route.id}
          line={line}
          units={units}
          target={target && fleet.units[target.microId] ? target.point : point}
          location={point}
          onSelect={select}
        />
        <View style={{ position: "absolute", right: 8, bottom: 12, gap: 6 }}>
          {line.length > 1 && (
            <IconButton
              label="Ver recorrido completo"
              icon={Scan}
              onPress={() => {
                setTarget(undefined);
                fit((n) => n + 1);
              }}
            />
          )}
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
      </View>
      <SectionCard
        title={route.nombre_ruta}
        icon={RouteIcon}
        accent={routeColor(route.id)}
      >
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
        {fleet.phase === "ready" && (
          <ActionButton
            variant="secondary"
            title={`${expanded ? "Ocultar unidades" : "Ver unidades"} · ${units.length}`}
            icon={BusFront}
            onPress={() => setExpanded(!expanded)}
          />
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
        {expanded &&
          units.map((item) => (
            <ActionButton
              key={item.microId}
              variant="outline"
              title={`Micro ${item.microId} · ${item.status}`}
              onPress={() => select(item.microId)}
            />
          ))}
        {favoriteAction?.("ruta_id", route.id)}
      </SectionCard>
      {/* La flota precede a las opciones complementarias: encontrar una unidad
            sigue siendo la tarea principal también para una cuenta Premium. */}
      {premium && (
        <ProximityAlert
          key={JSON.stringify(location.reference)}
          units={fleet.units}
          reference={location.reference}
          onLocate={location.locate}
          busy={location.busy}
        />
      )}
      {!!location.notice && <AppText>{location.notice}</AppText>}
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
    </>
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
