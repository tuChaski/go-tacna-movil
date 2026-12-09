# Plan · Fase 6.5

## 1. Fijar contratos y decisiones

Leer contexto, informes previos, contrato oficial y código backend vigente. Inventariar suscripción, confirmación, eventos de posición, acceso por plan y errores. Resolver cupo Premium, cupo de micros por línea y política de reducción al cambiar de identidad. Documentar los cambios que requiera backend.

## 2. Preparar la selección múltiple

Revisar PassengerLiveScreen, RouteSelector, TrackingAccessNotice y los hooks de seguimiento. Sustituir la selección única por una colección de IDs sin duplicados. Derivar su límite del contrato validado. Mantener la consulta de acceso centralizada y evitar suscripciones adicionales durante renderizados.

## 3. Integrar mapa y seguimiento

Componer trazados y unidades por línea. Identificar cada elemento mediante su línea y unidad. Conservar la ficha y las estimaciones de la unidad seleccionada. Al quitar una línea, cerrar su detalle y liberar su suscripción. Revisar encuadre para rutas seleccionadas y comportamiento del filtro de micro.

Probar cupos, liberación, eventos tardíos, reconexión y cambios de sesión con los clientes centrales. Crear regresiones dirigidas a esos fallos.

## 4. Completar aceptación pública

Repetir la prueba de confirmación de sala contra www.go-tacna.site. Si falla, registrar revisión desplegada, respuesta y dependencia del responsable del servidor. Preparar datos de prueba autorizados, comprobar movimiento y finalización y verificar recuperación mediante correo real. Reutilizar evidencia válida de 6.4.

## 5. Validar y entregar

Ejecutar typecheck, lint, suites UI y smoke. Levantar con npx expo start y recorrer en emulador y Samsung los flujos afectados, incluyendo texto ampliado. Medir los toques y explicar desplazamientos adicionales. Revisar los pendientes de campo de 6.2 con el usuario.

Si hay cambios móviles, preparar una compilación con código Android superior a 2. Verificar firma y SHA-256 e instalar ese artefacto en Samsung. Repetir las pruebas públicas por Wi-Fi y datos móviles, restaurando la configuración del teléfono.

## 6. Consolidar evidencia

Actualizar task.md solo con resultados comprobados y elaborar informe.md con «Qué se hizo y cómo se hizo», «Resultados de pruebas», «Qué falta del backend» y «Limitaciones y decisión de entrega». Conciliar la evidencia con las tareas GitHub sin cambiar su estado remoto hasta contar con autorización.
