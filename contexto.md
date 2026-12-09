# Plan de Desarrollo de la Aplicación Móvil — Sistema de Transporte Público (Tacna)

Este documento define las fases estructuradas de ingeniería, diseño, implementación y validación para el desarrollo de la aplicación móvil (**Android** como plataforma inicial) del sistema de monitoreo de transporte público en tiempo real.

---

## Resumen Ejecutivo de Fases

**Base de revisión: 29/11/2026.** La entrega de pasajero de Fase 3 está integrada en `develop` mediante el [PR móvil #6](https://github.com/tuChaski/go-tacna-movil/pull/6). Las referencias T corresponden a las *issues* del proyecto alojadas en `go-tacna-frontend`. El equipo implementa la app en `go-tacna-movil` y conserva el mismo número de tarea cuando una entrega continúa en otra fase. [Tablero de tareas](https://github.com/orgs/tuChaski/projects/1/views/13)

| Fase | Entrega | Avance y criterio de salida |
| --- | --- | --- |
| **1 · Base técnica** | Expo Router, TypeScript estricto, entorno y clientes HTTP/Socket.IO compartidos. | Base integrada. La ejecución y la navegación en Android con Expo Go quedaron comprobadas durante la Fase 3. Vincular esa evidencia a T061. [Registro de Fase 1](spec/fase-1/task.md) |
| **2 · Diseño e interacción** | Pantallas de acceso, pasajero y conductor, estados y navegación. | Interfaz integrada. El acceso real se implementó en 4.1 y el recorrido del conductor en 4.2. Sigue abierta la ronda de usabilidad de la implementación con 3–5 participantes. [Registro de Fase 2](spec/fase-2/task.md) |
| **3 · Consulta del pasajero** | Catálogo, trazados, mapa, caché y recepción de telemetría por línea. | Entrega cerrada. En Android se seleccionaron las demos 14 y 15 y se vio el trazado al perder conexión. La prueba con una unidad transmitiendo pasa a 4.3. [Registro de Fase 3](spec/fase-3/task.md) |
| **4 · Sesión, conductor y seguimiento en vivo** | Autenticar al conductor, iniciar y finalizar su recorrido y comprobar lo que recibe el pasajero. | Entregas 4.1–4.4 integradas en develop. Login, sesión segura, recorrido autenticado, movimiento observado en Android físico y filtro por micro implementados. Permanecen las verificaciones físicas abiertas en spec/fase-4.3/task.md y la captura con pantalla bloqueada. |
| **5 · Cuenta y funciones complementarias** | Recuperación de acceso, favoritos y funciones por plan, como alertas de cercanía, aforo y seguimiento múltiple. | Se parte de la sesión y los roles implementados en 4.1. 5.1 incorpora la vista de cuenta con consulta de perfil, reintento y cierre de sesión. Recuperación requiere soporte del backend y la prueba nativa de cuenta sigue pendiente. Las funciones Premium de T068 dependen de T034. [T068](https://github.com/tuChaski/go-tacna-frontend/issues/90) |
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

## Orden de trabajo de la Fase 5

La revisión de GitHub del 29/11/2026 encontró abiertas T062, T101, T063, T034 y T068. Ese estado remoto se registra junto con la evidencia de la implementación móvil. La revisión de planificación conserva los identificadores originales. [T062](https://github.com/tuChaski/go-tacna-frontend/issues/84) · [T101](https://github.com/tuChaski/go-tacna-frontend/issues/91) · [T063](https://github.com/tuChaski/go-tacna-frontend/issues/85)

| Entrega | Alcance y dependencias | Criterio de salida |
| --- | --- | --- |
| **5.1 · Cuenta y recuperación** | Reutilizar login, perfil y sesión de 4.1. Precisar la vista de cuenta a partir de los campos de auth/me. La búsqueda de «recuperar contraseña» en las issues del frontend no devolvió resultados. La recuperación necesita una tarea específica y un contrato de backend. [Preparación](spec/fase-5.1/spec.md) | Vista de cuenta implementada y comprobada por pruebas automatizadas. Pendiente de prueba nativa por fallo del emulador y de recuperación completa cuando existan solicitud, token, envío de correo y confirmación contractual. [Informe 5.1](spec/fase-5.1/informe.md) |
| **5.2 · Favoritos** | Guardado y eliminación desde mapa y ficha, lista personal en Mi cuenta. Ciclo por gateway, paginación y aislamiento verificados con dos pasajeros. | Pendientes la prueba visual en Android, la publicación en OpenAPI y el acuerdo sobre Premium y la issue móvil. [Informe de 5.2](spec/fase-5.2/informe.md) |
| **5.3 · Seguimiento múltiple** | Integrado el permiso de T034 y el seguimiento por línea. Pixel_10a comprobó el modo invitado y gratuito contra el gateway y el cambio de tres micros a dos en una prueba controlada. | Pendiente comparar dos cuentas de desarrollo sobre una línea con al menos tres micros transmitiendo. [Informe de 5.3](spec/fase-5.3/informe.md) |
| **5.4 · Alertas de cercanía y aforo** | Alertas locales en primer plano y capacidad nominal implementadas. Cierre parcial acordado. | Pruebas Android trasladadas a 6.1. Ocupación actual pendiente de T034 y su integración móvil. [Informe 5.4](spec/fase-5.4/informe.md) |

[T068 · Funciones Premium móviles](https://github.com/tuChaski/go-tacna-frontend/issues/90) depende de [T034 · Endpoints Premium](https://github.com/tuChaski/go-tacna-frontend/issues/67) y T063. Su etiqueta «Fase 4» pertenece al cronograma general del tablero. La numeración móvil de este documento organiza sus entregas en Fase 5.

### Evidencia y pendientes de Fase 4

- **4.1** integró registro, login, perfil, restauración y cierre. La persistencia segura se comprobó en el emulador y el usuario confirmó login y cierre en el teléfono. [Informe](spec/fase-4.1/informe.md)
- **4.2** integró asignación, inicio, posiciones y fin del conductor en primer plano. [Informe](spec/fase-4.2/informe.md)
- **4.3** comprobó movimiento en el teléfono y cero unidades después del fin. Quedan ficha y ETA detallados, transición con ficha abierta, recuperación de red, TalkBack y verificaciones de ubicación y caché. [Pendientes](spec/fase-4.3/task.md)
- **4.4** implementó filtro por micro en mapa, lista y contador. Se probaron dos unidades controladas y el flujo nativo con una unidad del servidor. [Informe](spec/fase-4.4/informe.md)

## Propuesta de orden para la Fase 6

La entrega 5.4 se cierra parcialmente. Su informe conserva la falta de ocupación actual del backend y las pruebas que se retomarán. Este orden organiza el trabajo móvil y mantiene los identificadores del tablero.

| Entrega | Trabajo y tareas vinculadas | Evidencia de salida |
| --- | --- | --- |
| 6.1 · Aceptación funcional y usabilidad | Retomar los pendientes Android de 4.3, 5.2, 5.3 y 5.4, avisos, permisos, caché, sesión y TalkBack. Relacionar T074, T103 y las tareas originales de cada función. | Matriz por escenario, dispositivo y resultado. Si el backend entrega ocupación o recuperación, integrar y verificar esas funciones antes de darlas por completas. |
| 6.2 · Pruebas de campo | T073, T104 y T105. Medir cobertura, recuperación, latencia, datos y batería durante una hora en una ruta de Tacna. | Mediciones reproducibles con condiciones de red, dispositivos, tiempos y resultados. |
| 6.3 · Correcciones e informe de calidad | T106. Corregir fallos encontrados, repetir los casos afectados y consolidar evidencia. | Informe con resultados, fallos resueltos, limitaciones y dependencias abiertas. |
| 6.3.1 · Pulido visual y experiencia de uso | Revisar integralmente las pantallas y flujos implementados, tomando Figma y los hallazgos de 6.2 como referencia. Vincular las tareas existentes de diseño, navegación y usabilidad al preparar la entrega. | Interfaz consistente y recorridos comprobados en Android, con evidencia visual, accesibilidad y regresiones funcionales verificadas antes de distribuir. |
| 6.4 · APK de prueba firmado | T107. Cerrada parcialmente el 4 de diciembre de 2026 por acuerdo del usuario. Entrega 1.0.0, código 2, instalada en Samsung. | Firma e integridad verificadas, arranque, mapa, catálogo, sesión y pruebas de catálogo y acceso por datos móviles. Los pendientes se retoman en 6.5. |
| 6.5 · Aceptación pública y cierre de entrega | Retomar seguimiento público, escenario de unidad asignada, correo de recuperación y conciliación de evidencia de T063, T065, T103, T106 y T107. | APK aceptado contra servicios públicos, resultados por flujo y limitaciones finales acordadas. |

Antes de crear spec/fase-6.1, volver a leer este documento y verificar en GitHub los criterios y el estado vigente de las tareas. Las subdivisiones 6.1–6.5 organizan la ejecución móvil.

Cada informe de fase incluirá un apartado «Qué falta del backend para completar esta fase». Registrará la versión revisada, las operaciones o datos faltantes, el impacto en el móvil y las pruebas necesarias para aceptar la entrega. Cuando el soporte esté disponible, indicará la evidencia que lo acredita.

## Pulido visual y experiencia de uso · Fase 6.3.1

**Objetivo acordado.** Consolidar una presentación ordenada y coherente de toda la app móvil sobre los flujos funcionales disponibles. Esta entrega se ejecutará después de las pruebas de campo de 6.2, dentro del cierre de calidad de 6.3 y antes de la distribución de 6.4.

### Alcance

- Revisar bienvenida, acceso, cuenta, favoritos, mapa del pasajero, ficha del micro y consola del conductor, incluidos sus estados de carga, vacío, error, permiso denegado y desconexión.
- Ajustar jerarquía de títulos, tipografía, espaciado, colores, iconos y superficies desde los componentes y tokens compartidos.
- Ordenar el selector de líneas, los controles del mapa, las fichas, los formularios y las acciones según su prioridad. Comprobar que la navegación conserva el recorrido línea → micro → ubicación.
- Revisar tamaños táctiles, contraste, etiquetas y foco de accesibilidad, texto ampliado, teclado y áreas seguras en pantallas de distintos tamaños.

### Forma de trabajo

Al preparar esta entrega, leer nuevamente contexto.md, consultar las páginas pertinentes de Figma y contrastar las tareas existentes del tablero. Elaborar en spec/fase-6.3.1 los archivos spec.md, plan.md y task.md con un inventario de pantallas, problemas observados y criterios de aceptación por flujo. Registrar qué referencias de diseño se mantienen y qué ajustes se acuerdan a partir del uso real.

Trabajar en una rama propia desde develop actualizado. Proponer los cambios por flujo y reutilizar los componentes comunes para propagar la coherencia visual. Conservar los contratos y verificar los comportamientos funcionales afectados. Si un ajuste exige una nueva función o dato del servidor, documentar esa dependencia y su alcance.

Los problemas visuales que impidan usar la app, como texto cortado, controles inaccesibles o navegación confusa, se corrigen durante la fase donde se detecten. Registrar el defecto y repetir el caso afectado. La revisión global de consistencia se concentra en 6.3.1.

### Criterios de cierre

- Recorrer en Android las pantallas inventariadas y sus estados, con capturas y resultados vinculados a cada cambio.
- Verificar pantallas pequeñas, texto ampliado, teclado y accesibilidad de las acciones principales.
- Confirmar la navegación de pasajero y conductor y repetir las pruebas funcionales afectadas, typecheck y lint.
- Consolidar un informe con lo realizado, cómo se implementó, evidencia visual y pendientes explícitos. La revisión visual precede a la preparación de distribución.

## Seguimiento por fase

La [constitución técnica](spec/contitution.md) define la arquitectura común. Cada fase usa `spec.md` para alcance y aceptación, `plan.md` para decisiones y dependencias, y `task.md` para resultados y evidencia. Una prueba pendiente conserva su referencia original y la fase donde se verificará. Para [T061](https://github.com/tuChaski/go-tacna-frontend/issues/29), la evidencia disponible es ejecución y navegación en Android físico mediante Expo Go.

Antes de crear una carpeta de trabajo en spec/, leer este contexto y contrastar las tareas de GitHub. Las nuevas ramas usarán nombres descriptivos en español, sin espacios ni tildes, con prefijo técnico feature/. Cuando exista una tarea específica, incluir su identificador según la guía Git del equipo.

## Ajuste de alcance acordado · 01/12/2026

El usuario pospone la ocupación actual del micro. Esta función se mantiene en el backlog y deja de condicionar el cierre de 6.1. Se continúa con ubicación, ETA, alertas, accesibilidad y las pruebas restantes. La capacidad nominal existente se conserva como dato de la unidad.

## Resultado técnico de 6.1 · 01/12/2026

La aceptación técnica de sesión, favoritos, ubicación, caché, planes y cercanía se consolidó en spec/fase-6.1/informe.md. Pasaron TypeScript, lint, 32 pruebas smoke y 62 pruebas UI. Permanecen abiertas escucha del tono, revisión auditiva y foco de TalkBack, usabilidad con participantes y rumbo visible en campo. El plan de 6.2 conserva mediciones de una hora. La ocupación actual continúa pospuesta.

## Auditoría y correcciones de 6.3 · 01/12/2026

La rama feature/movil-fase-6-3-calidad-correcciones parte de develop 206c66d. Se corrigió la pérdida de redirección al restaurar un rol antes de ready=true; las regresiones reproducen ambos roles y conservan la navegación al revalidar. Pasaron TypeScript, lint, 32 smoke y 65 UI. El inventario y el [informe 6.3](spec/fase-6.3/informe.md) separan resultados nuevos y heredados.

La auditoría del CSV de 6.2 corrigió una última muestra omitida en sus documentos: 21 muestras, elapsed final 1206 s, batería 75→73 %, todas sin carga y en primer plano. Se comprobó cierre .stop y restauración del tiempo de pantalla en emulador. Permanecen pendientes una hora en campo, consumo de datos, escucha del tono ampliado, evaluación auditiva/foco de TalkBack y usabilidad con participantes. La aceptación integral conserva estado parcial.

Expo Go cargó mediante npx expo start en Pixel_10a. Se observaron login y sesión persistida de pasajero y conductor. La reapertura por ADB tras cierre forzado necesitó repetir el enlace; el informe registra esta limitación para reproducirla y revisar el arranque en la entrega final.

Backend develop remoto confirmado en 6e8ea166; sin nuevos contratos faltantes para estas correcciones. Para campo y distribución siguen pendientes servidor accesible fuera de LAN, HTTPS y correo real de recuperación. El [inventario](spec/fase-6.3/inventario.md) prepara revisión visual 6.3.1 y condiciones de 6.4. No se ejecuta todavía el pulido integral ni la distribución.

## Avance de pulido visual 6.3.1 · 01/12/2026

En feature/movil-fase-6-3-1-pulido-visual se implementó una primera revisión de encabezados, acceso compacto a cuenta del pasajero, selector, fichas, bienvenida, formularios y tarjetas de cuenta/favoritos/conductor. Se conservan contratos, clientes y lógica de sesión/telemetría. El [informe de avance](spec/fase-6.3.1/informe.md) explica cambios, capturas y límites.

TypeScript, lint, 32 smoke y 67 UI aprobaron. Expo Go en Pixel_10a permitió comprobar acceso de ambos roles y pantallas principales; cuenta, favoritos y conductor se revisaron también a 360 dp y texto 150 %, restaurando ajustes. El 2 de diciembre se verificaron la ficha, los tres toques, el filtro y el cambio de línea con dos micros en Android. Se verificaron además el fin de recorrido desde la consola y la alerta visual Premium a 200 m en el emulador. El contraste con Figma/tablero permanece parcial. El 3 de diciembre el usuario descartó la prueba con participantes para esta fase. La fase sigue en ejecución, sin declarar distribución ni cierre integral.

### Trabajo futuro · Accesibilidad con TalkBack

Por decisión del equipo, la implementación de mejoras específicas para TalkBack y su aceptación quedan para una entrega futura. Al retomarla, abrir la ficha desde el marcador y desde la lista, escuchar el orden de lectura y comprobar que el foco regresa al micro de origen al cerrar. Corregir según el resultado y validar en un teléfono físico. La etiqueta «Micro 16» se observó en Android. La lectura y el retorno del foco siguen sin verificar. Este pendiente queda fuera del cierre actual de 6.3.1.

## Cierre parcial de 6.4 y próxima entrega 6.5

El 4 de diciembre de 2026 el usuario acordó cerrar 6.4 como entrega de APK de prueba con aceptación parcial y trasladar los pendientes a 6.5. Se entregó Go Tacna 1.0.0, código Android 2, paquete pe.gotacna.movil. Se verificaron certificado y SHA-256, instalación en Samsung Galaxy A55, arranque autónomo, Google Maps, catálogo público, ingreso como conductor, restauración y cierre de sesión. Catálogo e ingreso se repitieron mediante datos móviles. El informe conserva el error nativo del primer APK y su corrección en la segunda compilación. [Informe 6.4](spec/fase-6.4/informe.md)

### Alcance previsto de 6.5

1. Diagnosticar el servicio público de tiempo real. El socket conecta en www.go-tacna.site, pero la prueba no recibió route:joined tras route:join. Identificar revisión desplegada, proxy y registros del servicio, resolver la causa y comprobar el DTO esperado incluso con lista vacía.
2. Preparar una asignación pública de conductor, unidad y línea con autorización para datos de prueba. La cuenta usada ingresa y aparece sin unidad. Verificar inicio, recepción de posiciones recientes en el APK, fin del recorrido y retirada de la unidad.
3. Comprobar cambio de línea, recuperación de conexión y señal antigua en el paquete instalado. Repetir seguimiento mediante datos móviles. Verificar distancia y llegada con referencia válida y condiciones que permitan estimarlas.
4. Verificar recuperación de contraseña con correo recibido en una cuenta controlada. Confirmar proveedor y configuración del servidor y registrar solicitud, recuperación e ingreso posterior.
5. Conciliar T065 con el contrato vigente. El conductor usa HTTP para enviar coordenadas y el pasajero recibe Socket.IO. Asociar a T063 y T103 la evidencia del mapa y los tres toques, indicando desplazamientos adicionales, y consolidar T106/T107 según los resultados.
6. Revisar con el equipo los pendientes de campo heredados de 6.2, como la medición de una hora y consumo de datos, y decidir su ejecución o aceptación explícita antes de la entrega final.
7. Si las correcciones afectan al móvil, generar una candidata con código Android superior, verificar firma e integridad e instalar exactamente ese APK para repetir los casos afectados. Consolidar instrucciones de instalación, acceso del equipo a EAS y custodia de credenciales.
8. Redactar el informe final y actualizar las tareas con evidencia real. Registrar las limitaciones aceptadas y la decisión de entrega.

Antes de crear spec/fase-6.5 se debe volver a leer contexto.md y revisar el estado vigente de las tareas GitHub. El alcance concreto de ajustes finales se fijará con ese contraste.

Las referencias de inDrive quedaron documentadas para evaluación visual futura. Su implementación requiere definir el alcance de los cambios. TalkBack permanece en el apartado de trabajo futuro acordado y la ocupación de pasajeros continúa aplazada.

### Ampliación funcional acordada para 6.5

La fase 6.5 incorpora selección simultánea de líneas en el mapa. Invitado podrá seleccionar hasta dos líneas y una cuenta gratuita hasta tres. La implementación actual selecciona una sola línea y limita micros dentro de ella. Se prepararán cambios de interfaz, composición del mapa, suscripciones y control de cupos en backend. El cupo de líneas Premium y cualquier ajuste de micros por línea siguen pendientes de definición. El alcance y las comprobaciones están en spec/fase-6.5/spec.md, plan.md y task.md.
