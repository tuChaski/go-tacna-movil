# Tareas · Fase 6.5

## Preparación

- [x] Crear rama desde develop actualizado b8ec5d8.
- [x] Leer contexto y pendientes de 6.4.
- [x] Consultar GitHub el 4 de diciembre. T063/#85, T065/#87, T067/#89, T103/#98, T106/#108 y T107/#109 figuran abiertas en go-tacna-frontend.
- [x] Registrar límites acordados de líneas simultáneas y crear spec.md, plan.md y task.md.
- [ ] Definir límite de líneas Premium y confirmar si se conservan los límites actuales de micros por línea.
- [ ] Definir reducción de selección al bajar de cupo y comportamiento del filtro de micro.
- [ ] Contrastar contratos y capacidades backend para controlar límites de líneas.

## Selección de varias líneas

- [ ] Implementar selección y retirada de líneas con contador y explicación del cupo.
- [ ] Mostrar trazados y unidades de las líneas seleccionadas con identificación reconocible.
- [ ] Reutilizar socket central y liberar cada suscripción al retirar la línea.
- [ ] Mantener ficha, ubicación y estimaciones coherentes al cambiar selección.
- [ ] Probar dos líneas invitado, tres gratuitas y rechazo del exceso.
- [ ] Probar duplicados, eventos tardíos, reconexión y cambios de sesión o plan.

## Aceptación heredada de 6.4

- [ ] Resolver ausencia pública de route:joined y comprobar DTO por línea, incluida lista vacía.
- [ ] Preparar una asignación pública autorizada de conductor, micro y ruta.
- [ ] Verificar señal reciente, movimiento, fin de recorrido y retirada de unidad en APK.
- [ ] Verificar reconexión, cambio de líneas, señal antigua y distancia/ETA con referencia válida.
- [ ] Verificar recuperación completa de contraseña con correo recibido.
- [ ] Revisar pendientes de campo de una hora y consumo de datos con el equipo y registrar decisión.
- [ ] Conciliar T065 con el transporte HTTP de posiciones y Socket.IO del pasajero.

## Validación y entrega

- [ ] Ejecutar TypeScript, lint, UI y smoke tras implementar.
- [ ] Verificar con npx expo start en Android los flujos afectados, texto ampliado y regla de toques.
- [ ] Generar candidata EAS con código superior a 2 si cambia el móvil y verificar firma y SHA-256.
- [ ] Instalar la candidata y repetir acceso, mapas y seguimiento público por Wi-Fi y datos móviles.
- [ ] Redactar informe final con desarrollo detallado, pruebas y apartado específico de pendientes backend.
- [ ] Actualizar contexto, trazabilidad y decisión de entrega.
