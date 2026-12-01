# Fase 5.4 · Alertas de cercanía y aforo

## Objetivo

El pasajero Premium podrá recibir un aviso cuando un micro se acerque al punto donde espera y consultar la ocupación reportada antes de abordarlo. La entrega continúa T068, depende de los contratos de T034 y reutiliza el mapa de T063. [Contexto](../../contexto.md) · [T068](https://github.com/tuChaski/go-tacna-frontend/issues/90) · [T034](https://github.com/tuChaski/go-tacna-frontend/issues/67)

## Criterios de aceptación

| Caso | Comportamiento esperado |
| --- | --- |
| Activación (CU-16) | Con permiso vigente, seleccionar línea, punto de espera y umbral. Mostrar la unidad del umbral y permitir cancelar el aviso. Confirmar con el contrato si se admite tiempo, distancia o ambos. |
| Aproximación | Comparar una muestra vigente de un micro autorizado con el umbral elegido. Mostrar aviso visual y sonoro en primer plano una sola vez por activación y permitir confirmarlo. |
| Interrupción | Con señal antigua, ETA ausente o red perdida, indicar que la cercanía está pendiente de confirmar. Reanudar con datos recientes. Al cancelar, cambiar de línea o cerrar sesión, retirar la alerta anterior. |
| Ocupación (CU-15) | En la ficha del micro mostrar el nivel reportado y la capacidad nominal disponible. Sin reporte vigente, mostrar «Aforo no reportado». Un valor ausente debe distinguirse de una unidad vacía. |
| Acceso | Consultar cómo autoriza el servidor cada función. Explicar el acceso restringido a invitados y cuentas gratuitas. Si vence Premium, retirar los datos y avisos exclusivos. |

El escenario de referencia es Android con Expo Go en primer plano. Registrar por separado las condiciones y pruebas de avisos con pantalla bloqueada o aplicación en segundo plano.
