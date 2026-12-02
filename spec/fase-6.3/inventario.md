# Inventario de calidad · Fase 6.3

Base móvil: develop `206c66d` (PR #16). Revisión: 01/12/2026. Las observaciones heredadas se vinculan a su registro; no representan ejecuciones nuevas de 6.3.

| Caso / tarea | Versión, entorno y fuente | Resultado y límite |
| --- | --- | --- |
| Acceso y restauración / T062, T101 | Regresión de `tests/navigation-session.ui.test.tsx`, base 206c66d y cambio de 6.3 | Defecto reproducido: el rol aparece mientras ready=false; al pasar a true no se redirige. Dos pruebas fallaron antes y pasan después. Se conserva la navegación en revalidaciones. |
| Ubicación y aislamiento / T063 | [Informe 6.1](../fase-6.1/informe.md), Pixel_10a, Expo Go; pruebas de ubicación e interfaz | Solicitud explícita y descarte al cambiar de línea comprobados. No sustituye ubicación en recorrido físico. |
| Seguimiento y planes / T066, T068 | [Informe 6.2](../fase-6.2/informe.md), Samsung y emulador, backend local | Inicio/envío/fin entre dos instancias comprobado con coordenadas controladas. Comparación gratuita/Premium heredada de 6.1. No acredita cobertura urbana. |
| Reconexión / T066 | Informe 6.2, corte Wi-Fi doméstico | Recuperación automática observada entre 7,7 y 15,2 s desde la orden de restauración. Incluye reconexión de red y captura; no es latencia aislada del cliente. |
| Aviso de cercanía / T068 | Informe 6.2 y regresiones de proximidad | Aviso visual y tono anterior breve confirmados. Tono ampliado de 1,5 s pendiente de escucha humana. |
| Batería / T105 | [CSV físico](../fase-6.2/mediciones/ensayo-local-2026-12-01.csv), Samsung, Wi-Fi y ADB por red | 21 muestras, 1206 s de reloj de registro, 75→73 %, ninguna muestra cargando y 21 en primer plano. No extrapolar a una hora. |
| Cierre del registrador | `scripts/measure-android.ps1`, emulador, diagnóstico de 6.3 | Marcador .stop: proceso Completed, CSV generado y timeout original 2147483647 restaurado. No es medición física de consumo. |
| Acceso nativo y reapertura / T062, T101 | Pixel_10a, Expo Go, Metro 8111 y adb reverse, ejecución 6.3 | Login y sesión persistida comprobados para pasajero y conductor. Tras cierre forzado fue necesario repetir el enlace para recuperar la app; apertura en un único intento pendiente de investigación. No se inició un recorrido. |
| TalkBack y usabilidad / T074, T103 | Informe y tareas 6.1 | Activación y selección comprobadas previamente. Lectura auditiva, foco tras cerrar ficha y evaluación con participantes pendientes. |
| Campo / T073, T104, T105 | [Registro 6.2](../fase-6.2/registro-campo.md) | Trayecto físico, rumbo visible, una hora y bytes atribuibles a la app pendientes. |

## Correcciones documentales

La auditoría encontró una última fila del CSV a las 20:17:43 UTC. La documentación anterior terminaba en la fila precedente. Se corrigieron informe, tareas, registro de campo y especificación 6.3 a 21 muestras y 20 min 6 s. Los tiempos UTC de la primera y última muestra difieren aproximadamente 1205,36 s; `elapsed_seconds=1206` incluye el arranque del registrador. El CSV original se conserva íntegro.

## Inventario inicial para 6.3.1

Estos puntos son escenarios de revisión visual; no se presentan como defectos ya reproducidos.

| Flujo | Revisión y aceptación propuesta |
| --- | --- |
| Bienvenida, acceso y recuperación | Jerarquía, espaciado, teclado, errores y textos ampliados; acciones principales visibles y lectura accesible. |
| Pasajero | Búsqueda y selector de línea sin cortes, área útil de mapa, ficha y botones con estados claros; conservar regla de tres toques. |
| Favoritos y cuenta | Consistencia de tarjetas, navegación, vacíos y confirmaciones; aislamiento por sesión. |
| Conductor | Prioridad de inicio/fin, GPS/red/envío, confirmación y legibilidad con texto ampliado; evitar acciones accidentales. |
| Alertas y desconexión | Contraste, foco, recuperación y lenguaje uniforme; distinguir datos recientes y caché. |

Al especificar 6.3.1 se revisarán Figma y capturas actuales con tamaños de pantalla y resultados por caso. Esta lista no reemplaza esa revisión.

## Condiciones de 6.4

Definir servidor HTTPS y WebSocket accesibles fuera de la LAN, confirmar correo real de recuperación, ejecutar aceptación pendiente y revisar configuración de entrega. Distribución y builds requieren el alcance de 6.4; en 6.3 solo se usa Expo Go mediante `npx expo start`.

Reproducir la apertura desde launcher/enlace tras cierre completo y verificarla en la entrega final. El ensayo ADB/Expo Go necesitó una segunda apertura y no permite atribuir el comportamiento al código móvil ni dar por aprobado un arranque en un único intento.
