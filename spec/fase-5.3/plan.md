# Plan de ejecución · Fase 5.3

## 1. Confirmar qué permisos aplica el servidor

Consultar con una cuenta gratuita y otra Premium la suscripción efectiva por el gateway de desarrollo. Core y OpenAPI incluyen `GET mis-suscripciones`. CU-14 también menciona `GET auth/me`. Contrastar los campos que acreditan el plan y su vigencia, la paginación cuando corresponda y el resultado con suscripciones históricas o canceladas. Registrar respuestas anonimizadas y la versión probada.

Usar una misma línea con al menos tres unidades activas para contrastar la instantánea y los eventos posteriores de cada cuenta. Confirmar cómo se autoriza la sala, quién elige las dos unidades gratuitas, qué ocurre si una sale y qué límite recibe el invitado. La existencia de un listado de suscripciones por sí sola no acredita que el canal aplique la regla. Si el servidor carece de una de estas garantías, registrar el caso reproducible en el informe y vincularlo a T034 antes de habilitar la parte afectada.

## 2. Integrar sobre el mapa existente

| Área | Trabajo previsto |
| --- | --- |
| Sesión y servicios | Reutilizar el cliente HTTP y la sesión privada. Validar los campos confirmados y distinguir suscripción vigente, plan gratuito, vencimiento y fallo de consulta. Revalidar al cambiar de sesión o volver a primer plano. |
| Flota y WebSocket | Revisar `src/store/passengerFleet.ts` y `src/services/websocket/socketClient.ts`. Mantener un socket central y una sala por línea seleccionada. Aplicar la misma autorización a la instantánea inicial, actualizaciones, bajas y reconexión. |
| Pantalla del pasajero | En `PassengerLiveScreen`, alimentar mapa, lista, contador, selección y filtro desde la misma flota autorizada. Conservar el acceso a favoritos y el flujo ruta → micro → ubicación. Explicar en español el límite y la pérdida de vigencia. |
| Identidad y navegación | Liberar la sala al salir. Invalidar consultas y posiciones en vuelo al cambiar de línea o cuenta. Revisar la ficha abierta si su micro deja de estar disponible. |

## 3. Verificar y registrar

Ejecutar pruebas de servicios con instantáneas y eventos controlados para altas, bajas, duplicados, pérdida de señal y reconexión. Probar la interfaz con cero, dos y tres o más unidades. Comparar los IDs visibles en mapa, lista y ficha para plan gratuito, Premium y vencido. Verificar que una respuesta Premium tardía no habilite acceso a la siguiente cuenta.

Ejecutar typecheck, lint y las suites smoke y UI. Levantar el proyecto con `npx expo start` y recorrer ambos planes desde Expo Go en Android, con la misma línea. Registrar la versión de la app, dispositivo, cantidad de unidades y resultados en `informe.md` al finalizar. Distinguir observaciones del servidor real de las obtenidas con pruebas controladas.
