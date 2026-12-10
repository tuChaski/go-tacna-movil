# Credenciales (solo pruebas)

## Fijas
| Rol | Correo | Contraseña |
|---|---|---|
| Administrador general | admin@gotacna.pe | admin123 |
| Pasajero | pasajero@gotacna.pe | pasajero123 |

## Administradores de empresa (contraseña `empresa123`)
| Empresa | Correo |
|---|---|
| Transportes Caplina S.A.C. | admin.empresa@gotacna.pe |
| Empresa de Transportes Jorge Basadre S.A. | empresa2@gotacna.pe |
| Servicios Unidos Tacna S.A.C. | empresa3@gotacna.pe |
| Inversiones Morro Sama E.I.R.L. | empresa4@gotacna.pe |
| Corporación Tarata Bus S.A.C. | empresa5@gotacna.pe |

## Conductores (contraseña `conductor123`)
`conductor1@gotacna.pe` hasta `conductor320@gotacna.pe`. Cada conductor tiene un micro y empresa propios:

| Conductores | Ruta | Placas |
|---|---|---|
| conductor1 – conductor10 | Ruta 1 | V01-001 – V01-010 |
| conductor11 – conductor20 | Ruta 101 | V02-001 – V02-010 |
| ... | ... | ... |
| conductor311 – conductor320 | Ruta B | V32-001 – V32-010 |

Fórmula: la ruta número `r` (orden de `database/data/flota-rutas-tacna.json`, empezando en 1) usa `conductor((r-1)*10+1)` hasta `conductor(r*10)` y placas `V{rr}-001` a `V{rr}-010`.
Ejemplo: `conductor1@gotacna.pe` conduce el micro `V01-001` de la Ruta 1 (Transportes Caplina).
