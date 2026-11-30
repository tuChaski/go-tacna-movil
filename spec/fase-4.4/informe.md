# Informe de Fase 4.4 · Filtro por micro (T067)

En la ficha de un micro, «Solo este micro» cierra la ficha y limita los marcadores, el contador y la lista a esa unidad. La tarjeta de la línea identifica el micro filtrado y permite volver a todos. El filtro se aplica al presentar la flota recibida por la sala existente. Las posiciones de los demás micros continúan actualizándose.

Al cambiar de línea se restablece la flota completa. Una pérdida de señal conserva el filtro. Tras una desconexión se espera la lista del servidor para comprobar si la unidad continúa en la línea. Si ha salido o finaliza su recorrido, vuelven a mostrarse las unidades restantes.

## Evidencia

| Entorno | Prueba y resultado |
| --- | --- |
| Interfaz con datos controlados | Con dos micros, el mapa y la lista pasaron de dos a uno y de nuevo a dos. El contador siguió la selección. Se recibieron posiciones de ambos mientras uno estaba oculto y se recuperó su posición actualizada al restablecer la vista. |
| Interfaz con datos controlados | Se probó el acceso por la lista y por el marcador, el centrado desde la ficha, la pérdida de señal, la reconexión con la unidad presente y ausente, el fin del recorrido y el cambio de línea con regreso. |
| Android, emulador de Android Studio con Expo Go | Se abrió el mapa mediante `npx expo start --port 8100`. En Viñani - La Cultura (línea 16) el servicio reportó una unidad, el micro 16. Se tocó el marcador y su ficha indicó «desconectado · Señal antigua». Al pulsar «Solo este micro» aparecieron «Filtro activo · Micro 16» y el contador 1. «Ver todos los micros» retiró el filtro y se mantuvo la unidad disponible en la lista del servidor. |
| Calidad | TypeScript y lint aprobados. Pasaron 31 pruebas de servicios y 42 de interfaz, incluidas tres pruebas de regresión del filtro. |

La verificación con dos unidades simultáneas se hizo con datos controlados. Las comprobaciones físicas pendientes de la entrega anterior siguen registradas en [Fase 4.3](../fase-4.3/task.md).
