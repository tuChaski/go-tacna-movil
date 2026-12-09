const { test } = require('node:test');
const assert = require('node:assert/strict');

process.env.EXPO_PUBLIC_API_BASE_URL = 'http://example.invalid/api/v1';
const calls = [];
global.fetch = async (url) => {
  const path = new URL(url).pathname;
  calls.push(path);
  if (path.endsWith('/rutas/catalogo')) return new Response(JSON.stringify({
    success: true, data: [{ id: 101, nombre_corto: 'Ruta 101' }],
  }), { status: 200 });
  if (path.endsWith('/rutas/101/basica')) return new Response(JSON.stringify({
    success: true, data: { id: 101, empresa_id: 1, nombre_ruta: 'Ruta 101', activo: true },
  }), { status: 200 });
  if (path.endsWith('/rutas/101/trazado')) return new Response(JSON.stringify({
    success: true, data: { id: 101, trazado_ruta: { type: 'LineString', coordinates: [[-70.25, -18.01], [-70.24, -18.02]] } },
  }), { status: 200 });
  return new Response('{}', { status: 404 });
};
const { loadLightCatalog, loadRouteDetail } = require('../.smoke-build/features/passenger/services/lightCatalog');

test('el catálogo es ligero; el detalle se solicita bajo demanda y se reutiliza', async () => {
  const [first, second] = await Promise.all([loadLightCatalog(), loadLightCatalog()]);
  assert.equal(first.ok, true);
  assert.deepEqual(first.data, [{ id: 101, nombre_corto: 'Ruta 101' }]);
  assert.deepEqual(second.data, first.data);
  assert.deepEqual(calls, ['/api/v1/rutas/catalogo']);
  const [detail, duplicate] = await Promise.all([loadRouteDetail(101), loadRouteDetail(101)]);
  assert.equal(detail.ok, true);
  assert.equal(duplicate.ok, true);
  assert.equal(detail.data.trazado_ruta.type, 'LineString');
  assert.equal(calls.filter((path) => path.endsWith('/basica')).length, 1);
  assert.equal(calls.filter((path) => path.endsWith('/trazado')).length, 1);
  await loadRouteDetail(101);
  assert.equal(calls.length, 3);
  const refreshed = await loadLightCatalog(true);
  assert.equal(refreshed.ok, true);
  assert.equal(calls.filter((path) => path.endsWith('/rutas/catalogo')).length, 2);
});
