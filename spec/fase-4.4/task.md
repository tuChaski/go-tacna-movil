# Tareas y evidencia · Fase 4.4

## Preparación

- [x] Verificar que el PR #9 de Fase 4.3 está integrado en develop y crear la rama de 4.4 desde la referencia remota actualizada.
- [x] Contrastar T067 en el plan de trabajo con el comportamiento actual de la pantalla y documentar los criterios en [spec.md](spec.md) y los pasos en [plan.md](plan.md).

## Implementación y aceptación de T067

- [x] Incorporar el filtro por micro y la acción de volver a todos desde el flujo del pasajero.
- [x] Verificar con dos micros que mapa, lista y contador muestran la misma selección.
- [x] Recibir posiciones de ambas unidades mientras una está oculta. Verificar el movimiento del micro visible y la última posición del otro al restablecer la vista.
- [x] Abrir y cerrar la ficha desde el flujo filtrado, probar las etiquetas accesibles y conservar el acceso a la ubicación.
- [x] Cambiar de línea y regresar. Verificar que se muestran todas las unidades de la línea actual.
- [x] Probar pérdida de señal, desconexión y reconexión con la unidad presente y ausente. Finalizar el recorrido filtrado y revisar el resultado con una unidad restante y con la línea vacía.

## Validación y entrega

- [x] Ejecutar `npm run typecheck`, `npm run lint`, `npm run test:smoke` y `npm run test:ui`.
- [x] Probar en Android mediante `npx expo start` y registrar dispositivo, línea, unidades disponibles y resultado observado.
- [x] Redactar el informe final con resultados, limitaciones y pendientes. Actualizar las casillas usando la evidencia obtenida.
