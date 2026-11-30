# Informe de la Fase 5.2 · Mis favoritos

**30 de noviembre de 2026 · Rama `feature/movil-fase-5-2-favoritos`**

## Entrega móvil

El invitado conserva acceso al mapa y puede iniciar sesión desde la acción de guardar. El pasajero puede guardar o quitar la línea seleccionada y el micro de la ficha. Desde «Mi cuenta» → «Mis favoritos» consulta la lista y elimina elementos aunque el micro ya no transmita. La lista muestra el nombre de la ruta cuando Core lo incluye y el identificador del micro. La disponibilidad, ubicación y ETA siguen consultándose en el mapa.

Las tres vistas comparten una lista en memoria que se recupera desde Core y se limpia al salir de la cuenta. El cliente recorre la paginación, valida las respuestas y elimina usando el identificador del favorito. Mientras hay una escritura en curso bloquea nuevas pulsaciones. Si se pierde la respuesta, pide actualizar y consulta la lista antes de permitir otra escritura. El token permanece dentro del servicio de sesión.

## Pruebas y evidencia

| Comprobación | Resultado |
| --- | --- |
| Gateway local, dos cuentas de pasajero creadas para la prueba | Guardar ruta 16 y micro 16 devolvió 201. Repetir el alta de ruta devolvió 200 y el mismo ID. |
| Aislamiento y persistencia | La segunda cuenta recibió una lista vacía y 404 al intentar eliminar el favorito ajeno. Tras salir y volver a entrar, la primera recuperó su ruta en la segunda página con `per_page=1`. |
| Baja independiente | Quitar la ruta conservó el micro. Quitar el micro dejó la lista vacía. Se cerraron ambas sesiones. Las dos cuentas de prueba permanecen en desarrollo. |
| Error de red y concurrencia | Jest simuló una respuesta perdida tras guardar. El botón mostró el error y recuperó el estado mediante GET, sin repetir el alta. También se probaron doble pulsación, respuesta tardía al cambiar de cuenta, paginación y rechazo 403. |
| Automatización | TypeScript y lint aprobados. 31 pruebas de servicios y 49 pruebas Jest aprobadas. |
| Expo Go | `npx expo start --port 8102` inició Metro. El manifiesto y el paquete Android estuvieron disponibles. ADB detectó emulator-5554, pero Android devolvió `Failure calling service activity: Broken pipe (32)` al intentar abrir Expo Go. |

## Pendientes de cierre

- En un Android físico, iniciar sesión como pasajero, guardar una ruta y un micro, salir, volver a entrar, abrir «Mis favoritos» y quitar uno. Comprobar que el otro sigue visible tras reabrir la pantalla.
- En desarrollo, el gateway permitió guardar a un pasajero recién registrado. La app respeta la autorización del servidor. Queda por acordar con el equipo si el producto exigirá Premium y qué issue cubrirá la integración móvil.
- El [OpenAPI de develop](https://github.com/tuChaski/go-tacna-docs/blob/develop/contratos/openapi.yaml) aún omite las operaciones de favoritos. La implementación se contrastó con el controlador, el recurso y el gateway de desarrollo.
