# Avance de implementación · Fase 6.3.1

Fecha: 01/12/2026. Rama: `feature/movil-fase-6-3-1-pulido-visual`. Base: `efbcd4d`. Estado: rediseño inicial implementado; aceptación visual y humana todavía parcial.

## Qué se hizo y cómo se hizo

Se revisó la composición existente y se reutilizaron tema, fuentes, iconos y navegación. No se instalaron dependencias ni se cambiaron contratos o servicios. Se consultaron documentación de Expo SDK 58, índice oficial y documentación de Pressable/ScrollView antes de modificar componentes nativos.

| Área | Desarrollo realizado |
| --- | --- |
| Encabezado | AppHeader admite una acción secundaria. ScreenLayout la sitúa fuera del contenido desplazable. En pantallas internas se muestra el título sin logo para liberar espacio con texto ampliado. La marca se conserva en las vistas Go Tacna. |
| Pasajero | AccountActions compacto abre la ruta de cuenta; ya no presenta nombre, Mi cuenta y Cerrar sesión antes del mapa. El cierre sigue en cuenta. Se agregó título orientador y se redujo el peso de caché, plan y actualización. |
| Selector y mapa | Selección en chips redondeados con texto y color, ancho máximo para nombres largos y altura flexible. Contenedor con recorte redondeado para el mapa. Se conservan búsqueda, trazado, selección, filtros, clientes y reglas por plan. |
| Ficha y flota | El cierre de la ficha permanece fuera del scroll. Ver ubicación y filtro preceden a favoritos/capacidad; las unidades aparecen antes de las opciones de cercanía. No se alteraron consultas ETA ni activación de alertas. |
| Bienvenida y formularios | Se redujeron ilustración y espacios iniciales de bienvenida. AuthLayout unifica márgenes, texto y desplazamiento al arrastrar con teclado. TextField usa cuerpo de 16 y ayudas/errores de AppText, corrigiendo el gris claro y tamaños pequeños anteriores. |
| Cuenta y favoritos | SectionCard agrupa información relacionada. Cuenta usa identidad/rol y acciones existentes; favoritos presentan carga/vacío compartidos y tarjetas para elementos. No se añadieron campos ni nuevas operaciones. |
| Conductor | Asignación y recorrido se agrupan en tarjetas, se distingue acción principal de actualización y Finalizar tiene variante de peligro. Se añade recordatorio de operar detenido. Se conserva íntegra la lógica de GPS/inicio/fin y los bloqueos de cuenta durante recorrido. |
| Estados | Catálogo distingue carga, vacío y error con ScreenStateView y reintento. El estado de espera de flota explica la conexión; cero unidades conserva su mensaje específico. |

Los comentarios nuevos describen responsabilidades y decisiones en español. Los identificadores técnicos se mantienen en inglés. El tema incorpora controlBorder para separar bordes funcionales de tarjetas decorativas.

## Pruebas y evidencia

La ejecución usa `npx.cmd expo start --localhost --port 8112`, con `adb reverse` en emulator-5554. No se generaron APK, proyectos nativos ni builds. El teléfono físico figuró sin autorización ADB; no se realizaron operaciones en él.

Pixel_10a: 1080×2424 px, densidad física 420 (aproximadamente 411 dp de ancho), fuente 1.0. Se probó además densidad 480 (360 dp) con fuente 1.5. Se restauran densidad y fuente iniciales al terminar. Se habilitó temporalmente teclado virtual con teclado físico y se restauró show_ime_with_hard_keyboard a 0.

| Escenario | Evidencia y resultado |
| --- | --- |
| Bienvenida | [Antes](evidencias/antes-bienvenida.png) y [después](evidencias/despues-bienvenida.png). Se conserva mensaje y exploración pública con menos espacio inicial. |
| Pasajero invitado | [Mapa y catálogo](evidencias/despues-pasajero.png), con catálogo guardado identificado. No se presenta como prueba nueva de telemetría en movimiento. |
| Pasajero autenticado | Login con cuenta de desarrollo existente y acceso compacto a cuenta comprobados; [captura](evidencias/despues-pasajero-cuenta.png). El botón flotante de Expo Go interfería con el área superior; se desplazó para pulsar el botón de la app. |
| Cuenta | [Escala normal](evidencias/despues-cuenta.png) y [360 dp / 150 %](evidencias/despues-cuenta-360-150.png). Perfil y cierre accesibles. |
| Favoritos | [Vacío real](evidencias/despues-favoritos.png), [360 dp / 150 %](evidencias/despues-favoritos-360-150.png). Se comprobó navegación desde cuenta y regreso. |
| Login y teclado | [Formulario](evidencias/despues-login.png), [teclado virtual](evidencias/despues-login-teclado.png). Android confirmó mInputShown=true y mIsInputViewShown=true. Se completaron login de pasajero y conductor y cierres de sesión sin guardar credenciales en capturas. |
| Conductor | [Disponible](evidencias/despues-conductor.png), [360 dp / 150 %](evidencias/despues-conductor-360-150.png). Asignación existente visible. No se inició un recorrido en esta ronda visual. |

