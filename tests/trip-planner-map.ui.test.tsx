import { render, screen } from "@testing-library/react-native";
import { TripPlannerMap } from "../src/features/passenger/components/TripPlannerMap";
import type { TripAlternative } from "../src/features/passenger/services/tripPlanner";

// El mapa nativo no existe en Jest: cada componente expone sus propiedades para inspeccionarlas.
jest.mock("react-native-maps", () => {
  const { View } = require("react-native");
  const MapView = (props: { children?: unknown }) => <View testID="map">{props.children as never}</View>;
  const Marker = (props: { title?: string; children?: unknown }) => <View testID="marker" accessibilityLabel={props.title}>{props.children as never}</View>;
  const Polyline = (props: { lineDashPattern?: number[]; strokeColor: string }) =>
    <View testID={props.lineDashPattern ? "walk-line" : "ride-line"} accessibilityLabel={props.strokeColor} />;
  return { __esModule: true, default: MapView, Marker, Polyline };
});

const alternative: TripAlternative = {
  ruta_id: 1, nombre_ruta: "Ruta 1", codigo_ruta: "1",
  colores: { principal: "#D32F2F", secundario: null, adicional: null, verificado: false },
  sentido: "trazado_registrado", abordaje: { lat: -18.01, lng: -70.25 }, descenso: { lat: -18.01, lng: -70.24 },
  caminar_origen_m: 95, caminar_destino_m: 70, caminata_total_m: 165, caminata_min_aprox: 2,
  distancia_micro_m: 1000, tiempo_viaje_min: null,
  segmento: { type: "LineString", coordinates: [[-70.25, -18.01], [-70.24, -18.01]] },
  precision: { caminata: "linea_recta_aproximada", abordaje: "punto_sugerido_no_paradero", sentido: "solo_trazado_registrado", tiempo: "no_disponible" },
  clasificacion: "recomendada", micros_reportando: 0,
};

test("no dibuja rectas falsas para caminatas aproximadas", async () => {
  await render(<TripPlannerMap fill alternative={alternative} onPick={jest.fn()}
    origin={{ lat: -18.0118, lng: -70.25 }} destination={{ lat: -18.01, lng: -70.2385 }} />);
  expect(screen.queryAllByTestId("walk-line")).toHaveLength(0);
  expect(screen.getAllByTestId("ride-line")).toHaveLength(1);
  expect(screen.getByText("Sube aquí · Ruta 1")).toBeTruthy();
  expect(screen.getByText("Baja aquí")).toBeTruthy();
  expect(screen.getAllByText(/^Camina ~\d+ m$/)).toHaveLength(2);
});

test("no inventa una etapa peatonal cuando origen y abordaje coinciden", async () => {
  await render(<TripPlannerMap fill alternative={alternative} onPick={jest.fn()}
    origin={alternative.abordaje} destination={{ lat: -18.01, lng: -70.2385 }} />);
  expect(screen.queryAllByTestId("walk-line")).toHaveLength(0);
  expect(screen.getAllByText(/^Camina ~\d+ m$/)).toHaveLength(1);
});

test("sin alternativa solo muestra origen y destino", async () => {
  await render(<TripPlannerMap fill onPick={jest.fn()} origin={{ lat: -18.01, lng: -70.25 }} />);
  expect(screen.queryAllByTestId("walk-line")).toHaveLength(0);
  expect(screen.getByText("Origen")).toBeTruthy();
});

test("una caminata corta se dibuja sin etiqueta propia para no tapar los marcadores", async () => {
  await render(<TripPlannerMap fill alternative={alternative} onPick={jest.fn()}
    origin={{ lat: -18.0107, lng: -70.25 }} destination={alternative.descenso} />);
  expect(screen.queryAllByTestId("walk-line")).toHaveLength(0);
  expect(screen.queryAllByText(/^Camina ~\d+ m$/)).toHaveLength(0);
});

test("usa el nombre de la ruta cuando el backend no entrega un código", async () => {
  await render(<TripPlannerMap fill onPick={jest.fn()} alternative={{ ...alternative, codigo_ruta: "?", nombre_ruta: "La Cultura - Centro" }} />);
  expect(screen.getByText("Sube aquí")).toBeTruthy();
  expect(screen.queryByText(/Ruta \?/)).toBeNull();
});

test("dibuja geometrías peatonales recibidas del backend", async () => {
  const walking = { type: "LineString" as const, coordinates: [[-70.25, -18.0118], [-70.249, -18.011], [-70.25, -18.01]] as [number, number][] };
  await render(<TripPlannerMap fill onPick={jest.fn()} origin={{ lat: -18.0118, lng: -70.25 }}
    destination={{ lat: -18.01, lng: -70.2385 }} alternative={{ ...alternative,
      caminata_origen: walking, caminata_destino: walking,
      precision: { ...alternative.precision, caminata: "ruta_peatonal" } }} />);
  expect(screen.getAllByTestId("walk-line")).toHaveLength(4);
  expect(screen.getAllByText(/^Camina \d+ m$/)).toHaveLength(1);
});
