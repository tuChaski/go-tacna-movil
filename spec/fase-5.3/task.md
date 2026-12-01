# Tareas y evidencia · Fase 5.3

## Preparación

- [x] Crear la rama local desde develop actualizado con la Fase 5.2 integrada mediante el PR #12.
- [x] Revisar contexto.md, la constitución móvil, CU-14 y la matriz de trazabilidad. Contrastar T068, T034 y T063 en GitHub.
- [x] Documentar el alcance por línea, la regla gratuita de dos micros y los criterios de prueba en [spec.md](spec.md) y [plan.md](plan.md).

## Contrato y datos de prueba

- [ ] Identificar una línea con al menos tres micros activos y dos cuentas con permisos distintos.
- [ ] Comparar por gateway una suscripción Premium real de desarrollo con una gratuita. La consulta gratuita ya devolvió HTTP 200.
- [x] Comparar instantánea y eventos por rol en la integración controlada. Registrar autorización de la sala, criterio de selección gratuita y comportamiento del invitado.
- [x] Verificar la entrega de T034 en develop para la instantánea de la sala y sus eventos. [Evidencia y condición para continuar](informe.md)

## Implementación

- [x] Integrar verificación de acceso con la sesión vigente y controlar fallos y respuestas tardías.
- [x] Aplicar la política confirmada al conjunto de unidades de la línea y a sus actualizaciones.
- [x] Sincronizar marcadores, contador, lista, filtro, ficha y mensajes de límite o vencimiento.
- [x] Liberar la sala de la línea anterior y reiniciar la selección, ficha y filtros al cambiar de sesión. La prueba de regresión cubre dos accesos con el mismo rol y nombre.

## Validación y cierre

- [x] Cubrir los límites cero, dos y más de dos, el permiso desconocido, la cuenta gratuita, Premium vigente y suscripción vencida.
- [x] Probar altas, fin del recorrido, eventos duplicados, desconexión y reconexión sin mezcla de salas.
- [x] Verificar el filtro individual, favoritos y navegación pública después del cambio.
- [x] Ejecutar typecheck, lint, smoke y UI sobre la integración móvil con T034.
- [x] Verificar visualmente en Pixel_10a el mapa real como invitado y gratuito, y el cambio de tres a dos unidades en un escenario Premium aislado.
- [ ] Probar las dos cuentas con Expo Go en Android y guardar evidencia anonimizada.
- [x] Redactar [informe.md](informe.md) con los resultados de integración, evidencia del emulador y comprobación pendiente en desarrollo.

## Evidencia posterior en 6.1

Consultar la [matriz de 6.1](../fase-6.1/matriz.md) y su [informe de cierre técnico](../fase-6.1/informe.md) para las comprobaciones Android posteriores. Las pruebas humanas y de campo pendientes conservan su referencia en la tabla de cierre de ese informe.
