# Fase 5.3 · Seguimiento múltiple por línea

**Rama móvil:** `feature/movil-fase-5-3-seguimiento-multiple`. El PR #12 del backend incorporó el seguimiento por plan en `develop` (commit `6e8ea16`). La app ya consume ese contrato. [Cambio del backend](https://github.com/tuChaski/go-tacna-backend/pull/12)

## Contrato verificado

| Operación | Comportamiento |
| --- | --- |
| Consultar el permiso | `GET /api/v1/pasajero/tiempo-real/acceso` devuelve `data.plan` y `data.max_micros`. Core devuelve gratuito y 2, o Premium y null. Comprueba el estado y las fechas de la suscripción y que su plan esté activo y marcado como Premium. El permiso efectivo gratuito también cubre el vencimiento o cancelación. |
| Conectar al socket | La app envía el token del pasajero en `handshake.auth.token`. El invitado conecta sin token. Node revalida el acceso periódicamente y aplica dos unidades cuando no puede acreditar Premium. |
| Seleccionar una línea | `route:joined` contiene el conjunto autorizado. Para gratuito, el servidor conserva las unidades aún activas y completa hasta dos por ID ascendente. Para Premium incluye todas las activas. Cuando cambia el conjunto envía otra instantánea. |
| Actualizar y retirar | El servidor filtra posición, pérdida de señal, fin de recorrido y acceso a ETA. El móvil reemplaza el conjunto con cada instantánea y aplica posiciones solo a unidades incluidas. |

## Integración móvil

- El mapa, lista, contador y ficha comparten la flota autorizada. Al retirar un micro se descartan su ficha, filtro y punto de enfoque. La cuenta y el rol delimitan el ciclo de vida del mapa.
- Cambiar de identidad cancela las consultas ETA pendientes y descarta el transporte anterior. Una reconexión usa el permiso de la sesión correspondiente.
- La pantalla consulta periódicamente el permiso de Core mientras la línea está abierta. Si la consulta falla, informa que el plan está sin confirmar. El texto del plan nunca concede acceso a una unidad.
- Las alertas de cercanía y el aforo se mantienen en la Fase 5.4.

## Pruebas

| Entorno | Evidencia |
| --- | --- |
| Automatización móvil | 32 pruebas smoke y 55 pruebas Jest aprobadas. Se comprueban cambio de identidad, credencial del handshake, invitado, error de red, mensajes de ambos planes, retirada de ficha al pasar de tres unidades a dos y descarte de una posición tardía. |
| Backend | Pasó la prueba T034 del repositorio actualizado para tres micros, reemplazo, vencimiento y reconexión. |
| Integración aislada | Se conectaron el cliente y almacén móviles al manejador Socket.IO real de Node con tres unidades en memoria y un verificador de permiso controlado. Invitado y gratuito recibieron dos, Premium recibió tres. Una baja, un alta y la pérdida de Premium actualizaron correctamente el conjunto. |
| Gateway local | La API pública de rutas respondió 200 y la consulta privada sin sesión devolvió 401. Una cuenta pasajera del entorno obtuvo 200 con permiso gratuito. Las instantáneas de las diez líneas consultadas mostraron una unidad visible en la línea 16 y cero en las otras nueve. |
| Expo | Metro sirvió el paquete Android con HTTP 200 en el puerto 8103. En el emulador Pixel_10a con Expo Go 58.0.6 se abrió la línea Viñani - La Cultura en modo invitado y luego con el pasajero gratuito del gateway. Ambos mostraron el micro 16 y «Ver unidades · 1», cada uno con su aviso de acceso. |

## Prueba visual con tres unidades

En el mismo Pixel_10a se abrió una segunda sesión de Expo Go con API de prueba aislada y el manejador Socket.IO del backend actualizado. En la línea QA 53, Premium mostró los marcadores 71, 72 y 73 y «Ver unidades · 3». Al cambiar el permiso de prueba a gratuito, sin recargar el mapa, desapareció el 73, el contador bajó a dos y el aviso cambió a «Plan gratuito · Hasta dos micros por línea». Estas unidades y permisos solo existieron en el entorno de prueba.

## Pendiente de aceptación en desarrollo

Comparar en Android una cuenta gratuita y una Premium vigente sobre una línea de desarrollo con al menos tres micros transmitiendo a la vez. Registrar IDs visibles en ambas cuentas y el resultado al reconectar. El escenario controlado anterior verifica la integración técnica y queda identificado por separado de la prueba visual con cuentas del entorno.
