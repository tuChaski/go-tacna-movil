# Fase 4.4 · Filtro por micro en el mapa del pasajero

**Objetivo.** Como pasajero que consulta una línea con varios micros, quiero seguir una sola unidad y poder volver a ver la flota completa. [Plan de trabajo](../../contexto.md) · [T067](https://github.com/tuChaski/go-tacna-frontend/issues/89)

Hoy el selector de línea determina la sala de tiempo real. Tocar un marcador o una unidad de la lista abre su ficha. La mejora añade una acción explícita para filtrar la vista. Abrir o cerrar la ficha conserva el filtro elegido.

## Criterios de aceptación

| Situación | Resultado esperado |
| --- | --- |
| Entrar en una línea con dos micros, A y B | La vista inicial muestra ambos en el mapa y en la lista de unidades. |
| Elegir «Solo este micro» para A | El mapa y la lista muestran únicamente A. El contador indica una unidad visible y el pasajero puede identificar el filtro activo. El trazado de la línea sigue visible. |
| Llegan nuevas posiciones de A y B | A se mueve con sus propios reportes. B permanece oculto. Al elegir «Ver todos los micros», ambos aparecen con sus últimas posiciones disponibles. |
| Abrir y cerrar la ficha de A | La ficha permite consultar la señal, la distancia y la llegada según los datos disponibles. Cerrarla devuelve al mapa con el mismo filtro. |
| Cambiar a otra línea y regresar | Cada entrada comienza mostrando toda la flota de la línea elegida. |
| A pierde señal o finaliza | La pérdida de señal conserva el estado visual existente. Cuando el servidor retira A, se cierra su ficha y se recupera la vista de todos los micros restantes. Si la línea queda vacía, se muestra el estado vacío existente. |
| Se interrumpe la conexión | Se conserva la indicación de desconexión. Al recuperar la lista del servidor, el filtro se mantiene si A sigue en la misma línea y se restablece a todos si ya salió. |

Los controles deben poder operarse desde la lista accesible y comunicar en español qué unidad se está mostrando. El filtro utiliza las posiciones recibidas por la suscripción actual. Las dos unidades controladas se usarán exclusivamente en pruebas.
