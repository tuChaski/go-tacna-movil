import { separateSharedSegments, type VisualLine } from "../src/utils/mapSeparation";
import { routeHalo, routeIdentity, routeTitle } from "../src/features/passenger/routeIdentity";

const segment = [
  { latitude: -18, longitude: -70.25 },
  { latitude: -18, longitude: -70.2495 },
  { latitude: -18, longitude: -70.249 },
];
const line = (id: number, coordinates = segment): VisualLine => ({ id, code: String(id), color: "#D32F2F", coordinates });

test("separa dos y tres rutas coincidentes sin alterar la geometría original", () => {
  const input = [line(1), line(2), line(3)];
  const original = JSON.stringify(input);
  const output = separateSharedSegments(input, 0.8);
  const latitudes = output.map((item) => item.coordinates[1].latitude);
  expect(new Set(latitudes).size).toBe(3);
  expect(latitudes[0]).toBeLessThan(latitudes[1]);
  expect(latitudes[1]).toBeLessThan(latitudes[2]);
  expect(JSON.stringify(input)).toBe(original);
});

test("no mueve rutas independientes y adapta la separación al zoom", () => {
  const separate = line(4, segment.map((point) => ({ ...point, latitude: point.latitude + 0.0003 })));
  const first = separateSharedSegments([line(1), line(2), separate], 0.5);
  const zoomedOut = separateSharedSegments([line(1), line(2), separate], 1);
  expect(first[2].coordinates).toEqual(separate.coordinates);
  const narrow = Math.abs(first[0].coordinates[1].latitude - first[1].coordinates[1].latitude);
  const wide = Math.abs(zoomedOut[0].coordinates[1].latitude - zoomedOut[1].coordinates[1].latitude);
  expect(wide).toBeGreaterThan(narrow);
});

test("el rumbo inverso de dos trazados documentados mantiene ambos visibles", () => {
  const result = separateSharedSegments([line(1), line(2, [...segment].reverse())], 1);
  expect(result[0].coordinates[1].latitude).not.toBe(result[1].coordinates[1].latitude);
});

test("la identidad usa el código público y distingue referencias de colores", () => {
  expect(routeIdentity("Ruta 16 Gregorio Albarracín")).toMatchObject({ code: "16", primary: "#218C45", source: "observacion", verified: false });
  expect(routeIdentity("Ruta 101")).toMatchObject({ primary: "#D32F2F", secondary: "#FACC15", additional: "#2563EB" });
  expect(routeIdentity("Ruta 102")).toMatchObject({ primary: "#256466", source: "json_sin_verificar" });
  expect(routeIdentity("Sin código")).toMatchObject({ primary: "#64748B", source: "desconocido" });
  expect(routeHalo("#B0C2DC")).toBe("#0F294A");
  expect(routeHalo("#D32F2F")).toBe("#FFFFFF");
});

test("reconoce nombres que son solo el código y no confunde nombres descriptivos", () => {
  expect(routeIdentity("13")).toMatchObject({ code: "13", primary: "#F46E4D" });
  expect(routeIdentity("10-b").code).toBe("10");
  expect(routeIdentity("DEMO La Cultura - Centro").code).toBe("?");
  expect(routeIdentity("La Cultura - Paseo Cívico").code).toBe("?");
  expect(routeIdentity("Ruta Centro - Mercado").code).toBe("?");
});

test("el título corto usa el código o, si no existe, el nombre de la ruta", () => {
  expect(routeTitle("13")).toBe("Ruta 13");
  expect(routeTitle("Ruta 101 Gregorio Albarracín")).toBe("Ruta 101");
  expect(routeTitle("DEMO La Cultura - Centro")).toBe("DEMO La Cultura - Centro");
});
