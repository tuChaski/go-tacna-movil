import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import * as Location from "expo-location";
jest.mock("expo-audio", () => ({
  useAudioPlayer: jest.fn(),
  useAudioPlayerStatus: () => ({ isLoaded: true }),
}));
import { PassengerLiveScreen, clearPassengerLiveCache } from "../src/features/passenger/screens/PassengerLiveScreen";
import { loadLightCatalog, loadRouteDetail } from "../src/features/passenger/services/lightCatalog";
import { socketClient } from "../src/services/websocket/socketClient";
import type { ActiveUnits } from "../src/types/telemetry";
import type { ServerEventPayloads } from "../src/types/telemetry";
import { EventEmitter } from "events";
import { PassengerMapView } from "../src/features/passenger/components/PassengerMapView";
import PassengerRoute from "../src/app/passenger";
import { useSession } from "../src/features/auth/store/session";

jest.mock("expo-router", () => ({
  router: { replace: jest.fn() },
  useIsFocused: () => true,
  useLocalSearchParams: () => ({}),
}));
beforeEach(() => {
  clearPassengerLiveCache();
  jest.mocked(Location.getForegroundPermissionsAsync).mockResolvedValue({granted:false} as never);
  jest.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValue({granted:false} as never);
  jest.mocked(Location.getLastKnownPositionAsync).mockResolvedValue(null);
  jest.mocked(Location.watchPositionAsync).mockResolvedValue({remove:jest.fn()} as never);
});
jest.mock("../src/features/passenger/components/FavoriteControl", () => ({
  FavoriteControl: () => null,
}));

