import { act, fireEvent, render, screen } from "@testing-library/react-native";
import TripPlannerScreen from "../src/app/trip-planner";
import { searchPlaces } from "../src/features/passenger/services/placeSearch";
import { searchTrip, type TripAlternative } from "../src/features/passenger/services/tripPlanner";

jest.mock("expo-router", () => ({ router: { replace: jest.fn(), push: jest.fn() }, useIsFocused: () => true }));
jest.mock("expo-location", () => ({ getForegroundPermissionsAsync: jest.fn(), reverseGeocodeAsync: jest.fn() }));
jest.mock("../src/features/auth/components/AccountActions", () => ({ AccountActions: () => null }));
jest.mock("../src/features/passenger/components/TripPlannerMap", () => ({ TripPlannerMap: () => null }));
jest.mock("../src/features/passenger/services/placeSearch", () => ({ searchPlaces: jest.fn() }));
jest.mock("../src/features/passenger/services/tripPlanner", () => ({
  ...jest.requireActual("../src/features/passenger/services/tripPlanner"),
  searchTrip: jest.fn(),
}));
jest.mock("../src/store/passengerFleet", () => ({
  createPassengerFleet: () => ({ store: { subscribe: () => () => undefined }, start: () => () => undefined }),
}));

const alternative = (id: number, code: string, clasificacion: TripAlternative["clasificacion"] = "otra"): TripAlternative => ({
  ruta_id: id, nombre_ruta: `Ruta ${code} Larga`, codigo_ruta: code,
  colores: { principal: "#D32F2F", secundario: null, adicional: null, verificado: false },
  sentido: "trazado_registrado", abordaje: { lat: -18.01, lng: -70.25 }, descenso: { lat: -18.01, lng: -70.24 },
  caminar_origen_m: 40, caminar_destino_m: 70, caminata_total_m: 110, caminata_min_aprox: 2,
  distancia_micro_m: 1000 + id, tiempo_viaje_min: null,
  segmento: { type: "LineString", coordinates: [[-70.25, -18.01], [-70.24, -18.01]] },
  precision: { caminata: "linea_recta_aproximada", abordaje: "punto_sugerido_no_paradero", sentido: "solo_trazado_registrado", tiempo: "no_disponible" },
  clasificacion, micros_reportando: 0,
});

const wait = (ms: number) => act(async () => { await new Promise((resolve) => setTimeout(resolve, ms)); });

async function chooseBoth() {
  jest.mocked(searchPlaces).mockImplementation(async (query) => [{
    id: query, title: query, detail: "Tacna",
    point: query === "origen" ? { lat: -18.011, lng: -70.251 } : { lat: -18.012, lng: -70.239 },
  }]);
  for (const [label, text] of [["Desde", "origen"], ["Hasta", "destino"]] as const) {
    await fireEvent(screen.getByLabelText(label), "focus");
    await fireEvent.changeText(screen.getByLabelText(label), text);
    await wait(750);
    await fireEvent.press(screen.getByRole("button", { name: `Elegir ${text}` }));
  }
}

async function search(alternatives: TripAlternative[]) {
  jest.mocked(searchTrip).mockResolvedValue({ ok: true, data: { alternativas: alternatives, radio_busqueda_m: 250, mensaje: null } });
  await render(<TripPlannerScreen />);
  await chooseBoth();
  await fireEvent.press(screen.getByRole("button", { name: "Buscar rutas" }));
  await wait(0);
}

afterEach(() => jest.clearAllMocks());

test("con más de dos alternativas muestra solo las dos mejores en el orden del motor", async () => {
  await search([alternative(1, "101", "recomendada"), alternative(2, "1", "menos_caminata"), alternative(3, "7")]);
  expect(screen.getByText("Recomendada · Ruta 101")).toBeTruthy();
  expect(screen.getByText("Ruta 1")).toBeTruthy();
  expect(screen.queryByText("Ruta 7")).toBeNull();
});

test("con una sola alternativa razonable no agrega relleno", async () => {
  await search([alternative(1, "101", "recomendada")]);
  expect(screen.getByText("Recomendada · Ruta 101")).toBeTruthy();
  expect(screen.getAllByText(/en micro$/)).toHaveLength(1);
});

test("tras buscar se contrae el planificador y se oculta el botón Buscar rutas", async () => {
  await search([alternative(1, "101", "recomendada")]);
  expect(screen.getByRole("button", { name: "Modificar origen y destino" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Buscar rutas" })).toBeNull();
  expect(screen.queryByText("Planifica tu viaje")).toBeNull();
});

test("las alternativas se pueden ocultar y recuperar con un control compacto", async () => {
  await search([alternative(1, "101", "recomendada"), alternative(2, "1")]);
  await fireEvent.press(screen.getByRole("button", { name: "Ocultar opciones" }));
  expect(screen.queryByText("Ruta 1")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Ver opciones encontradas" }));
  expect(screen.getByText("Ruta 1")).toBeTruthy();
});

test("expandir permite modificar, volver a las opciones y volver a buscar si cambia un punto", async () => {
  await search([alternative(1, "101", "recomendada")]);
  await fireEvent.press(screen.getByRole("button", { name: "Modificar origen y destino" }));
  expect(screen.getByLabelText("Desde")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Volver a las opciones" }));
  expect(screen.getByRole("button", { name: "Modificar origen y destino" })).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Modificar origen y destino" }));
  await fireEvent.changeText(screen.getByLabelText("Hasta"), "otro lugar");
  expect(screen.getByRole("button", { name: "Buscar rutas" })).toBeTruthy();
  expect(jest.mocked(searchTrip)).toHaveBeenCalledTimes(1);
});

test("cambiar de alternativa no repite la consulta al motor", async () => {
  await search([alternative(1, "101", "recomendada"), alternative(2, "1")]);
  await fireEvent.press(screen.getByText("Ruta 1"));
  expect(jest.mocked(searchTrip)).toHaveBeenCalledTimes(1);
});
