# Fase 5.2 · Mis favoritos

**Objetivo.** El pasajero podrá guardar una ruta o un micro, encontrarlo al volver a entrar con su cuenta y quitarlo de su lista. La sesión implementada en 4.1 y la entrada «Mi cuenta» de 5.1 son el punto de partida. [Contexto móvil](../../contexto.md)

## Flujo y criterios de aceptación

| Situación | Resultado que se comprobará |
| --- | --- |
| Invitado explora rutas | Puede seguir consultando el mapa. Al intentar guardar se le ofrece iniciar sesión. |
| Pasajero consulta una línea o abre la ficha de un micro | Puede guardar el elemento correspondiente. Un segundo toque o reintento conserva un solo favorito. |
| Entra en «Mi cuenta» → «Mis favoritos» | Ve sus rutas y micros guardados, incluidos los de páginas posteriores. Una cuenta sin favoritos recibe un estado vacío. |
| Un micro guardado deja de transmitir | El favorito sigue disponible. La ficha solo presenta ubicación y llegada vigentes cuando hay telemetría válida. |
| Quita un favorito | Se retira el registro confirmado por el servidor. Los demás favoritos siguen visibles. |
| Sale y vuelve con la misma cuenta | Recupera sus favoritos del servidor. Al cambiar de usuario se descartan la lista anterior y las respuestas que aún estaban en vuelo. |
| Falla la red durante una operación | Se informa al pasajero y se permite reintentar. Ante un resultado incierto se vuelve a consultar la lista antes de confirmar el cambio. |

## Dependencias y alcance

Core implementa favoritos por usuario. T016 los sitúa en el módulo Premium y T051 los incluye en el prototipo de pasajero. Antes de programar, confirmar con el contrato vigente si guardar favoritos exige un plan concreto y cómo comunica el servidor la falta de permiso. La búsqueda de «favoritos» en las issues del frontend identificó tareas de datos y diseño, sin una tarea específica de integración móvil entre los resultados. [T016](https://github.com/tuChaski/go-tacna-frontend/issues/18) · [T051](https://github.com/tuChaski/go-tacna-frontend/issues/44)

La recuperación de contraseña conserva su seguimiento en 5.1. Las pruebas de favoritos pueden usar un pasajero con acceso vigente. El seguimiento múltiple, las alertas y el aforo corresponden a entregas posteriores.
