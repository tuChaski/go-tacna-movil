# Registro de campo · Fase 6.2

**Estado inicial.** Pendiente de ejecución con teléfonos físicos. El usuario dispone actualmente de emulador y Wi-Fi doméstica.

## Identificación del ensayo

| Campo | Valor a completar antes de iniciar |
| --- | --- |
| Fecha, hora y zona horaria | Pendiente |
| Ruta y micro | Pendiente |
| Participantes y funciones | Conductor y observador pendientes de confirmar |
| Commit móvil y versión backend desplegada | Pendiente de fijar al ejecutar |
| URLs REST y Socket.IO | Confirmar acceso desde ambas redes |
| Conductor Android, modelo y Expo Go | Pendiente |
| Pasajero Android, modelo y Expo Go | Pendiente |
| Proveedores y tipo de red | Pendiente |
| Método para sincronizar relojes | Pendiente |
| Objetivos contractuales de latencia y consumo | Contrastar requisitos antes de calificar el resultado |

## Contadores por teléfono

| Dato | Conductor | Pasajero |
| --- | --- | --- |
| Hora inicial y final | Pendiente | Pendiente |
| Duración efectiva | Pendiente | Pendiente |
| Batería inicial y final, porcentaje | Pendiente | Pendiente |
| Diferencia, puntos porcentuales | Pendiente | Pendiente |
| Datos iniciales y finales, bytes o MB | Pendiente | Pendiente |
| Diferencia y unidad | Pendiente | Pendiente |
| Fuente y alcance del contador de datos | Pendiente | Pendiente |
| Brillo, pantalla visible y modo de ahorro | Pendiente | Pendiente |
| Carga conectada e interrupciones | Pendiente | Pendiente |

Calcular consumo como valor final menos inicial para datos, e inicial menos final para batería. Si el contador se reinicia, la red cambia o el equipo se carga, registrar el incidente antes de interpretar la diferencia. Cargar previamente el bundle y anotar si el intervalo incluye mapas, tráfico de Metro o cualquier otro proyecto abierto en Expo Go.

## Registro de eventos

| Hora | Equipo y red | Ruta/micro | Acción | Señal, distancia y ETA | Resultado | Evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| Pendiente | | | Inicio | | | |
| Pendiente | | | Observación periódica | | | |
| Pendiente | | | Fin del recorrido | | | |

## Muestras de latencia

| Micro y reporte | Timestamp del reporte | Hora de recepción | Diferencia en ms | Desfase de relojes conocido | Método y limitación |
| --- | --- | --- | --- | --- | --- |
| Pendiente | | | | | |

La antigüedad de la última posición incluye la espera desde que se generó ese reporte. Para medir transporte, identificar el mismo reporte en origen y recepción. Presentar resolución y desfase de relojes junto con cada resultado.

## Incidentes y recuperación

| Inicio | Retorno de red | Flota recuperada | Duración sin red | Recuperación de app | Acción y resultado |
| --- | --- | --- | --- | --- | --- |
| Pendiente | | | | | |

## Aceptación heredada

| Comprobación | Observador | Equipo | Resultado y evidencia |
| --- | --- | --- | --- |
| Sonido del aviso, confirmación y reactivación | Pendiente | | |
| Lectura y foco de TalkBack | Pendiente | | |
| Rumbo visible durante el movimiento | Pendiente | | |
| Comprensión del recorrido y acciones | Pendiente | | |

## Cierre

Registrar duración real, datos incompletos, fallos reproducidos y tareas para 6.3. Conservar pendiente el ensayo de una hora si la sesión se interrumpe antes de completarlo. Las observaciones de emulador se documentan en el informe como preparación local.

## Ensayo local previo

Se comprobó conductor en emulador y pasajero en Samsung SM-A556E. Inicio y posiciones desde la app del conductor incorporaron el micro QA 20 al teléfono, y el fin confirmado lo retiró de la lista. Coordenadas del emulador controladas; esta sesión carece de una medición de recorrido físico de 60 minutos. Consultar informe.md para las condiciones.

## Incidente local controlado

Corte Wi-Fi de Samsung de 15 s por órdenes ADB, con datos móviles habilitados. Estado offline visible. A los seis segundos de restaurar Wi-Fi persistía el error. Reintentar recuperó contador dos y micro 20 sin duplicación. Finalizar desde el conductor dejó contador uno. Esta observación no mide cobertura física durante un trayecto.

## Recuperación automática local

Segundo corte controlado de Wi-Fi de diez segundos. Sin pulsar Reintentar: offline a 7,7 s y contador uno a 15,2 y 22,8 s desde la orden de restauración. Intervalo observado de recuperación (7,7; 15,2] s, con limitación de muestreo y reconexión de red incluidas.

## Resultado parcial del Samsung

El registro de batería físico del 01/12/2026 duró 19 min 5,7 s y terminó por indicación del usuario. De 75 % a 73 %, sin carga y con la app visible en las 20 muestras. Consultar mediciones/ensayo-local-2026-12-01.csv. No se obtuvieron contadores válidos de datos de la app. Pendientes recorrido y sesión de una hora.