jest.mock("../src/features/passenger/components/PassengerMapView", () => ({
  PassengerMapView: jest.fn(() => null),
  clearPassengerMapCamera: jest.fn(),
}));
jest.mock("../src/features/passenger/services/lightCatalog", () => ({
  loadLightCatalog: jest.fn(), loadRouteDetail: jest.fn(),
}));
jest.mock("expo-location", () => ({
  Accuracy: { Balanced: 3 },
  getForegroundPermissionsAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(),
  watchPositionAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));
jest.mock("../src/services/websocket/socketClient", () => ({
  socketClient: {
    setPassengerToken: jest.fn(),
    state: "connected",
    connect: jest.fn(() => ({ ok: true })),
    requestEta: jest.fn(),
    subscribe: jest.fn(),
    on: jest.fn(),
    onState: jest.fn(() => () => {}),
    onError: () => () => {},
  },
}));

/** Recorre la entrada productiva con un catálogo y una sala aislados. Comprueba
 * selección, ficha, ausencia de trazado y nueva instantánea al recuperar el foco. */
test("la línea sigue siendo consultable sin geometría, paraderos ni GPS", async () => {
  const release = jest.fn();
  let snapshot: ((data: ActiveUnits) => void) | undefined;
  let stopped: ((data: { microId: number }) => void) | undefined;
  jest
    .mocked(socketClient.subscribe)
    .mockReturnValue({ ok: true, data: release });
  jest.mocked(socketClient.on).mockImplementation((event, listener) => {
    if (event === "route:joined")
      snapshot = listener as (data: ActiveUnits) => void;
    if (event === "micro:stopped")
      stopped = listener as (data: { microId: number }) => void;
    return () => {};
  });
  jest.mocked(loadLightCatalog).mockResolvedValue({ ok: true, data: [{ id: 2, nombre_corto: "Ruta 2" }] });
  jest.mocked(loadRouteDetail).mockResolvedValue({ ok: true, data: {
    id: 2, nombre_ruta: "Línea Sur", activo: true, empresa_id: 1, trazado_ruta: null,
  } });
  const onBack = jest.fn();
  const view = await render(<PassengerLiveScreen active onBack={onBack} />);
  await fireEvent.press(await screen.findByLabelText("Seleccionar Ruta 2"));
  await fireEvent.press(screen.getByRole("button", { name: "Ver unidades · 0" }));
  expect(screen.getByText(/no tiene un trazado/)).toBeTruthy();
  expect(screen.getByText(/Conectando con los micros/)).toBeTruthy();
  const activeFleet: ActiveUnits = {
    rutaId: 2,
    micros: [
      {
        microId: 7,
        rutaId: 2,
        lat: -18,
        lng: -70,
        status: "moviendo",
        speed: 5,
        lastSeen: Date.now(),
      },
    ],
  };
  await act(() => snapshot?.(activeFleet));
  await fireEvent.press(
    screen.getByRole("button", { name: "Ver unidades · 1" }),
  );
  await fireEvent.press(
    screen.getByRole("button", { name: "Micro 7 · moviendo" }),
  );
  expect(screen.getByText("Llegada no disponible")).toBeTruthy();
  await fireEvent.press(
    screen.getByRole("button", { name: "Cerrar ficha del micro" }),
  );
  await fireEvent.press(screen.getByRole("button", { name: "Ver unidades · 1" }));
  await fireEvent.press(
    screen.getByRole("button", { name: "Micro 7 · moviendo" }),
  );
  await act(() => stopped?.({ microId: 7 }));
  await fireEvent.press(screen.getByRole("button", { name: "Ver unidades · 0" }));
  expect(
    screen.getByText("Esta línea no tiene micros reportados."),
  ).toBeTruthy();
  expect(
    screen.queryByRole("button", { name: "Cerrar ficha del micro" }),
  ).toBeNull();
  await act(() => snapshot?.(activeFleet));
  expect(
    screen.getByRole("button", { name: "Micro 7 · moviendo" }),
  ).toBeTruthy();
  expect(
    screen.queryByRole("button", { name: "Cerrar ficha del micro" }),
  ).toBeNull();
  await view.rerender(<PassengerLiveScreen active={false} onBack={onBack} />);
  expect(release).toHaveBeenCalledTimes(1);
  await view.rerender(<PassengerLiveScreen active onBack={onBack} />);
  await fireEvent.press(screen.getByRole("button", { name: "Ver unidades · 0" }));
  expect(screen.getByText(/Conectando con los micros/)).toBeTruthy();
  expect(screen.queryByText("Micro 7 · moviendo")).toBeNull();
  // El primer montaje carga los componentes nativos de Jest y recorre la ficha
  // completa. El margen se aplica solo a este escenario de integración.
}, 30000);

/** Usa el almacén real de flota y controla únicamente la entrada del socket.
 * Observa los datos que recibe el mapa mientras la lista y la ficha se renderizan. */
async function openFleet(screenElement = <PassengerLiveScreen active />) {
  const events = new EventEmitter();
  jest
    .mocked(socketClient.subscribe)
    .mockReturnValue({ ok: true, data: () => {} });
  jest.mocked(socketClient.on).mockImplementation((event, listener) => {
    events.on(event, listener);
    return () => {
      events.off(event, listener);
    };
  });
  jest.mocked(socketClient.onState).mockImplementation((listener) => {
    events.on("connection", listener);
    return () => {
      events.off("connection", listener);
    };
  });
  const route = {
    id: 16,
    nombre_ruta: "Línea Sur",
    activo: true,
    empresa_id: 1,
    trazado_ruta: null,
  };
  jest.mocked(loadLightCatalog).mockResolvedValue({ ok: true, data: [
    { id: 16, nombre_corto: "Ruta 16" }, { id: 17, nombre_corto: "Ruta 17" },
  ] });
  jest.mocked(loadRouteDetail).mockImplementation(async (id) => ({ ok: true, data:
    id === 16 ? route : { ...route, id: 17, nombre_ruta: "Línea Norte" },
  }));
  const view = await render(screenElement);
  await fireEvent.press(await screen.findByLabelText("Seleccionar Ruta 16"));
  const first: ActiveUnits["micros"][number] = {
    microId: 7,
    rutaId: 16,
    lat: -18,
    lng: -70,
    speed: 5,
    status: "moviendo",
    lastSeen: Date.now(),
  };
  const second = { ...first, microId: 8 };
  function emit<K extends keyof ServerEventPayloads>(
    event: K,
    data: ServerEventPayloads[K],
  ) {
    return act(() => {
      events.emit(event, data);
    });
  }
  const snapshot = (micros: ActiveUnits["micros"], rutaId = 16) =>
    emit("route:joined", { rutaId, micros });
  await snapshot([first, second]);
  const map = () => jest.mocked(PassengerMapView).mock.lastCall![0];
  const press = (name: string) =>
    fireEvent.press(screen.getByRole("button", { name }));
  async function filterFirst() {
    await act(() => map().onSelect(7));
    await press("Seguir este micro");
  }
  return {
    view,
    first,
    second,
    emit,
    snapshot,
    map,
    press,
    filterFirst,
    disconnect: () =>
      act(() => {
        events.emit("connection", "disconnected");
      }),
  };
}

test("mapa, contador y lista comparten el filtro y recuperan las posiciones más recientes", async () => {
  const { first, second, emit, map, press } = await openFleet();
  await press("Ver unidades · 2");
  await press("Micro 7 · moviendo");
  await press("Seguir este micro");
  expect(map().units.map((u) => u.microId)).toEqual([7]);
  expect(screen.queryByText("Micro 8 · moviendo")).toBeNull();
  expect(screen.getByRole("button", { name: "Ver unidades · 1" })).toBeTruthy();
  await emit("micro:position", {
    ...first,
    lat: -18.01,
    lastSeen: first.lastSeen + 5000,
  });
  await emit("micro:position", {
    ...second,
    lat: -18.02,
    lastSeen: second.lastSeen + 5000,
  });
  expect(map().units.map((u) => u.lat)).toEqual([-18.01]);
  await press("Ver unidades · 1");
  await press("Micro 7 · moviendo");
  expect(map().target?.latitude).toBe(-18.01);
  await press("Cerrar ficha del micro");
  await press("Ver unidades · 1");
  expect(screen.getByText("Filtro activo · Micro 7")).toBeTruthy();
  await press("Ver todos los micros");
  expect(map().units.map((u) => u.lat)).toEqual([-18.01, -18.02]);
  expect(screen.getByText("Micro 8 · moviendo")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Ver unidades · 2" })).toBeTruthy();
});

test("seleccionar y quitar otra ruta conserva el primer trazado y su sala", async () => {
  const { map } = await openFleet();
  const line = { type: "LineString" as const, coordinates: [[-70.25, -18.01], [-70.24, -18.02]] as [number, number][] };
  jest.mocked(loadRouteDetail).mockImplementation(async (id) => ({ ok: true, data: {
    id, nombre_ruta: `Ruta ${id}`, empresa_id: 1, activo: true, trazado_ruta: line,
  } }));
  await fireEvent.press(screen.getByLabelText("Seleccionar Ruta 17"));
  await waitFor(() => expect(map().lines?.map((item) => item.id)).toContain(17));
  expect(jest.mocked(socketClient.subscribe)).toHaveBeenCalledWith(17);
  await fireEvent.press(screen.getByLabelText("Quitar Ruta 17"));
  await waitFor(() => expect(map().lines?.map((item) => item.id)).not.toContain(17));
  expect(screen.getByLabelText("Quitar Ruta 16")).toBeTruthy();
});

test("la referencia pendiente sobrevive al diálogo del sistema y centra la cámara al volver", async () => {
  jest
    .mocked(Location.requestForegroundPermissionsAsync)
    .mockResolvedValue({ granted: true } as never);
  jest.mocked(Location.hasServicesEnabledAsync).mockResolvedValue(true);
  let finish!: (v: unknown) => void;
  jest.mocked(Location.getCurrentPositionAsync).mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = resolve as never;
      }),
  );
  const { view, map } = await openFleet();
  await fireEvent.press(
    screen.getByLabelText("Usar mi ubicación para estimar la llegada"),
  );
  await view.rerender(<PassengerLiveScreen active={false} />);
  await act(async () =>
    finish({ coords: { latitude: -18.013, longitude: -70.24 } }),
  );
  jest.mocked(Location.getCurrentPositionAsync).mockResolvedValueOnce({
    timestamp: Date.now(), coords: { latitude: -18.013, longitude: -70.24, accuracy: 20 },
  } as never);
  await view.rerender(<PassengerLiveScreen active />);
  await waitFor(() => expect(map().location).toEqual({ latitude: -18.013, longitude: -70.24 }));
  expect(map().location).toEqual({ latitude: -18.013, longitude: -70.24 });
  expect(map().target).toEqual(map().location);
  await fireEvent.press(screen.getByLabelText("Seleccionar Ruta 17"));
  expect(map().location).toEqual({ latitude: -18.013, longitude: -70.24 });
});