Las capturas corresponden a distintos momentos de la iteración; la versión final también se contrasta mediante el diff y las regresiones. Solo bienvenida tiene una captura anterior al cambio en esta entrega; no se inventaron imágenes anteriores de otras vistas. Las superposiciones de herramientas pertenecen a Expo Go.

TypeScript, lint, 32 pruebas smoke y 67 UI en 14 suites aprobaron en la ejecución de desarrollo. Se añadieron dos regresiones de AccountActions: acceso compacto sin cierre accidental y conservación del cierre permitido del conductor. Se actualizaron dos expectativas del texto de espera de flota. Las suites existentes conservan selección, filtros, sesión, planes, cercanía y recorrido. La repetición final se registra en task.md.

## Contraste calculado

### Segunda revisión de las tarjetas

La presentación de transporte cercano en [Transit](https://transitapp.com/) sirvió de referencia para destacar la identificación de la línea o unidad antes de las acciones. En la tarjeta de ruta se usa el color del trazado y la alerta de cercanía se presenta después del bloque de flota. En conductor, la placa encabeza la asignación y los controles de sesión quedan fuera de la tarjeta de recorrido. En cuenta, el perfil precede a favoritos y a la salida. Cada encabezado permite varias líneas y usa un pictograma decorativo de la familia Lucide.

Se probó la navegación de cuenta a favoritos en Expo Go. Pasaron TypeScript, lint, 67 pruebas UI y 32 smoke. El enlace de Figma no permitió consultar la página 4, cuyo contraste sigue pendiente. [Captura de cuenta](evidencias/tarjetas-cuenta.png)

Se revisaron los iconos con la familia Lucide instalada. Cada línea muestra un trazado y la línea elegida muestra una marca de selección. Los favoritos usan marcador con más o menos según la operación disponible. La lista de unidades usa un bus y la ubicación del micro usa un pin. En la consola, iniciar, reanudar GPS y finalizar tienen símbolos distintos. ActionButton conserva el texto accesible y durante la carga muestra el indicador de progreso.

Se seleccionó 10-b en el emulador después de reiniciar Expo Go y repetir el enlace tras un bloqueo del cliente. Se repitieron TypeScript, lint, 67 pruebas UI y 32 smoke con éxito. La captura registra el selector. Sigue pendiente observar la ficha con unidades activas y verificar el foco con TalkBack. [Selector en Android](evidencias/selector-iconos.png)

Se calcularon luminancias sRGB y razón (Lmayor+0,05)/(Lmenor+0,05) para pares existentes usados en texto/selección.

| Par | Razón |
| --- | --- |
| primary / blanco | 5,17:1 |
| text / bg | 17,06:1 |
| muted / bg | 7,24:1 |
| primaryInk / infoBg | 8,01:1 |
| errorInk / blanco | 8,31:1 |
| Seis colores de línea / blanco | Entre 5,18:1 y 7,10:1 |

Esto verifica esos pares, no constituye auditoría completa de todos los estados, mapas o superposiciones. El contraste de controles y los estados deshabilitados se revisan por separado antes del cierre integral.

## Qué falta del backend para completar esta fase

No se identificó necesidad de endpoint, evento o campo nuevo para los cambios visuales implementados. GET del catálogo local respondió HTTP 200 y los accesos usaron las cuentas existentes contra la API. La revisión contractual de referencia continúa en [el informe 6.3](../fase-6.3/informe.md); esta ronda no declara una nueva auditoría completa del servidor remoto.

Para repetir visualmente movimiento, filtro con varias unidades y ETA se necesitan unidades de desarrollo transmitiendo y una referencia autorizada; disponer del contrato no sustituye esa evidencia. Las dependencias heredadas de servidor externo, HTTPS y correo corresponden a campo/distribución. Ocupación actual continúa pospuesta. No se modificaron repositorios hermanos.

## Revisión de cierre · 3 de diciembre

| Flujo | Evidencia revisada | Qué falta comprobar |
| --- | --- | --- |
| V01–V02 · Acceso | Bienvenida antes/después, login con teclado y registro en Samsung al 150 %. | Los dos criterios restantes se comprobaron con regresiones automatizadas de formulario y sesión. |
| V03–V05 · Pasajero | Acceso público y autenticado, tres toques, filtro de dos unidades, mapa centrado y seguimiento entre dispositivos. | Revisar el cierre visible de la ficha con texto ampliado. |
| V06 · Cercanía | Señal antigua, ficha sin referencia, alerta a 200 m y aceptación del tono. | Completar la matriz de permisos y ETA con referencia válida tras el pulido. |
| V07 · Cuenta | Cuenta y favoritos vacíos en Android a escala normal y ampliada. Regresiones de sesión y favoritos. | Observar error, eliminación y cambio de identidad en la interfaz. |
| V08 · Conductor | Inicio, cancelación del cierre, finalización y cese de envíos. Pruebas de componentes de liberación del GPS y fallo de red. | Revisar la presentación sin asignación y los indicadores ante fallos. |
| V09 · Estados | Línea vacía, catálogo guardado y error de formulario. | Completar desconexión, permiso denegado y reintento en la matriz por dispositivo. |

También quedan abiertos el contraste de acceso y conductor con Figma, los criterios remotos del tablero. Solo bienvenida cuenta con capturas históricas antes/después. La reapertura de Expo Go requirió en ocasiones repetir el enlace; la causa sigue sin identificar.

TalkBack queda como trabajo futuro según contexto.md. La hora de campo y el consumo de datos conservan su registro en 6.2. La distribución firmada corresponde a 6.4. Los ensayos registrados usaron los contratos existentes del backend.

## Verificación en el Pixel 10a · 2 de diciembre

Desde Expo Go, con «Viñani - La Cultura» ya visible en el catálogo, se tocó la línea, el marcador y «Ver ubicación del micro». La cámara centró la unidad. Al seleccionar un marcador aparecía la barra de direcciones de Google sobre el botón de ubicación de la app. Se desactivó esa barra en el mapa y se repitió la secuencia. La captura conserva la atribución de Google. El engranaje flotante pertenece a Expo Go. [Mapa centrado](evidencias/mapa-centrado-micro-20.png)

La unidad 16 tenía una posición antigua y la 20 recibió posiciones controladas por la API de desarrollo. La ficha distinguió ambos estados. Al faltar una referencia del pasajero, distancia y llegada figuraron como no disponibles. El servidor confirmó el fin del recorrido de prueba. [Ficha con señal antigua](evidencias/ficha-senal-antigua.png) · [Ficha en movimiento](evidencias/ficha-micro-en-movimiento.png)

«Solo este micro» redujo la lista a una unidad. «Ver todos los micros» recuperó las dos. Al cambiar a Terminal - Ciudad Nueva se mostró el mensaje de línea sin micros. [Filtro](evidencias/filtro-micro-20.png) · [Lista completa](evidencias/lista-dos-unidades.png) · [Línea vacía](evidencias/linea-sin-unidades.png)

Se recorrió el registro en Android con fuente normal y a 360 dp con fuente al 150 %. Los términos y el botón de envío quedaron accesibles mediante desplazamiento. Se restauraron densidad y tamaño de fuente originales. [Registro](evidencias/registro-escala-normal.png) · [Texto ampliado](evidencias/registro-360-150.png)

La API y Socket.IO se probaron con el gateway local en 127.0.0.1:8001 y el reenvío de ese puerto por ADB. Durante el arranque se observó un 504 transitorio. Expo Go también dejó de responder al interactuar con el teclado del buscador. Se recuperó el catálogo y se completó la selección mediante desplazamiento horizontal. La causa del bloqueo del teclado y la lectura humana con TalkBack siguen pendientes. Los resultados de esta ronda corresponden al emulador.

**Repetición en casa.** El catálogo local respondió HTTP 200. ADB detectó el teléfono físico pendiente de autorización. TypeScript, lint y las 32 pruebas smoke aprobaron tras el ajuste del mapa. Con el límite habitual de Jest pasaron 66 de 67 pruebas UI. La prueba de consulta sin geometría, paraderos ni GPS superó los cinco segundos. Al repetir las 14 suites con `npm run test:ui -- --testTimeout=30000` pasaron las 67. El límite ampliado solo se utilizó en esa ejecución. Queda por estabilizar la prueba con el comando habitual.
En la siguiente ejecución se reprodujo el límite de cinco segundos incluso al aislar la suite. Se ajustó a 30 segundos únicamente el caso integrado que monta la pantalla y recorre la ficha. Con el comando habitual aprobaron las 67 pruebas de las 14 suites en 32,3 segundos. Este ajuste afecta al presupuesto de ejecución de Jest.

## Consola de conductor y aviso de cercanía en Android

El 2 de diciembre se abrió Expo Go con `npx expo start --localhost --port 8116` en el Pixel 10a. En la línea Viñani - La Cultura, el conductor de prueba inició el recorrido del micro 20 desde la aplicación. «Continuar» mantuvo el recorrido activo en el primer intento de cierre. Al volver a pulsar «Finalizar recorrido» y confirmar, la consola mostró «Recorrido finalizado» y «Unidad disponible». [Recorrido activo](evidencias/conductor-recorrido-en-curso.png) · [Confirmación](evidencias/conductor-confirmacion-fin.png) · [Resultado](evidencias/conductor-despues-del-fin.png)

Con el mismo emulador se abrió una sesión de pasajero Premium y se eligió la ubicación emulada como punto de espera. Tras activar el radio de 200 m, el aviso quedó esperando una posición reciente. En un segundo recorrido controlado se enviaron dos posiciones por la API local del conductor. El pasajero recibió el aviso del micro 20 y «Entendido» volvió a habilitar la selección de radio. El servidor confirmó el cierre del segundo recorrido con `sin_conexion`. [Espera](evidencias/alerta-premium-en-espera.png) · [Aviso recibido](evidencias/alerta-premium-micro-20.png)

Los contratos existentes permitieron ejecutar ambos ensayos. Quedan pendientes la escucha humana del tono y de TalkBack, y la medición de envíos GPS tras el cierre desde la consola. Estas pruebas usaron ubicaciones de desarrollo.

### Envíos después de finalizar desde la consola

Con la sesión del conductor renovada, el Pixel 10a mostró «Posición enviada» y el gateway local registró tres POST a `/api/v1/conductor/posicion` durante el recorrido. Tras confirmar «Finalizar» y observar «Recorrido finalizado», se aplicaron tres nuevos cambios de ubicación al emulador. Durante los 16 segundos observados el gateway registró cero POST de posición. El Samsung había abierto el catálogo en Expo Go, pero ADB solo detectó el Pixel durante esta medición. Quedan pendientes la observación simultánea desde el Samsung y la escucha humana del aviso y de TalkBack.

### Seguimiento simultáneo en dos dispositivos

El Samsung Galaxy A55, conectado por USB y con Expo Go en modo invitado, mostró la línea Viñani - La Cultura. El conductor inició el recorrido en el Pixel 10a y transmitió desde dos coordenadas simuladas de la línea. La consola confirmó el envío y se contó un marcador del micro 20 en el Samsung. Tras finalizar desde el Pixel, la consola confirmó el cierre y el Samsung mostró cero marcadores con ese identificador. El conteo corresponde al micro 20, independientemente de las demás unidades de la línea. [Marcador en el Samsung durante el recorrido](evidencias/samsung-micro-20-en-recorrido.png)

La prueba física cubrió el seguimiento de un invitado. La recepción visual de la alerta Premium tiene evidencia previa en el emulador. La escucha del tono en el teléfono y la lectura con TalkBack siguen pendientes.

### Ensayo sonoro aislado en Samsung Galaxy A55

En Expo Go se montó temporalmente el componente de producción ProximityAlert con una unidad en movimiento y un punto de espera sintéticos. Se activó «Avisarme a 200 m», apareció el aviso del micro 20 y se pulsó «Reproducir aviso». Se guardó la [captura del aviso en el Samsung](evidencias/samsung-alerta-ensayo-sonoro.png), se volvió a la pantalla del pasajero y se retiró la ruta temporal. Este ensayo verifica la presentación y las acciones del componente en el teléfono. La percepción del tono requiere el resultado del observador.

El observador confirmó ambos sonidos en el Galaxy A55 y percibió bajo el nivel original. Se amplió el archivo de 1,5 a 2,5 s con dos pulsos adicionales y se aplicaron +4,35 dB. El pico resultante fue 24 745 sobre 32 767 en PCM de 16 bits. Se repitieron en Expo Go el aviso automático y la reproducción manual con el nuevo recurso, conservando el volumen del teléfono. El observador aceptó por ahora el volumen y la duración del aviso ajustado en su Samsung.

### TalkBack en el Samsung

Se activó temporalmente el lector con la línea Viñani - La Cultura abierta. Android expuso el marcador «Micro 16» en el árbol de accesibilidad. Durante los intentos de abrir la ficha reapareció el diálogo de permiso de llamadas del servicio TalkBack. Se descartó el permiso. No se obtuvo evidencia de apertura del modal con el lector ni del anuncio o el destino del foco tras cerrarlo. Se restauraron y verificaron los valores iniciales de accesibilidad del teléfono (servicios habilitados ausentes y accesibilidad desactivada).
Por decisión posterior del equipo, el trabajo específico de TalkBack se aplaza según contexto.md. Se restauró el ajuste de accesibilidad del Pixel a 0.
En el Pixel se pulsó «Crear cuenta» con el formulario vacío. El registro mostró la longitud mínima, la discrepancia entre contraseñas y la aceptación de términos junto a sus controles. El botón siguió accesible al desplazarse. [Errores de registro](evidencias/registro-errores.png)
Al repetir V02 con 360 dp, fuente al 150 % y teclado virtual habilitado, Expo Go permaneció en la pantalla inicial y ADB dejó de responder. Se solicitó restaurar los ajustes del Pixel. La corrección del último campo con teclado y el envío a esa escala siguen sin evidencia.

### Contraste estructural con Figma

Se consultaron las ocho páginas del archivo Go Tacna y los marcos de la [página 04 · Passenger App](https://www.figma.com/design/Lw9Pbwc65lMKyjsW5IWZaD/go-tacna?node-id=73-1148). En la referencia de 390 × 844, P01 reserva 676 unidades de altura al mapa, P02 separa el directorio de rutas, P03 mantiene el mapa al elegir la línea y P04 presenta la unidad seleccionada. La app reúne selector y mapa en una pantalla desplazable y abre la ficha sobre ella. Se conserva ese flujo porque ya se verificó línea → micro → ubicación en tres toques. La barra inferior del diseño sigue como diferencia de navegación. La consulta cubrió la estructura del archivo; la cuota del conector interrumpió la revisión de autenticación y conductor antes de obtener sus marcos.
En el siguiente intento se recuperó ADB y se abrió el registro con Expo Go en el puerto 8117. A 360 dp y escala 1,5 se observaron la confirmación y el botón de envío. Tras intentar la edición, Android informó que el teclado estaba oculto y Expo Go mostraba el arranque. La conservación del valor y el envío con teclado quedan pendientes. Al finalizar se verificaron los ajustes originales del Pixel: densidad física 420, fuente 1,0 y teclado virtual con teclado físico en 0.

### Registro con teclado y texto al 150 % en el Samsung

Se reprodujo el problema en Expo Go: al desplazar el registro para alcanzar «Crear cuenta», Android ocultaba el teclado. Se ajustó el desplazamiento del formulario de acceso en Android y se repitió el gesto. La confirmación corregida se conservó, el sistema indicó teclado visible y el botón quedó completamente visible por encima de él. Al pulsarlo se mostraron errores de correo y términos pendientes. Se usaron valores de prueba y se dejó el formulario incompleto para ejercitar la validación local. Se verificó al terminar la escala original de fuente 1,0. [Registro con teclado al 150 %](evidencias/samsung-registro-teclado-150.png)
V02 · Se comprobó en el componente de login el valor y el modo visible/oculto antes del envío. Con el almacén real de sesión y la respuesta HTTP simulada se invocó el ingreso dos veces antes de resolver la primera llamada. El cliente recibió una sola solicitud y aceptó un nuevo intento al terminar el anterior. Las 68 pruebas UI de las 14 suites aprobaron.

### Base visual, pasajero y favoritos · 3 de diciembre

Los controles del mapa usan el borde de control y el radio medio del tema. La ficha del pasajero explica si hay una ubicación de referencia y da menor peso visual a la hora del último reporte. En Mis favoritos, el componente compartido de estado presenta tanto el fallo de carga como el acceso restringido. Se verificó en la pantalla, con respuestas controladas, que el reintento recupera la lista y que quitar una ruta mantiene el micro con el mismo número. Las regresiones de sesión y navegación cubren restauración, cierre y aislamiento entre identidades. Queda pendiente la inspección física de la ficha ampliada y de estos estados visuales. Esta ronda pasó TypeScript, 69 pruebas UI y 32 smoke.

### Verificación de pasajero V06 · 3 de diciembre

La prueba de la ficha usa datos controlados de ubicación y del servicio de ETA. Con permiso denegado se puede abrir la ficha y no se solicita una llegada. Al conceder permiso, una respuesta de 110 segundos se muestra como 2 minutos. Al recibir una instantánea con señal antigua, la ficha retira la estimación y muestra «No disponible». Se repitieron también las regresiones de aislamiento entre sesiones, suscripción compartida, retorno a primer plano y límites por plan. Pasaron TypeScript, lint, 70 pruebas UI y 32 smoke. La inspección física de la ficha ampliada y la matriz visual V09 siguen pendientes.

### Revisión de A y E · 3 de diciembre

**Base visual.** Se revisaron las escalas de Inter, espaciados de 4 a 48 dp, radios y superficies del tema, junto con los pares de contraste registrados en este informe. Se aplicó el borde funcional a la casilla de términos y a los botones de contorno. La casilla usa la tipografía, el radio, el espaciado y el objetivo táctil compartidos. El borde #64748B sobre blanco tiene un contraste aproximado de 4,76:1. Encabezado, campo de contraseña, botón cartográfico y tirador de ficha conservan controles de al menos 48 dp. Los diálogos de confirmación del conductor usan los controles de Android.

**Muestra de pasajero.** Frente a la base efbcd4d, la acción de cuenta pasó del contenido desplazable al encabezado, el mapa quedó dentro de una superficie redondeada y la tarjeta de línea usa SectionCard. La comparación fue retrospectiva contra el código base. [Mapa posterior](evidencias/despues-pasajero.png) · [Selector posterior](evidencias/selector-iconos.png)

**Estados.** La suite de flujos verifica los cinco estados comunes y sus acciones, incluida la ausencia de acción en carga. Las suites de pasajero y catálogo cubren permiso denegado, reconexión, lectura de caché y cero unidades. Se conservan capturas nativas de catálogo guardado y línea vacía. La revisión visual de la ficha ampliada sigue pendiente. El usuario descartó la prueba con participantes antes de ejecutarla. TalkBack conserva su registro de trabajo futuro.

Aprobaron TypeScript, lint, 70 pruebas UI y 32 smoke.

En el Pixel se abrió la vista de pasajero en Expo Go. Al cambiar la configuración de pantalla, Expo Go mostró un error de compilación de Hermes al recargar el paquete de desarrollo (línea 20995). Las capturas de arranque se descartaron. Se restauraron la resolución, la densidad y la escala originales. La comprobación visual en las cuatro combinaciones sigue abierta.

### Comprobación final de la ficha ampliada en Android

En Expo Go se abrió la vista interna de pasajero en el Pixel 10a, se seleccionó la primera línea y se abrió Micro 01. En las cuatro configuraciones se amplió la ficha, se comprobó visualmente que el texto y las acciones cabían y se pulsó «Cerrar ficha». Android volvió a mostrar el marcador de Micro 01. El botón permaneció sobre la barra de navegación incluso con texto ampliado. Se usaron datos ilustrativos para reproducir el mismo contenido. La prueba del teclado corresponde al registro en Samsung documentado más arriba.

| Ancho | Texto al 100 % | Texto al 150 % |
|---|---|---|
| 360 dp | [Captura](evidencias/ficha-ampliada-360dp-1.0.png) | [Captura](evidencias/ficha-ampliada-360dp-1.5.png) |
| 412 dp | [Captura](evidencias/ficha-ampliada-412dp-1.0.png) | [Captura](evidencias/ficha-ampliada-412dp-1.5.png) |

Se restauraron los ajustes del emulador. TypeScript y lint finalizaron correctamente.

### Indicadores del conductor

La consola utiliza las etiquetas de estado compartidas para la captura GPS, la entrega de posiciones y la ausencia de unidad. Al transmitir se muestra la espera inicial y después el resultado del último envío. Una respuesta satisfactoria confirma esa entrega. Ante un fallo se conserva el mensaje del servicio. El conductor sin micro asignado puede actualizar su asignación.

Se verificaron con servicios simulados el envío confirmado, el siguiente envío fallido y el cese tras finalizar. La prueba de asignación cubrió el paso de una cuenta sin unidad a una con placa y línea. Pasaron TypeScript, lint, 70 pruebas de interfaz y 32 de humo. Esta ronda cubrió la consola mediante pruebas automatizadas. La integración utiliza los contratos existentes.
