import { httpClient } from "../src/services/api/httpClient";
import { searchTrip } from "../src/features/passenger/services/tripPlanner";

jest.mock("../src/services/api/httpClient", () => ({ httpClient: { request: jest.fn() } }));

const alternative = {
  ruta_id: 1, nombre_ruta: "Ruta 1", codigo_ruta: "1",
  colores: { principal: "#D32F2F", secundario: null, adicional: null, verificado: false },
  sentido: "trazado_registrado", abordaje: { lat: -18.01, lng: -70.25 },
  descenso: { lat: -18.01, lng: -70.24 }, caminar_origen_m: 40,
  caminar_destino_m: 70, caminata_total_m: 110, caminata_min_aprox: 2,
  distancia_micro_m: 1000, tiempo_viaje_min: null,
  segmento: { type: "LineString", coordinates: [[-70.25, -18.01], [-70.24, -18.01]] },
  precision: { caminata: "linea_recta_aproximada", abordaje: "punto_sugerido_no_paradero",
    sentido: "solo_trazado_registrado", tiempo: "no_disponible" },
  clasificacion: "recomendada", micros_reportando: 0,
};

test("consulta coordenadas y acepta la respuesta del contrato", async () => {
  jest.mocked(httpClient.request).mockImplementation(async (request, validate) => {
    expect(request.path).toContain("origen_lat=-18.01");
    expect(request.path).toContain("destino_lng=-70.24");
    const body = { success: true, data: { alternativas: [alternative], radio_busqueda_m: 250, mensaje: null } };
    expect(validate(body)).toBe(true);
    return { ok: true, data: { data: body, statusCode: 200 } } as never;
  });
  const result = await searchTrip({ lat: -18.01, lng: -70.25 }, { lat: -18.01, lng: -70.24 });
  expect(result.ok).toBe(true);
  if (result.ok) expect(result.data.alternativas[0].ruta_id).toBe(1);
});

test("rechaza una respuesta sin indicador de precisión", async () => {
  jest.mocked(httpClient.request).mockImplementation(async (_request, validate) => {
    const body = { success: true, data: { alternativas: [{ ...alternative, precision: undefined }], radio_busqueda_m: 250, mensaje: null } };
    expect(validate(body)).toBe(false);
    return { ok: false, error: { code: "CONTRACT", message: "Respuesta inválida" } } as never;
  });
  const result = await searchTrip({ lat: -18.01, lng: -70.25 }, { lat: -18.01, lng: -70.24 });
  expect(result.ok).toBe(false);
});
