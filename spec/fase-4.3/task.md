# Tareas y evidencia · Fase 4.3

## Conductor y pasajero en la línea 16

- [x] Verificar la asignación de Z7A-218 a Viñani - La Cultura en el emulador. Abrir la línea en el teléfono antes de iniciar.
- [x] **T063/T066.** Iniciar el recorrido desde el emulador. El pasajero confirmó el movimiento del micro en el Android físico.
- [x] **T066.** Consultar la lista inicial mientras el recorrido está activo. El observador Socket.IO recibió el micro 16 tanto en la primera suscripción como tras reconectar.
- [x] Contrastar rumbo, frescura, distancia y ETA con una referencia de prueba y posiciones transmitidas desde la app del conductor. Valores en el [informe](informe.md).
- [x] Reemplazar el pin móvil por un icono de micro con rumbo y una variante gris para señal antigua o perdida. Metro sirvió el paquete Android actualizado.
- [x] Confirmar en el teléfono que el icono verde del micro 16 avanza por el trazado al recibir posiciones distintas.
- [ ] Confirmar el rumbo visible y comprobar en la ficha la frescura de la señal, la distancia y la llegada con la ubicación del pasajero.
- [x] **T066.** Cambiar de línea 16 → 17 → 16 y reconectar un cliente Socket.IO contra el servidor. Se recibió una única unidad en la 16 y ninguna en la 17.
- [ ] Repetir en el teléfono con pérdida de Wi-Fi y retorno desde segundo plano. Comprobar que el ETA se invalida y la flota se recupera sin duplicados.
- [x] Cubrir por regresión la retirada de un micro finalizado con otra unidad en circulación, el cierre de su ficha y la entrada posterior del mismo micro.
- [x] Finalizar desde la pantalla del conductor. La flota observada con el cliente móvil en la PC pasó de [16] a [] y la siguiente suscripción devolvió [].
- [x] Confirmar en el Android físico que la línea 16 muestra cero unidades después de finalizar el recorrido.
- [ ] Observar en el teléfono la transición de una unidad a cero con la ficha abierta y comprobar que se cierra sin recargar.

## Navegación, accesibilidad y verificaciones heredadas

- [x] Comparar el mapa, la selección de línea y la presentación de la llegada con la referencia de Figma. Diferencias en el [informe](informe.md).
- [ ] **T103/T074.** Contar toques en el dispositivo desde la línea hasta la ubicación pasando por el marcador. Con TalkBack, abrir y cerrar la ficha y confirmar dónde queda el foco. Comprobar también el texto ampliado.
- [ ] **T048/T101.** En Android físico comprobar permiso concedido y denegado, GPS apagado, centrado y reapertura desde disco con la API inaccesible.
- [x] Ejecutar TypeScript, lint y las pruebas de servicios e interfaz. Registrar los resultados por dispositivo.

## Evidencia posterior en 6.1

Consultar la [matriz de 6.1](../fase-6.1/matriz.md) y su [informe de cierre técnico](../fase-6.1/informe.md) para las comprobaciones Android posteriores. Las pruebas humanas y de campo pendientes conservan su referencia en la tabla de cierre de ese informe.
