# Fase 5.3 · Seguimiento múltiple por línea

## Resultado esperado

Al elegir una línea, el pasajero puede ver simultáneamente hasta dos micros activos con el plan gratuito. Con Premium vigente puede ver todos los micros activos de esa misma línea. Esta regla alcanza tanto los marcadores como la lista que abre sus fichas. El seguimiento opera sobre la línea seleccionada. Las alertas de cercanía y el aforo corresponden a 5.4. [Contexto móvil](../../contexto.md)

## Fuentes y alcance

La matriz vincula RF-18, CU-14 y PRB-009. El detalle de CU-14 usa la numeración RF-17 para el mismo flujo. Se conserva CU-14 como referencia funcional y RF-18 como referencia de GitHub. T068 agrupa tres funciones y depende de T034 para los contratos Premium y de T063 para el mapa. Las tres issues estaban abiertas al consultar GitHub el 30/11/2026. [T068](https://github.com/tuChaski/go-tacna-frontend/issues/90) · [T034](https://github.com/tuChaski/go-tacna-frontend/issues/67) · [T063](https://github.com/tuChaski/go-tacna-frontend/issues/85)

## Criterios de aceptación

| Caso | Evidencia esperada |
| --- | --- |
| Línea con cero, uno o dos micros | Mapa y lista coinciden con la flota autorizada. Con cero unidades se muestra el estado vacío después de recibir la instantánea. |
| Línea con tres o más micros, cuenta gratuita | Se muestran como máximo dos unidades distintas y se explica el límite. El contador y el filtro individual respetan el conjunto autorizado. |
| Misma línea, cuenta Premium vigente | Todos los micros autorizados aparecen una sola vez. Se puede abrir cada ficha y observar actualizaciones de posición sin recargar. |
| Suscripción vencida o cancelada | Se vuelve al cupo gratuito y se informa cómo renovar según el flujo disponible. Se retiran los marcadores y las fichas que pierden acceso. |
| Permiso desconocido, sesión vencida o cambio de cuenta | Mientras se verifica el permiso se evita exponer datos Premium. Se descartan respuestas de la sesión anterior. El acceso público al mapa sigue disponible según su contrato. |
| Cambio de línea, fin de recorrido o reconexión | Solo quedan unidades vigentes de la sala actual. Una instantánea nueva reconcilia las posiciones y evita duplicados. |

Las pruebas de favoritos y recuperación pendientes conservan su seguimiento en los informes de 5.2 y 5.1.
