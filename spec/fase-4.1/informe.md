# Informe de Fase 4.1 · Acceso y sesión

**Entrega del 28/11/2026 · Rama `feature/mobile-phase-4-1-auth`.** Se integraron los formularios y la navegación con el servicio de autenticación de Go Tacna. El mapa admite al invitado y al pasajero autenticado. La consola admite al conductor autenticado y conserva la etiqueta de recorrido de prueba. La emisión de ubicación y la asignación operativa pertenecen a la Fase 4.2.

## Evidencia de ejecución

| Entorno | Resultado |
| --- | --- |
| Cliente HTTP móvil contra Core local | Registro de un pasajero con datos sintéticos: 201. Registro repetido: 422. Contraseña incorrecta: 401. Login y consulta de perfil: 200 para pasajero y conductor. Cierre: 200 para ambos. Reutilización del token cerrado: 401. La prueba creó una cuenta QA local. |
| Android físico · Expo Go | El usuario confirmó que pudo iniciar y cerrar sesión con el rol conductor. |
| Android emulado · Expo Go | El conductor abrió su consola. Tras detener Expo Go y volver a abrir el proyecto, se restauraron su identidad y consola. Después del cierre se mostró la bienvenida. El pasajero abrió el mapa con sesión, salió y volvió a explorarlo como invitado. El enlace directo a la consola como invitado regresó al acceso. |
| Servicios y componentes | 31 pruebas de servicios/infraestructura y 32 de interfaz/sesión aprobadas. Los casos de sesión incluyen rechazo administrativo, restauración, token vencido al abrir o durante el uso, indisponibilidad de red, fallo del almacenamiento seguro y cierre sin conexión. |
| Herramientas del proyecto | `npm run typecheck`, `npm run lint`, `npm run test:smoke` y `npm run test:ui` aprobados. Metro se levantó mediante `npx expo start` y sirvió el paquete Android con HTTP 200. |

## Decisiones y continuidad

- El rol procede del perfil devuelto por Core. Android conserva el token con Expo SecureStore. En web el token vive en memoria. Las contraseñas quedan fuera del almacenamiento local.
- Si el servidor rechaza el token se retira el acceso. Un problema temporal de red durante la restauración permite continuar como invitado y reintentar. Al salir sin red se elimina el token local y la interfaz informa que la revocación remota quedó sin confirmar.
- En el teléfono físico quedan por documentar reapertura y expiración. La comprobación del registro combinó el formulario automatizado y la API real. En el [registro de tareas](task.md) constan las verificaciones de ubicación y caché del pasajero que se arrastran desde la Fase 3.
- Para 4.2, usar una cuenta de conductor con una unidad y una ruta asignadas en el backend. La consola demostrativa de 4.1 permite acceder con esa cuenta antes de integrar el recorrido.
