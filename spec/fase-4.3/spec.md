# Fase 4.3 · Prueba en vivo entre conductor y pasajero

**Objetivo.** Comprobar que un pasajero en Android físico puede encontrar y seguir el micro que transmite desde el emulador. Esta prueba reúne T063 y T066 con las verificaciones de navegación y accesibilidad T103 y T074. [Plan de trabajo](../../contexto.md) · [Evidencia previa del conductor](../fase-4.2/informe.md)

| Criterio | Resultado que debe observarse en el teléfono del pasajero |
| --- | --- |
| Selección y movimiento | Al abrir la línea, la lista inicial refleja la flota del servidor. Al recibir posiciones sucesivas, el mismo marcador avanza por el trazado y su orientación sigue el desplazamiento. |
| Ficha y ETA | El pasajero llega de línea a micro y ubicación en tres toques como máximo. Con ubicación disponible se muestra la distancia. La ficha refleja la frescura de la señal y el ETA que devuelve el servidor cuando puede estimarlo. |
| Interrupción y retorno | Al perder conexión se informa del estado y se oculta el ETA en vivo. Al recuperarla se sincroniza la flota, sin duplicar el micro. Cambiar de línea o volver del segundo plano muestra las unidades de la línea actual. |
| Fin del recorrido | Al finalizar desde el conductor, la unidad deja de figurar activa y la ficha deja de ofrecer una llegada vigente. Una nueva suscripción confirma el estado de la línea. |
| Accesibilidad | TalkBack permite elegir línea, localizar la unidad, abrir la ficha y volver. Revisar el orden de foco, las etiquetas y el texto ampliado frente al diseño de Figma. |

El filtro para mostrar un único micro de una flota corresponde a 4.4. La prueba de esta fase utiliza al conductor con la aplicación visible.

En el mapa del pasajero, el micro en circulación lleva un icono de vehículo orientado según su desplazamiento. Los extremos del trazado conservan sus pines. Cuando la señal pierde vigencia, el icono del micro pasa a gris y la ficha informa de su estado. Cuando el conductor finaliza, se retiran el marcador, la entrada de la lista y la ficha abierta.
