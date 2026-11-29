# Tareas y evidencia · Fase 4.1

- [x] **T062 · Contratos y formularios.** Registro de pasajero con los seis campos de Core, login por correo, validaciones locales y errores controlados. Servicio probado contra la API local con respuestas 201, 200, 401 y 422.
- [x] **T062 · Acceso por rol.** En Expo Go emulado, el pasajero abrió el mapa y el conductor la consola de demostración. Un enlace directo al conductor como invitado regresó al acceso público.
- [x] **T101 · Sesión segura.** Token en SecureStore en Android, restauración con perfil de Core y cierre local/remoto. Se verificó la reapertura del conductor en emulador, la invalidación del token en la API y el vencimiento con reloj controlado.
- [x] **Android físico.** El usuario confirmó ingreso y cierre de sesión del conductor. La confirmación corresponde exclusivamente a esas dos operaciones.
- [x] **Calidad.** TypeScript, lint, 31 pruebas de servicios/infraestructura y 32 de interfaz/sesión aprobadas. Metro sirvió el paquete Android por HTTP 200. [Resultados y alcance](informe.md)
- [ ] **Evidencia adicional en teléfono físico.** Reapertura después de cerrar Expo Go y comprobación de sesión vencida en ese dispositivo. Ambos casos disponen de evidencia en otros entornos.
- [ ] **Pendientes heredados de Fase 3.** Permiso concedido y denegado, GPS apagado, centrado de cámara y reapertura del catálogo sin acceso a la API. Continúan en el [plan de trabajo](../../contexto.md).
