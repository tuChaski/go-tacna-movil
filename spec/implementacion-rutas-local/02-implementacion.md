# Qué se hizo y cómo

## 1. Revisión del JSON
- Cada ruta trae `shortName`, `longName`, `color`, `trips[0].geometry` (lista de `[lon, lat]`) y `stops`.
- Se usa solo el nombre largo y la geometría. Las paradas (6 692) y el color no tienen tabla en el esquema actual y no se cargan.
- La Ruta 12 aparece dos veces con el mismo trazado, así que se carga una sola vez. Quedan 32 rutas.

## 2. Datos
`database/data/flota-rutas-tacna.json` se generó con un script de Node. Guarda `codigo`, `nombre` y `coordenadas` (6 decimales). Pesa 606 KB en vez de 3 MB. No se llama `rutas-tacna.json` porque el `.gitignore` del backend ignora ese nombre.

## 3. Comando `flota:cargar-tacna`
Está en `gotacna-backend-core/routes/console.php`, junto al comando ya existente `rutas:importar-tacna` (que no se modificó).

```
php artisan flota:cargar-tacna                 # vista previa, no cambia nada
php artisan flota:cargar-tacna --apply         # ejecuta
php artisan flota:cargar-tacna --apply --micros-por-ruta=10
```

Con `--apply` hace todo en una transacción (si algo falla se revierte):
1. Borra historial, favoritos, posiciones GPS, asignaciones, micros, rutas, perfiles de conductor y de admin de empresa, empresas, y los usuarios con rol conductor o admin_empresa.
2. Conserva `admin@gotacna.pe`, los pasajeros, los planes y sus suscripciones. Recrea al admin general o al pasajero demo si faltaban.
3. Crea 5 empresas y un administrador por empresa.
4. Crea las rutas (reparto rotativo entre empresas) y guarda el trazado como `geometry(LineString, 4326)` con `Ruta::guardarTrazado`.
5. Por cada ruta crea 10 micros. Cada micro tiene su conductor con usuario, perfil y asignación (el observador de `Micro` registra la asignación en `conductores_micro`).

Para no tardar en bcrypt, se calcula un solo hash por contraseña y se reutiliza en las cuentas de prueba.

## 4. Comandos usados en local
```
docker exec gotacna-local-postgres-1 pg_dump -U postgres -d gotacna_db -Fc > respaldo-local-antes.dump
docker exec gotacna-local-backend-1 php artisan flota:cargar-tacna
docker exec gotacna-local-backend-1 php artisan flota:cargar-tacna --apply
```

## 5. Pruebas
`tests/Feature/CargarFlotaTacnaTest.php`: la vista previa no cambia nada, la carga es repetible y deja cuentas con las contraseñas indicadas, y en producción exige `--force`. Los 6 tests (incluidos los del importador anterior) pasan sus 35 aserciones. PHPUnit solo avisa de que no encuentra `/var/www/html/.env`, que también ocurre en los tests ya existentes.

## 6. Empresas y rutas
| Empresa | Rutas |
|---|---|
| Transportes Caplina S.A.C. | 1, 12, 200, 300, 35, 55, A |
| Empresa de Transportes Jorge Basadre S.A. | 101, 13, 202, 30A, 3A, 6, B |
| Servicios Unidos Tacna S.A.C. | 102, 14, 203, 30B, 3B, 7 |
| Inversiones Morro Sama E.I.R.L. | 10B, 15, 22, 32, 4, 8 |
| Corporación Tarata Bus S.A.C. | 11, 16, 2B, 33, 5, 90 |

## 7. Notas
- Los micros no tienen posiciones GPS. Aparecen en el mapa cuando el conductor inicia el recorrido en la app.
- Se borraron las 2 rutas y empresas demo anteriores y 17 usuarios de flota.
- El `.env` de `go-tacna-infraestructura` no se versiona. Ahí se puso `SEED_DEMO_DATA=false`.
- El servidor público no se tocó.
