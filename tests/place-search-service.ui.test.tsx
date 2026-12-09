import { searchPlaces } from "../src/features/passenger/services/placeSearch";

const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; });

test("consulta Tacna y presenta nombres y distancias de lugares reales", async () => {
  const request = jest.fn(async () => ({ ok: true, json: async () => ({ features: [
    { geometry: { coordinates: [-70.253, -18.014] }, properties: { osm_id: 1, name: "Plaza Zela", city: "Tacna" } },
    { geometry: { coordinates: [-77.0, -12.0] }, properties: { osm_id: 2, name: "Fuera de Tacna" } },
  ] }) })) as unknown as typeof fetch;
  global.fetch = request;
  const places = await searchPlaces("plaza zela", { lat: -18.014256, lng: -70.253729 });
  expect(places).toHaveLength(1);
  expect(places[0]).toMatchObject({ title: "Plaza Zela", detail: "Tacna", point: { lat: -18.014, lng: -70.253 } });
  const url = String(jest.mocked(request).mock.calls[0][0]);
  expect(url).toContain("q=plaza+zela");
  expect(url).toContain("bbox=");
  expect(url).toContain("lat=-18.01");
  expect(url).toContain("lon=-70.25");
});
