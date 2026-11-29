# Plan de Desarrollo de la Aplicación Móvil — Sistema de Transporte Público (Tacna)

Este documento define las fases estructuradas de ingeniería, diseño, implementación y validación para el desarrollo de la aplicación móvil (**Android** como plataforma inicial) del sistema de monitoreo de transporte público en tiempo real.

---

## Resumen Ejecutivo de Fases

**Base de revisión: 28/11/2026.** La entrega de pasajero de Fase 3 está integrada en `develop` mediante el [PR móvil #6](https://github.com/tuChaski/go-tacna-movil/pull/6). Las referencias T corresponden a las *issues* del proyecto alojadas en `go-tacna-frontend`. El equipo implementa la app en `go-tacna-movil` y conserva el mismo número de tarea cuando una entrega continúa en otra fase. [Tablero de tareas](https://github.com/orgs/tuChaski/projects/1/views/13)

| Fase | Entrega | Avance y criterio de salida |
| --- | --- | --- |
| **1 · Base técnica** | Expo Router, TypeScript estricto, entorno y clientes HTTP/Socket.IO compartidos. | Base integrada. La ejecución y la navegación en Android con Expo Go quedaron comprobadas durante la Fase 3. Vincular esa evidencia a T061. [Registro de Fase 1](spec/fase-1/task.md) |
| **2 · Diseño e interacción** | Pantallas de acceso, pasajero y conductor, estados y navegación. | Interfaz integrada. El acceso y el turno de conductor son demostrativos. Sigue abierta la ronda de usabilidad de la implementación con 3–5 participantes. [Registro de Fase 2](spec/fase-2/task.md) |
| **3 · Consulta del pasajero** | Catálogo, trazados, mapa, caché y recepción de telemetría por línea. | Entrega cerrada. En Android se seleccionaron las demos 14 y 15 y se vio el trazado al perder conexión. La prueba con una unidad transmitiendo pasa a 4.3. [Registro de Fase 3](spec/fase-3/task.md) |
| **4 · Sesión, conductor y seguimiento en vivo** | Autenticar al conductor, iniciar y finalizar su recorrido y comprobar lo que recibe el pasajero. | Planificada en cuatro entregas. La primera prueba de extremo a extremo requiere una cuenta de conductor con micro y ruta asignados y un segundo teléfono como pasajero. |
| **5 · Cuenta y funciones complementarias** | Recuperación de acceso, favoritos y funciones por plan, como alertas de cercanía, aforo y seguimiento múltiple. | Se parte de la sesión y los roles implementados en 4.1. Cada función se habilita según su contrato y los permisos del usuario. [T068](https://github.com/tuChaski/go-tacna-frontend/issues/90) |
| **6 · Campo y distribución** | Probar rutas en Tacna, pérdida de cobertura, batería y datos durante una hora. Consolidar el informe de calidad y preparar la distribución firmada. | Planificada. La evidencia incluye mediciones de latencia y consumo en Android físico. La generación del paquete corresponde a distribución. [Campo T073](https://github.com/tuChaski/go-tacna-frontend/issues/102) · [Cobertura T104](https://github.com/tuChaski/go-tacna-frontend/issues/106) · [Consumo T105](https://github.com/tuChaski/go-tacna-frontend/issues/107) · [Informe T106](https://github.com/tuChaski/go-tacna-frontend/issues/108) · [Entrega T107](https://github.com/tuChaski/go-tacna-frontend/issues/109) |

La base de Fase 1 conserva TypeScript estricto, ESLint, Prettier y la configuración pública de API, Socket.IO y mapa en [`.env.example`](.env.example). En Fase 2 se reutilizan los diseños de acceso, pasajero y conductor de T050–T052. En Fase 3 el trazado corresponde a T047 y la ficha consume el ETA de T046 cuando el servidor dispone de los datos. [Diseño del pasajero T051](https://github.com/tuChaski/go-tacna-frontend/issues/44) · [Trazado T047](https://github.com/tuChaski/go-tacna-frontend/issues/81) · [ETA T046](https://github.com/tuChaski/go-tacna-frontend/issues/80)

## Orden de trabajo de la Fase 4

| Entrega | Punto de partida | Trabajo pendiente y prueba de aceptación |
| --- | --- | --- |
| **4.1 · Acceso y sesión** | Los formularios validan los campos. AsyncStorage ya conserva el catálogo de rutas. [T062](https://github.com/tuChaski/go-tacna-frontend/issues/84) · [T101](https://github.com/tuChaski/go-tacna-frontend/issues/91) | Integrar registro de pasajero y login con la API. Conservar el acceso invitado y abrir el flujo correspondiente a pasajero o conductor. Verificar restauración del token desde almacenamiento seguro, expiración y cierre de sesión. El panel administrativo corresponde a la web. |
| **4.2 · Recorrido del conductor** | La consola tiene botones de inicio y fin, confirmación y contador local. [T064](https://github.com/tuChaski/go-tacna-frontend/issues/86) · [T065](https://github.com/tuChaski/go-tacna-frontend/issues/87) · [GPS T045](https://github.com/tuChaski/go-tacna-frontend/issues/79) · [Permisos T100](https://github.com/tuChaski/go-tacna-frontend/issues/83) | Con la sesión de 4.1, consultar la asignación, gestionar ausencia de unidad y permiso denegado, iniciar el recorrido, enviar posiciones por HTTP autenticado y finalizarlo. Comprobar recepción en el servidor y cese de captura y envío tras finalizar. |
| **4.3 · Prueba conductor–pasajero** | El pasajero se suscribe por Socket.IO, procesa posiciones, reconecta y muestra ficha, distancia y ETA del servidor. [T063](https://github.com/tuChaski/go-tacna-frontend/issues/85) · [T066](https://github.com/tuChaski/go-tacna-frontend/issues/88) | Un conductor transmite en una ruta asignada y un pasajero abre esa línea en otro teléfono. Verificar lista inicial, movimiento y rumbo, antigüedad de señal, distancia, ETA, recuperación de conexión y retirada de la unidad al terminar. Al cambiar de línea o volver desde segundo plano, comprobar que aparecen solo las unidades de la suscripción actual. |
| **4.4 · Filtro por micro** | Elegir línea filtra la flota. Seleccionar una unidad abre su ficha. [T067](https://github.com/tuChaski/go-tacna-frontend/issues/89) | Con dos unidades de una línea, mostrar solo la elegida y volver a «todas». Comprobar mapa y lista, conservación del filtro al recibir posiciones y limpieza al cambiar de ruta. Las pruebas automatizadas pueden usar dos unidades controladas. |

El flujo contractual prevé un envío HTTP autenticado del conductor cada 3–5 segundos durante el recorrido. El pasajero recibe los eventos que el servidor difunde a la sala de su ruta. Al preparar la especificación de 4.2, contrastar los endpoints de Core y del servicio de tiempo real, sus respuestas y la asignación del conductor. Probar también la pérdida de GPS y la recuperación de red después de finalizar el turno para comprobar que las posiciones antiguas no reactiven la unidad. [OpenAPI](https://github.com/tuChaski/go-tacna-docs/blob/develop/contratos/openapi.yaml) · [Eventos y transporte](https://github.com/tuChaski/go-tacna-docs/blob/develop/contratos/eventos-websocket.md)

### Verificaciones heredadas de la Fase 3

| Cuándo | Evidencia pendiente |
| --- | --- |
| **Desde 4.1, con el teléfono del pasajero** | Probar ubicación concedida, denegada y GPS apagado, centrado de cámara y selección de ruta en cada caso. Reabrir la aplicación sin acceso a la API y recuperar el catálogo desde disco. La captura disponible muestra el trazado que ya estaba abierto. [T048](https://github.com/tuChaski/go-tacna-frontend/issues/82) · [T101](https://github.com/tuChaski/go-tacna-frontend/issues/91) |
| **En 4.3, con una unidad activa** | Recorrer línea → micro → ubicación en un máximo de tres toques. Revisar la ficha, el foco y las etiquetas con TalkBack y contrastar la pantalla con Figma. Registrar dispositivo, ruta, resultado y evidencia. [Navegación T103](https://github.com/tuChaski/go-tacna-frontend/issues/98) · [Usabilidad T074](https://github.com/tuChaski/go-tacna-frontend/issues/103) |
| **Cuando se publiquen los contratos** | Los paraderos y los sentidos de ida/vuelta requieren datos oficiales del backend. Las demos 14 y 15 aportan trazados para la prueba del mapa. Una unidad asignada y transmitiendo aporta las posiciones para la prueba en vivo. |

**Límite de la prueba con Expo Go.** La prueba móvil de desarrollo se inicia con `npx expo start`. En Expo Go para Android se puede comprobar la captura con la app visible. La continuidad con pantalla bloqueada requiere un servicio de ubicación que este cliente no incluye. T045/T100 conservan abierta esa parte hasta una validación con un cliente Android compatible, con notificación persistente y corte del servicio al finalizar. [Expo SDK 58, ubicación en Android](https://docs.expo.dev/versions/v58.0.0/sdk/location/#android)

## Seguimiento por fase

La [constitución técnica](spec/contitution.md) define la arquitectura común. Cada fase usa `spec.md` para alcance y aceptación, `plan.md` para decisiones y dependencias, y `task.md` para resultados y evidencia. Una prueba pendiente conserva su referencia original y la fase donde se verificará. Para [T061](https://github.com/tuChaski/go-tacna-frontend/issues/29), la evidencia disponible es ejecución y navegación en Android físico mediante Expo Go.
