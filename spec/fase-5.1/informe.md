# Informe · Fase 5.1 · 30/11/2026

Rama de trabajo: feature/movil-fase-5-1-cuenta-recuperacion.

## Implementación

El pasajero encuentra «Mi cuenta» en el mapa autenticado. La ruta account consulta GET auth/me con el token privado de la sesión existente y muestra el nombre y el rol confirmado. Permite actualizar el perfil y cerrar sesión. El invitado recibe acciones de login, registro y exploración pública.

La consulta descarta una respuesta si el token ha cambiado durante la petición. Ante 401 o 403 se aplica el cierre existente. El contenido se reinicia cuando cambia la identidad y los callbacks pendientes se invalidan al desmontarse. Un fallo de red permite reintentar la consulta.

Se reutilizan el cliente HTTP, la validación de perfil, el almacenamiento seguro, la sesión y los componentes visuales existentes. Los datos mostrados se limitan a nombre y rol, que el validador actual comprueba.

## Pruebas

| Comprobación | Resultado |
| --- | --- |
| TypeScript | Aprobado. |
| Linter | Aprobado. |
| Servicios | 31 pruebas aprobadas. |
| Interfaz y sesión | 45 pruebas aprobadas en 8 suites. Incluyen cambio de cuenta con respuesta tardía, invitado sin consulta privada y error de cuenta seguido de reintento satisfactorio. Las pruebas existentes cubren expiración, restauración y cierre. |
| Expo | npx expo start --port 8101 inició Metro y sirvió el paquete Android con HTTP 200. |
| Android emulado | ADB detectó emulator-5554, pero los intentos de abrir Expo Go devolvieron «Failure calling service activity: Broken pipe (32)». La navegación y presentación nativas de esta entrega quedan pendientes de comprobación. |

## Dependencias abiertas

La revisión de las rutas locales de Core y del contrato OpenAPI no encontró operaciones de recuperación o restablecimiento de contraseña. El backend debe publicar solicitudes y respuestas, validación y expiración del token, correo de desarrollo, enlace de retorno y reglas de revocación de sesiones antes de integrar y probar esa parte. Se comprobó que Core y gateway corresponden a develop remoto 6112532. Se revisó la autenticación en OpenAPI de develop 3358eb0 y main 6014469. En ambos aparecen registro, login, perfil, refresh y logout.

La búsqueda previa de recuperación en GitHub no encontró una tarea específica. El equipo debe asignarla o acordar la ampliación de una existente. T068 continúa dedicada a las funciones Premium.

La entrega de cuenta está implementada con pruebas automatizadas. La fase conserva abiertos recuperación y prueba nativa. Los pendientes heredados de 4.3 mantienen su registro original.
