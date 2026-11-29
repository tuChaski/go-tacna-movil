# Informe · Fase 4.2 · 29/11/2026

La consola autenticada muestra la asignación de Core. El conductor inicia y finaliza el recorrido por HTTP autenticado. La recepción del pasajero sigue usando la sala Socket.IO de la ruta. El recorrido de demostración queda en la galería interna.

## Contrato utilizado

| Acción | Ruta bajo `/api/v1` | Resultado |
| --- | --- | --- |
| Consultar | GET conductor/perfil | Empresa y micro actual con placa, estado y ruta. Si falta la relación se muestra el estado sin asignación. |
| Iniciar | POST conductor/iniciar | Core confirma el estado en_recorrido. |
| Emitir | POST conductor/posicion | Latitud, longitud, fecha de captura y velocidad cuando el sensor la facilita. Un único envío en vuelo. Las lecturas antiguas se descartan. |
| Finalizar | POST conductor/finalizar | Se desactiva la captura. Core confirma sin_conexion. Si la red falla se permite reintentar el cierre con el GPS pausado. |

Al reabrir con un recorrido activo la consola ofrece reanudar el GPS o finalizar. La ubicación se solicita para el primer plano.

## Datos locales para revisión web y móvil

| Empresa | Ruta de prueba | Unidad | Conductor |
| --- | --- | --- | --- |
| Transportes Lomas del Sur S.A.C. (25) | Viñani - La Cultura (16) | Z7A-218 (16) | Elías Salas |
| Transportes Camino del Valle S.A.C. (26) | La Cultura - Paseo Cívico (17) | Z7B-416 (17) | Inés Molina |
| Transportes Lomas del Sur S.A.C. | Sin asignación | Sin unidad | Lucía Ríos |

Se crearon dos cuentas administradoras de empresa. Las altas y asignaciones se hicieron por la API local. Se aplicó exclusivamente la migración existente `2026_11_28_000001_create_conductores_micro_table.php` con autorización del usuario. Las rutas usan trazados de prueba ya preparados en Fase 3 y los datos de acceso se entregaron fuera del repositorio.

## Verificación

- En Android Studio con Expo Go se comprobó el perfil de Elías, la placa, la ruta, la denegación del permiso y la respuesta ante GPS apagado. Se inició el recorrido, se obtuvo «Posición enviada» y la sala 16 mostró el micro 16. Tras confirmar el fin en la app, una nueva suscripción devolvió la lista vacía.
- En ese mismo emulador se comprobó que Lucía podía entrar y que la consola indicaba su falta de unidad sin ofrecer iniciar recorrido.
- Para la sala 17, dos muestras sintéticas enviadas a Core por HTTP produjeron dos eventos `micro:position` para el micro 17. El fin produjo `micro:stopped`.
- TypeScript y lint aprobados. Pasaron 31 pruebas de servicios/infraestructura y 39 de interfaz/sesión. La prueba de desarrollo usó `npx expo start --port 8099`.
- La prueba de dos teléfonos con mapa, ETA y reconexión queda en 4.3. La transmisión con la pantalla bloqueada requiere validación fuera de Expo Go.