test("la ficha retira la llegada confirmada cuando la señal envejece", async () => {
  const { first, map, snapshot } = await openFleet();
  jest.mocked(Location.requestForegroundPermissionsAsync)
    .mockResolvedValueOnce({ granted: false } as never)
    .mockResolvedValueOnce({ granted: true } as never);
  jest.mocked(Location.hasServicesEnabledAsync).mockResolvedValue(true);
  jest.mocked(Location.getCurrentPositionAsync).mockResolvedValueOnce({
    timestamp: Date.now(), coords: { latitude: -18.013, longitude: -70.24, accuracy: 20 },
  } as never);
  jest.mocked(socketClient.requestEta).mockResolvedValueOnce({
    ok: true, data: { microId: first.microId, etaSeconds: 110, estimated: true },
  });
  const locate = () => fireEvent.press(screen.getByLabelText("Usar mi ubicación para estimar la llegada"));
  await locate();
  expect(screen.getByText(/Permiso de ubicación denegado/)).toBeTruthy();
  await act(() => map().onSelect(first.microId));
  expect(screen.getByText("Llegada no disponible")).toBeTruthy();
  expect(socketClient.requestEta).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("button", { name: "Cerrar ficha del micro" }));
  await locate();
  await act(() => map().onSelect(first.microId));
  expect(await screen.findByText("Llega en 2 min")).toBeTruthy();
  await snapshot([{ ...first, lastSeen: Date.now() - 120000 }]);
  expect(screen.getByText(/Ubicación no reciente/)).toBeTruthy();
  expect(screen.getByText("Llegada no disponible")).toBeTruthy();
  expect(socketClient.requestEta).toHaveBeenCalledTimes(1);
});

