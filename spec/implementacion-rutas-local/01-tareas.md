# Tareas

## Análisis
- [x] Revisar el JSON: 33 entradas, 32 rutas únicas (la Ruta 12 está duplicada con trazado idéntico), 26 122 puntos, todos dentro de Tacna
- [x] Revisar el esquema del backend (`rutas`, `micros`, `conductor_perfiles`, claves foráneas)
- [x] Confirmar que la base usada es la local (contenedor `gotacna-local-postgres-1`)

## Preparación
- [x] Rama del backend `feature/rutas-reales-tacna-flota`, creada desde `develop`
- [x] Respaldo de la base local (`respaldo-local-antes.dump`)
- [x] Archivo de datos reducido `database/data/flota-rutas-tacna.json` (32 rutas, 606 KB)

## Implementación
- [x] Comando `php artisan flota:cargar-tacna` (vista previa por defecto, `--apply` para ejecutar)
- [x] Borrado ordenado de datos dependientes (historial, favoritos, posiciones GPS, micros, rutas, empresas, conductores y admins de empresa)
- [x] 5 empresas ficticias y un administrador por empresa
- [x] 32 rutas con su trazado, repartidas entre las empresas
- [x] 10 micros por ruta (320) con placa, y un conductor por micro (320)
- [x] Protección: con `APP_ENV=production` exige `--force`
- [x] Pruebas automáticas `CargarFlotaTacnaTest`
- [x] `SEED_DEMO_DATA=false` en el `.env` local, para que el arranque no vuelva a crear las rutas demo

## Verificación local
- [x] Ejecución real en la base local
- [x] Conteos: 5 empresas, 32 rutas con trazado, 320 micros, 320 conductores, 320 asignaciones
- [x] Inicio de sesión: admin general, admin de empresa (1 y 5), conductores (1 y 320), pasajero
- [x] API `/rutas` y `/rutas/catalogo`: 32 rutas; el admin de la empresa 1 ve solo sus 7
- [x] Flujo del conductor: iniciar recorrido, enviar posición y ver el micro en `/micros/activos`, luego finalizar
- [ ] Revisión visual en el emulador Android y en el panel web de administración (pendiente de que la revises tú)

## Servidor público
- [ ] Pendiente: se hará después de que apruebes lo local (respaldo, vaciado y carga)
