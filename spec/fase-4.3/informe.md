# Seguimiento entre conductor y pasajero · 29 de noviembre de 2026

## Entorno y recorrido observado

Se inició Metro con `npx expo start --port 8099`. El conductor usó Expo Go en el emulador Android Pixel_10a y el pasajero abrió la misma aplicación en un Android físico por Wi-Fi. La unidad Z7A-218, micro 16 de Transportes Lomas del Sur, estaba asignada a Viñani - La Cultura. El movimiento provino de puntos GPS de prueba introducidos en el emulador. La app del conductor transmitió esas lecturas al backend local.

| Hora local (UTC−5) | Observación | Evidencia |
| --- | --- | --- |
| 06:59 | Antes de iniciar, la sala 16 devolvió una lista vacía. | Suscripción Socket.IO desde la PC. El pasajero confirmó en su teléfono que veía el mapa y el trazado. |
| 07:01 | El conductor pasó a «Recorrido en curso» y «Posición enviada». Llegaron posiciones distintas del micro 16 con velocidad superior a 6 m/s. | Pantalla del emulador y eventos `micro:position` del servidor. El pasajero confirmó que veía moverse el marcador en su teléfono. |
| Durante la emisión | Una nueva suscripción devolvió el micro 16. La secuencia de salas 16 → 17 → 16 devolvió las listas [16], [], [16]. Al desconectar y reconectar el cliente volvió a recibir [16]. | Conexión Socket.IO independiente contra el servicio local. |
| Durante la emisión | Con una referencia de prueba en Tacna, el cliente de flota calculó un rumbo de 13,7°, distancia directa de 64 m y señal reciente. El servidor devolvió un ETA de 10 s para esa muestra. | Cliente móvil ejecutado en la PC contra el servidor. La referencia corresponde a la prueba técnica y la distancia cambia con cada posición. |

## Cambios en la app del pasajero

En la segunda sesión se inició otro recorrido de la misma unidad y se confirmó «Finalizar» desde Expo Go en el emulador. La consola mostró «Recorrido finalizado». El cliente del pasajero ejecutado en la PC pasó de una flota vacía a [16] y de nuevo a una flota vacía al recibir `micro:stopped`. Una suscripción nueva también devolvió cero unidades.

- El pasajero observó que el marcador móvil usaba el mismo tipo de pin que los extremos del trazado. Ahora el micro lleva un icono visto desde arriba, en verde con parabrisas y luces delanteras. El icono gira alrededor de su centro con el rumbo disponible. Al perder vigencia la señal pasa a gris.
- El servidor excluye los recorridos finalizados de `route:joined`. La app conservaba el micro al recibir `micro:stopped` hasta la siguiente suscripción. Ahora retira únicamente esa unidad y cierra su ficha, incluso si la misma unidad vuelve a iniciar recorrido después. Una pérdida de señal conserva la última posición conocida.
- Las pruebas de regresión cubren el cierre con otra unidad activa, el evento de fin repetido, un aviso de desconexión tardío y la ficha abierta al finalizar.

El pasajero confirmó en su Android físico que Viñani - La Cultura mostraba cero unidades después del fin del recorrido. Queda por observar si la ficha abierta se cierra en ese mismo instante.

## Usabilidad y criterios físicos

La referencia de Figma reúne selección de línea, unidades diferenciadas en el mapa, control de ubicación y detalle de llegada. La app ofrece selección por línea, ficha y una lista alternativa para abrirla. El prototipo representa una llegada a un paradero. En esta versión la distancia y el ETA usan la ubicación que comparte el pasajero. [Referencia de Figma](https://www.figma.com/design/Lw9Pbwc65lMKyjsW5IWZaD/go-tacna?node-id=70-16325)

El camino directo previsto es seleccionar línea, tocar el micro y pulsar «Ver ubicación del micro». La lista alternativa añade el paso «Ver unidades». El conteo observado en el teléfono, TalkBack, retorno de foco y texto ampliado se registran independientemente de las pruebas automáticas. [Lista de comprobación](task.md)

## Pruebas de regresión

### Marcador inmóvil durante la prueba en Android

El pasajero informó que podía ver los datos con el micro inmóvil. En ese momento el conductor mostraba «Posición enviada». La sala 16 recibió tres reportes sucesivos con la misma latitud y longitud (−18,0820567, −70,257835), aunque avanzó la hora de recepción. El emulador había llegado al último punto del tramo de prueba anterior. Se reanudó el GPS desde el punto más cercano del trazado y el cliente de flota recibió coordenadas distintas y calculó un rumbo de 45,3°. El pasajero confirmó en su Android físico que el nuevo icono verde avanzaba por la calle al reanudarse las posiciones.

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | TypeScript aprobado. |
| `npm run lint` | Linter aprobado. |
| `npm run test:smoke` | 31 de 31 pruebas aprobadas. |
| `npm run test:ui` | 39 de 39 pruebas aprobadas en 7 suites. Hubo un fallo en la primera ejecución previa al cambio. La suite afectada pasó al repetirla y las ejecuciones completas posteriores también pasaron. |
| `npx expo start --port 8099` | Expo Go abrió la app en Android y Metro sirvió el paquete actualizado con HTTP 200. |