test("perder Premium y cambiar de línea descartan la activación de cercanía", async () => {
  jest
    .mocked(Location.requestForegroundPermissionsAsync)
    .mockResolvedValue({ granted: true } as never);
  jest.mocked(Location.hasServicesEnabledAsync).mockResolvedValue(true);
  jest
    .mocked(Location.getCurrentPositionAsync)
    .mockResolvedValue({
      timestamp: Date.now(), coords: { latitude: -18.013, longitude: -70.24, accuracy: 20 },
    } as never);
  const screenFor = (premium: boolean) => (
    <PassengerLiveScreen
      active
      trackingAccess={(renderRoute) => renderRoute(premium)}
    />
  );
  const { view } = await openFleet(screenFor(true));
  await fireEvent.press(screen.getByRole("button", { name: "Alerta de cercanía" }));
  await fireEvent.press(
    screen.getByLabelText("Usar mi ubicación para estimar la llegada"),
  );
  await fireEvent.press(screen.getByText("Avisarme a 200 m"));
  expect(screen.getByText(/Alerta activa a 200/)).toBeTruthy();
  await view.rerender(screenFor(false));
  expect(screen.queryByText(/Alerta activa/)).toBeNull();
  await view.rerender(screenFor(true));
  await fireEvent.press(screen.getByRole("button", { name: "Alerta de cercanía" }));
  expect(screen.getByText("Avisarme a 200 m")).toBeTruthy();
  await fireEvent.press(screen.getByText("Avisarme a 500 m"));
  await fireEvent.press(screen.getByLabelText("Seleccionar Ruta 17"));
  expect(screen.queryByText(/Alerta activa/)).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Alerta de cercanía" }));
  expect(
    await screen.findByText("Avisarme a 200 m"),
  ).toBeTruthy();
});

test("la señal antigua y la reconexión conservan el filtro hasta confirmar una retirada", async () => {
  const { first, second, emit, snapshot, map, filterFirst, disconnect } =
    await openFleet();
  await filterFirst();
  await emit("micro:offline", { microId: 7, lastSeen: first.lastSeen });
  expect(map().units.map((u) => u.status)).toEqual(["desconectado"]);
  await disconnect();
  expect(map().units).toEqual([]);
  await snapshot([first, second]);
  expect(map().units.map((u) => u.microId)).toEqual([7]);
  await disconnect();
  await snapshot([second]);
  expect(screen.queryByText("Filtro activo · Micro 7")).toBeNull();
  expect(map().units.map((u) => u.microId)).toEqual([8]);
  await snapshot([first, second]);
  await filterFirst();
  await act(() => map().onSelect(7));
  await emit("micro:stopped", { microId: 7 });
  expect(map().units.map((u) => u.microId)).toEqual([8]);
  expect(screen.queryByText("Cerrar ficha del micro")).toBeNull();
  await snapshot([first]);
  await filterFirst();
  await emit("micro:stopped", { microId: 7 });
  await fireEvent.press(screen.getByRole("button", { name: "Ver unidades · 0" }));
  expect(
    screen.getByText("Esta línea no tiene micros reportados."),
  ).toBeTruthy();
});

test("cambiar de línea y regresar restablece todos los micros", async () => {
  const { first, second, snapshot, filterFirst, map } = await openFleet();
  await filterFirst();
  await fireEvent.press(screen.getByLabelText("Seleccionar Ruta 17"));
  await snapshot([{ ...second, rutaId: 17, microId: 9 }], 17);
  expect(map().units.map((u) => u.microId)).toEqual([9]);
  await fireEvent.press(screen.getByLabelText("Quitar Ruta 17"));
  await snapshot([first, second]);
  expect(map().units.map((u) => u.microId)).toEqual([7, 8]);
});

test("pasar de tres micros a dos retira la ficha y rechaza posiciones fuera de la instantánea", async () => {
  const { first, second, snapshot, map, emit } = await openFleet();
  const third = { ...first, microId: 9 };
  await snapshot([first, second, third]);
  await act(() => map().onSelect(9));
  expect(screen.getByText(/Ruta L · Micro 9/)).toBeTruthy();
  await snapshot([first, second]);
  await emit("micro:position", { ...third, lastSeen: third.lastSeen + 100 });
  expect(map().units.map((unit) => unit.microId)).toEqual([7, 8]);
  expect(screen.queryByText(/Ruta L · Micro 9/)).toBeNull();
  expect(screen.getByRole("button", { name: "Ver unidades · 2" })).toBeTruthy();
});

test("un nuevo acceso del mismo rol limpia la selección y deja de escuchar la sala anterior", async () => {
  useSession.setState({ role: "pasajero", name: "Alex", generation: 1 });
  const { first, snapshot, map, filterFirst } = await openFleet(
    <PassengerRoute />,
  );
  await filterFirst();
  expect(map().units).toHaveLength(1);
  await act(() => useSession.setState({ generation: 2 }));
  expect(screen.queryByText("Filtro activo · Micro 7")).toBeNull();
  await snapshot([first]);
  expect(map().units).toEqual([]);
});
