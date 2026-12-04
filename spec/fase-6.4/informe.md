# Fase 6.4 · Informe de preparación

Estado al 3 de diciembre de 2026. La revisión de partida es `c427353` y la configuración de entrega se encuentra en el árbol de trabajo de la rama.

## Qué se hizo y cómo se hizo

Se preparó el perfil EAS `production` con entorno de producción y salida APK. La configuración dinámica de Expo conserva los ajustes de app.json y añade el plugin instalado de react-native-maps. Este recibe la clave Android desde el entorno. Se validó su resolución con un valor temporal mediante Expo config. La verificación de los mosaicos con el certificado de producción requiere el APK firmado.

| Dependencia | Resultado del contraste |
|---|---|
| T063 | El catálogo público, el trazado, el filtro de unidades y la ficha tienen evidencia en Android. El Samsung mostró el micro 20 en la línea Viñani - La Cultura. |
| T065 | El conductor envía coordenadas por HTTP a `/api/v1/conductor/posicion`. El pasajero recibe los cambios en la sala de la línea por Socket.IO. Se observó la aparición y retirada del micro entre Pixel y Samsung. El texto de la tarea pide envío del conductor por WebSocket. Queda conciliar esa descripción con el contrato vigente. |
| T103 | El informe anterior acredita el flujo línea → micro → ubicación en tres toques. La evidencia del Samsung acredita la aparición de la unidad. La repetición en Samsung de esta fase se detalla a continuación. |

Fuente de evidencia histórica y capturas de los dispositivos. [Informe 6.3.1](../fase-6.3.1/informe.md)

## Validaciones de esta rama

TypeScript y lint finalizaron correctamente. Pasaron 70 pruebas de interfaz en 14 suites y 32 pruebas de humo. Metro respondió en el puerto 8124 tras iniciar Expo. ADB mostró el Samsung y el Pixel como pendientes de autorización al intentar abrir la pantalla de pasajero. La autorización y los recorridos se completaron posteriormente en el Samsung, como se registra en las secciones siguientes.

## Identidad y firma

Expo resolvió la versión visible 1.0.0 y el identificador actual `com.anonymous.rutasentiemporealmovil`. La configuración consultada carece de código de versión Android explícito y de identificador del proyecto EAS. Falta confirmar la identidad definitiva, el proyecto del equipo, la clave de firma y las restricciones de Google Maps para el paquete y la huella pública del certificado.

## Qué falta del backend o del entorno

La configuración local apunta la API y el servicio de tiempo real a HTTP en 127.0.0.1. Para aceptar la entrega se necesitan los orígenes públicos del entorno y comprobar HTTPS, Socket.IO desde datos móviles y la entrega real del correo de recuperación. Esta ronda no establece que falten endpoints. La instalación, la firma y las pruebas desde datos móviles quedan abiertas hasta disponer del artefacto y los servicios de entrega.

### Regresión en Samsung Galaxy A55

Se recuperó la conexión USB en el SM-A556E. Con Expo Go y reenvío local de puertos, el catálogo REST respondió HTTP 200 y Socket.IO confirmó la suscripción a la línea 16 con una unidad. En el catálogo público se desplazó el selector hasta dejar visible Viñani - La Cultura. Desde ahí se registraron tres pulsaciones:

1. Elegir Viñani - La Cultura. Apareció el marcador Micro 16.
2. Tocar el marcador. La ficha indicó señal antigua, distancia y llegada no disponibles.
3. Tras desplazar el contenido de la ficha para alcanzar «Ver ubicación del micro», pulsar esa acción. La ficha se cerró y el marcador pasó del extremo superior al centro horizontal del mapa.

El flujo necesitó tres pulsaciones y desplazamientos adicionales para acceder a la línea y a la acción. La prueba acredita localizar la última posición disponible. El micro figuraba desconectado. También se recorrieron el regreso a bienvenida y la apertura del formulario de acceso. El acceso autenticado y la recepción de una posición reciente se completaron posteriormente en Expo Go. [Captura final en el Samsung](t103-samsung.png)

### Disponibilidad para la prueba autenticada y en vivo

Se consultó el catálogo local y el estado inicial por Socket.IO de las diez líneas activas. Nueve salas devolvieron cero unidades. La línea 16 devolvió un micro desconectado con un reporte de más de tres días. En ese momento no había telemetría reciente que permitiera comprobar movimiento. El ingreso por API con la cuenta de prueba de conductor facilitada anteriormente devolvió HTTP 401. Se realizó un solo intento. Tras reintentar la conexión USB, el Samsung dejó de aparecer en ADB. Estos obstáculos se resolvieron posteriormente usando la cuenta inicial del backend y el ensayo descrito más abajo.

### Configuración Android previa a la firma

La introspección de Expo produjo una única entrada de metadatos com.google.android.geo.API_KEY en la aplicación Android, con el valor temporal suministrado para la prueba. El SDK local dispone de apksigner en Build Tools 36.0.0 y 37.0.0. La validación de restricciones en Google Maps requiere el certificado de la entrega. Se volvió a iniciar Metro en 8124 y el catálogo REST respondió HTTP 200 desde el equipo. ADB reportó el Pixel pendiente de autorización después de reconectar. El Samsung no figuró en la lista de dispositivos.

### Acceso autenticado en el Samsung

En Expo Go se ingresó desde el formulario con la cuenta de conductor de los datos iniciales del backend de desarrollo. Se comprobó la navegación a Modo conductor, la unidad V1A-101 en Ruta Centro - Mercado y los indicadores «Unidad disponible» y «Captura GPS detenida». La sesión quedó abierta en esa pantalla.

### Seguimiento con posición reciente en el Samsung

Se usó la cuenta de desarrollo asignada a V1A-101 para iniciar un recorrido en la ruta 4, Centro - Mercado. Se enviaron dos posiciones sintéticas del trazado mediante la API del conductor. El primer intento encontró una suscripción sin confirmar en el teléfono. Tras reabrir Expo Go y volver a seleccionar la línea, el Samsung permitió abrir la ficha del micro 19. La captura muestra «moviendo · Señal reciente» y el último reporte a las 5:07:24 p. m. Distancia y llegada figuraron como no disponibles al faltar un punto de referencia. [Ficha del micro 19 en Samsung](seguimiento-samsung.png)

Tras el ensayo, la sala 4 devolvió cero unidades y el perfil del conductor confirmó la unidad disponible y el estado operativo sin conexión. Esta comprobación cubre la recepción del pasajero en Expo Go con una emisión por API en desarrollo. La validación del APK instalado y el uso desde datos móviles siguen abiertos.

### Novedades remotas del backend

Se consultaron las referencias remotas. Develop continúa en 6e8ea1663e2285fa5dd79fa15058cc252436ee0a, igual que la revisión local. La rama feat/importar-rutas-simular-micro apunta a 05cc84b0d576f3aea83ffd4bf7116a50c9f703b1. Su commit incorpora un comando Laravel para importar recorridos con vista previa y aplicación explícita, un simulador Python que recorre la geometría usando la API HTTP del conductor, pruebas y una guía operativa. El conjunto de datos de rutas permanece como archivo local.

El simulador requiere una asignación de conductor y micro coincidente con la ruta, envía posiciones cada dos segundos y finaliza el recorrido al terminar. Permite reutilizar una herramienta del backend para futuras regresiones móviles. La revisión consultada de develop conserva los endpoints de recuperación de contraseña y de posiciones del conductor. El ejemplo de correo usa MAIL_MAILER=log. Continúan por verificar los servicios públicos HTTPS y el envío real de correo en el entorno de entrega.

Fuente del cambio inspeccionado. [Commit de importación y simulación](https://github.com/tuChaski/go-tacna-backend/commit/05cc84b0d576f3aea83ffd4bf7116a50c9f703b1)

### Dependencias de la cuenta de distribución

La comprobación local de Expo encontró el archivo de estado, pero carece de una sesión autenticada. La aplicación tampoco declara un projectId de EAS. Para continuar con la firma y la entrega se solicitó identificar la cuenta u organización y el proyecto del equipo, junto con los orígenes HTTPS públicos. El identificador Android actual continúa pendiente de confirmación antes de emitir la primera entrega.

## Pendientes detallados para terminar la fase 6.4

Este apartado expresa el estado actual de cierre. Las incidencias de conexión descritas antes corresponden a intentos anteriores. El catálogo, el acceso del conductor y la recepción de posiciones recientes ya cuentan con evidencia en Expo Go. La entrega instalable conserva las tareas siguientes.

### 1. Cuenta del equipo y proyecto Expo/EAS

**Estado comprobado.** El equipo local carece de sesión Expo autenticada y la configuración móvil carece de projectId. Está preparado el perfil production en eas.json.

**Para qué se usará.** El proyecto EAS asociará la compilación, las credenciales Android y los artefactos a una cuenta del equipo. Permitirá repetir las compilaciones y reconocer a qué aplicación pertenece cada entrega.

**Cómo se completará.** El responsable indicará la cuenta u organización propietaria. Se iniciará sesión en EAS, se seleccionará el proyecto existente o se creará uno para Go Tacna y se vinculará su identificador a la configuración móvil. Se comprobará el acceso del equipo al proyecto.

**Evidencia de cierre.** Propietario, nombre e ID del proyecto registrados y configuración resuelta con ese ID. Las contraseñas y sesiones de acceso se conservarán en el gestor de credenciales.

### 2. Identidad Android y versión de entrega

**Estado comprobado.** El identificador configurado es com.anonymous.rutasentiemporealmovil y la versión visible es 1.0.0. Falta confirmar si ese identificador será el definitivo y definir el código de versión Android.

**Para qué se usará.** Android utiliza el identificador para reconocer la aplicación y el código de versión para aceptar sus actualizaciones. Google Maps utiliza ese identificador junto con el certificado para autorizar la clave.

**Cómo se completará.** Confirmar con el equipo si ya existe una entrega instalada que deba actualizarse. Elegir o conservar el identificador correspondiente y configurar un código de versión coherente con las entregas previas. Revisar los valores finales con Expo config antes de compilar.

**Evidencia de cierre.** Identificador, versión visible y código de versión de la candidata registrados en el informe y comprobados después en el APK.

### 3. Clave de firma Android

**Estado comprobado.** Se dispone de apksigner local. La clave y el certificado de la entrega están pendientes de comprobación.

**Para qué se usará.** La firma identifica al responsable del paquete y permite instalar actualizaciones compatibles con las versiones firmadas con la misma identidad.

**Cómo se completará.** Comprobar si el equipo conserva una clave anterior. Si corresponde a la primera entrega, preparar la clave mediante el flujo de credenciales EAS. Acordar su custodia y recuperación. Después de compilar, inspeccionar el certificado del APK con apksigner.

**Evidencia de cierre.** Firma válida, huella pública del certificado y responsable de custodia registrados. La clave privada y sus contraseñas se guardarán en el almacén de credenciales del equipo.

### 4. Google Maps autorizado para el APK

**Estado comprobado.** Expo incorpora al manifiesto la entrada de clave de Google Maps mediante el plugin. Se probó con un valor temporal. Falta verificar una clave habilitada para la aplicación firmada.

**Para qué se usará.** El paquete instalado necesita cargar los mapas nativos y mostrar las calles bajo el trazado y los marcadores.

**Cómo se completará.** Configurar en Google Cloud el acceso al Maps SDK for Android y las restricciones del paquete definitivo y la huella del certificado que corresponda. Proporcionar la clave al entorno de compilación. Abrir el APK en el Samsung y comprobar que aparecen las calles y las atribuciones del proveedor.

**Evidencia de cierre.** Mapa cargado en el APK firmado y registro de la identidad autorizada. La prueba anterior con Expo Go utiliza una aplicación anfitriona y debe repetirse con el paquete de entrega.

### 5. API y tiempo real accesibles desde datos móviles

**Estado comprobado.** El entorno probado usa HTTP en 127.0.0.1 y reenvío USB. Los servicios locales respondieron correctamente. Falta identificar y probar los orígenes públicos de entrega.

**Para qué se usará.** Un usuario debe consultar rutas, iniciar sesión y recibir ubicaciones desde una red externa. La dirección incorporada a la aplicación debe resolver al servidor compartido.

**Cómo se completará.** Backend e infraestructura deberán proporcionar el origen HTTPS de la API con su prefijo y el origen del servicio Socket.IO. Configurar DNS, certificados, proxy, acceso público y transporte de tiempo real según su despliegue. Incorporar los valores EXPO_PUBLIC_API_BASE_URL y EXPO_PUBLIC_WS_URL al entorno production de EAS. Comprobar el catálogo y la suscripción a una línea desde el Samsung con datos móviles y el USB desconectado.

**Evidencia de cierre.** URLs registradas, certificado válido, catálogo recibido e intercambio de eventos observado desde una red externa. Registrar las revisiones desplegadas del backend y del servicio de tiempo real.

### 6. Correo de recuperación de contraseña

**Estado comprobado.** El backend dispone de endpoints de recuperación y su archivo de ejemplo usa MAIL_MAILER=log. El envío de correo real del entorno de entrega sigue pendiente de verificación.

**Para qué se usará.** El pasajero o conductor podrá recuperar su cuenta mediante el mensaje enviado a su correo.

**Cómo se completará.** El responsable del backend configurará el proveedor de correo, remitente, credenciales y dirección de recuperación adecuada al cliente. Con una cuenta controlada se solicitará la recuperación y se comprobarán recepción, uso del código o enlace y acceso posterior. Registrar el resultado con datos de prueba.

**Evidencia de cierre.** Recuperación completa registrada. Si el equipo decide entregar con esta limitación, deberá quedar expresamente aceptada y descrita en las instrucciones de entrega.

### 7. Candidata de distribución y generación del APK

**Estado comprobado.** El perfil production produce APK. La compilación y el archivo firmado siguen pendientes. El trabajo de esta rama está local.

**Para qué se usará.** El APK permitirá instalar y ejecutar Go Tacna de forma autónoma en Android.

**Cómo se completará.** Resolver los datos de identidad, proyecto, firma y servicios anteriores. Registrar la autorización de distribución prevista en el plan. Fijar la revisión candidata, ejecutar los controles que correspondan a los cambios finales y lanzar la compilación EAS con el perfil production. Revisar cualquier fallo antes de reintentar.

**Evidencia de cierre.** Compilación completada, revisión de origen, versión, enlace de descarga controlado, fecha y resultado de verificación de firma. Calcular el SHA-256 del APK para identificar exactamente el archivo que se instalará.

### 8. Instalación y aceptación del paquete firmado

**Estado comprobado.** Las pruebas de esta fase se hicieron con Expo Go. Falta instalar el APK generado y repetir los flujos sobre ese archivo.

**Para qué se usará.** Esta prueba comprobará la configuración nativa, la clave de mapas, los permisos y el acceso a servicios que recibirá el usuario final.

**Cómo se completará.** Instalar el APK identificado por su SHA-256 en el Samsung. Abrirlo con Metro detenido. Consultar catálogo y trazado, ingresar con cuentas de prueba, cerrar y restaurar sesión, seleccionar un micro y comprobar su ficha. Con una unidad transmisora autorizada, verificar posiciones recientes, cambio de línea y finalización del recorrido. Comprobar distancia y llegada con una referencia válida cuando el escenario permita estimarlas. Repetir el acceso desde datos móviles.

**Evidencia de cierre.** Modelo y versión de Android, versión de la app, red, resultados por flujo y capturas del paquete instalado. Identificar cualquier fallo y su resolución.

### 9. Conciliación de tareas y cierre del informe

**Estado comprobado.** T107 y sus dependencias T063, T065 y T103 estaban abiertas en la consulta registrada. La descripción de T065 pide envío por WebSocket, mientras la integración observada envía posiciones por HTTP y las distribuye al pasajero por Socket.IO.

**Para qué se usará.** La trazabilidad permitirá reconocer qué requisito cubre cada prueba y qué parte de la entrega queda aceptada.

**Cómo se completará.** Contrastar con el contrato oficial vigente la diferencia de T065 y registrar el acuerdo del equipo sobre su criterio de aceptación. Asociar la evidencia de mapa y tres toques a las tareas correspondientes, anotando los desplazamientos adicionales observados. Consolidar el informe de distribución y marcar en task.md únicamente las comprobaciones completadas.

**Evidencia de cierre.** Matriz de tareas y pruebas actualizada, pendientes aceptados identificados y decisión de entrega respaldada por el APK verificado.

### Responsables y orden de resolución

| Orden | Trabajo pendiente | Participación necesaria |
|---|---|---|
| 1 | Propietario Expo/EAS, identidad Android y custodia de firma | Responsable del proyecto y desarrollo móvil |
| 2 | API pública, Socket.IO, HTTPS y correo | Backend e infraestructura |
| 3 | Clave de mapas y entorno production | Responsable de Google Cloud y desarrollo móvil |
| 4 | Compilación, firma e identificación del APK | Desarrollo móvil con acceso a EAS |
| 5 | Instalación y pruebas externas en Samsung | Desarrollo móvil y disponibilidad del teléfono |
| 6 | Conciliación de tareas e informe de entrega | Equipo del proyecto |

La preparación de cuentas, servicios e identidad puede avanzar en paralelo entre responsables. La prueba del paquete instalado requiere una compilación con los valores de entrega.

### Alcance exacto de lo pendiente del backend

Se necesita confirmar un despliegue accesible externamente, el canal Socket.IO detrás del proxy y la recuperación mediante correo real. La revisión realizada encontró los endpoints de autenticación, recuperación, catálogo y coordenadas utilizados por el móvil. Los pendientes constatados corresponden al entorno de entrega y a su aceptación. La rama de importación de rutas y simulación facilita preparar escenarios de prueba y sigue pendiente de integración según el flujo del equipo.

La compilación EAS, el identificador Android, la firma y la clave de mapas requieren coordinación con el desarrollo móvil y la propiedad de las cuentas del proyecto.

### Proyecto EAS vinculado

Se creó el proyecto rutas-en-tiempo-real-movil en la cuenta alexhb, indicada por el usuario. App.json declara el propietario y el projectId a0cc9741-467c-4d1a-9b4f-84066501c4b6. La identidad Android, la firma y los servicios de entrega continúan pendientes de confirmación.

[Proyecto Expo](https://expo.dev/accounts/alexhb/projects/rutas-en-tiempo-real-movil)

### Identidad de la primera entrega

El usuario confirmó que será la primera entrega instalable. Se eligió pe.gotacna.movil como identificador Android, Go Tacna como nombre visible y versionCode 1 para la versión 1.0.0. Estos valores están configurados en app.json. La preparación interactiva de credenciales EAS encontró una denegación de acceso al iniciar la terminal del entorno de automatización. La clave de firma sigue pendiente.

### Clave Android creada en EAS

El usuario ejecutó credentials:configure-build para Android con el perfil production y confirmó la generación de una nueva clave. EAS informó «Created keystore». La clave de firma quedó creada. Falta consultar y registrar las huellas públicas del certificado, autorizar Google Maps con pe.gotacna.movil y comprobar la firma del APK que se genere.

### Certificado Android de la primera entrega

El propietario consultó las credenciales de production en EAS. El paquete asociado es pe.gotacna.movil y el almacén es JKS.

| Dato público | Valor |
|---|---|
| Configuración EAS | Build Credentials 4KtvWA1IIA (Default) |
| Alias de clave | 2df1706978bc2c25dd1b744d087779d9 |
| SHA-1 | 43:36:D0:3C:98:4A:4F:ED:07:04:84:76:D1:8D:F2:E9:DD:19:94:C7 |
| SHA-256 | E5:50:F5:97:9B:B2:10:88:2D:C2:FA:85:44:53:5F:7A:1B:14:89:3C:39:0D:A8:F1:69:A0:34:7F:06:F3:D6:97 |

Para la restricción Android de Google Maps se usará el paquete y la SHA-1 anteriores. La firma del APK generado deberá contrastarse con este certificado durante la aceptación.

### Clave de mapas incorporada a EAS

El propietario creó la clave en el proyecto Google Cloud go-tacna-rutas y confirmó la creación de EXPO_PUBLIC_MAPS_API_KEY en el proyecto EAS de alexhb, entorno production, tipo String y visibilidad sensitive. La configuración dinámica consumirá esa variable durante la compilación. Queda comprobar las restricciones guardadas en Google Cloud y la carga del mapa en el APK firmado.

### Servidor público comprobado el 4 de diciembre

El sitio www.go-tacna.site y el dominio sin www respondieron HTTPS 200. GET /api/v1/rutas devolvió JSON con catálogo y geometría. El handshake Engine.IO en /socket.io/ respondió 200 y anunció actualización a WebSocket. La conexión Socket.IO mediante transporte WebSocket se estableció, pero la emisión route:join con el ID de una línea del catálogo no recibió route:joined durante los siete segundos observados.

Los orígenes candidatos de entrega son https://www.go-tacna.site/api/v1 para la API y https://www.go-tacna.site para tiempo real. Antes de incorporarlos a la candidata se necesita verificar el contrato de salas desplegado y la confirmación route:joined que espera el cliente móvil. Esta prueba fue pública y de lectura. Falta verificar recuperación de contraseña y los flujos autenticados en el despliegue, con una cuenta de prueba autorizada para ese entorno.

### Repetición del contrato público de salas

Se repitió la consulta pública con el cliente Socket.IO usando polling y actualización a WebSocket, igual que el cliente móvil. GET /api/v1/rutas proporcionó las líneas 3 y 4. El socket conectó y se emitió route:join con cada ID numérico. Durante quince segundos no se recibió ningún evento de aplicación, incluido route:joined. La prueba anterior con transporte WebSocket directo tampoco recibió la confirmación.

El código local del backend en realtime/src/handlers/passenger.js registra el seguimiento y emite route:joined con rutaId y micros. El comportamiento público observado requiere diagnóstico del proceso desplegado. No se ha confirmado su revisión.

Para resolverlo, el responsable del servidor debe identificar la revisión o imagen del servicio realtime, revisar que el proxy /socket.io/ conduzca a ese proceso y comprobar sus registros al recibir route:join. Comparar con el handler y las pruebas del develop vigente. Después de corregir la causa y desplegar, repetir la suscripción pública hasta recibir el DTO esperado, incluso si micros es una lista vacía. La API pública ya proporciona el catálogo necesario para esta verificación.

### APK de prueba enviado a EAS

Se configuraron EXPO_PUBLIC_API_BASE_URL con https://www.go-tacna.site/api/v1 y EXPO_PUBLIC_WS_URL con https://www.go-tacna.site en production. A petición del usuario se inició la compilación Android con el perfil production y las credenciales remotas existentes. EAS confirmó la subida del proyecto y creó la ejecución ea212a63-d81d-4d59-9157-3b771e75f533. El resultado y el archivo descargable siguen pendientes de comprobación. El seguimiento público conserva el pendiente route:joined documentado.

[Compilación del APK](https://expo.dev/accounts/alexhb/projects/rutas-en-tiempo-real-movil/builds/ea212a63-d81d-4d59-9157-3b771e75f533)

### Resultado de compilación

EAS confirmó FINISHED para ea212a63-d81d-4d59-9157-3b771e75f533. Android pe.gotacna.movil, versión 1.0.0, código 1. El APK está disponible en el enlace siguiente. La verificación local de firma, SHA-256 e instalación sigue pendiente.

[Descargar APK de prueba](https://expo.dev/artifacts/eas/SVU_8Wg__7YyHqiO-vzLAaxIhiPQwPxjN2KoZf8Uigk.apk)

### Fallo de arranque y segunda compilación

El APK código 1 se cerró en el Samsung antes de abrir la interfaz. Logcat registró Unable to get provider androidx.startup.InitializationProvider y Failed to create an instance of class androidx.work.impl.WorkDatabase.canonicalName. Se añadió expo-build-properties compatible con SDK 58 y reglas ProGuard para conservar constructores de RoomDatabase e InputMerger usados por reflexión. Coincide con el incidente Expo #51337. TypeScript y lint pasaron.

Se incrementó versionCode a 2 y EAS aceptó la segunda compilación 06dcc727-b577-4e0b-8af0-54852089a73b. Su instalación y arranque siguen pendientes. [Segunda compilación](https://expo.dev/accounts/alexhb/projects/rutas-en-tiempo-real-movil/builds/06dcc727-b577-4e0b-8af0-54852089a73b)

### Aceptación inicial del APK código 2 en Samsung

ADB confirmó versión 1.0.0, código 2, del paquete pe.gotacna.movil. Tras cerrar el proceso y volver a abrirlo, se observó la bienvenida. El acceso «Explorar rutas» mostró el catálogo público y Google Maps con calles y etiquetas de Tacna. Al seleccionar la línea 14 se mostró su ficha con «Conectando con los micros de esta línea». El seguimiento conserva el pendiente del servidor público registrado anteriormente. Esta ronda se realizó con Wi-Fi y el teléfono conectado por USB. Acceso autenticado público y datos móviles continúan pendientes.

[Mapa del APK en Samsung](apk2-mapa-samsung.png)

### Acceso público, persistencia y cierre de sesión

Se ingresó en el APK código 2 del Samsung con la cuenta de conductor de prueba. El servidor público permitió el acceso y mostró Modo conductor, empresa Transportes Tacna S.A.C. y «Sin unidad asignada». Tras forzar el cierre del proceso y abrir la app, se restauró la sesión y la misma pantalla. Se pulsó Cerrar sesión y volvió la bienvenida con Iniciar sesión y Explorar rutas. Esta comprobación se realizó en Wi-Fi.

La cuenta está reconocida en el servidor público y carece de unidad asignada en ese entorno. Para un ensayo de recorrido público se necesita una asignación de prueba autorizada y resolver el contrato de suscripción documentado.

### Catálogo desde datos móviles

Con autorización del usuario se desactivó temporalmente Wi-Fi en el Samsung. Android confirmó como red predeterminada una conexión celular LTE validada. En el APK se abrió el catálogo y se pulsó Actualizar líneas. Desapareció el aviso de catálogo guardado y permanecieron las líneas públicas 14, 15 y Ruta Centro - Mercado. Se guardó la captura y se volvió a habilitar Wi-Fi. El USB permaneció conectado para inspección ADB. El APK apunta al dominio HTTPS público. Esta prueba cubre la actualización de catálogo desde datos móviles. La autenticación y la recepción de telemetría por esa red siguen pendientes.

[Catálogo actualizado en red móvil](apk2-datos-moviles.png)

### Integridad y autenticación externa del APK código 2

Se descargó el artefacto de la compilación 06dcc727-b577-4e0b-8af0-54852089a73b a la carpeta temporal del equipo. Apksigner verify terminó correctamente. Las huellas SHA-1 y SHA-256 del certificado coinciden con las registradas en EAS. El SHA-256 del archivo APK es 2EDAC3B79E4E9F7402600AEBDD7860344B53FF8474B9024512D36CA03EFBED8A.

Se desactivó Wi-Fi en el Samsung y se ingresó como conductor con el APK. El servidor devolvió la asignación de la cuenta y la pantalla indicó Sin unidad asignada. Se ejecutó Cerrar sesión y se restauró Wi-Fi. La cuenta carece de micro asignado en el entorno público, por lo que la prueba de recorrido requiere preparar esa relación y resolver la confirmación de salas pendiente.

### Estado actualizado de distribución e instalación

La autorización del APK de prueba, compilación corregida, firma, integridad, instalación y apertura autónoma quedaron comprobadas. Se verificaron catálogo y acceso mediante datos móviles. El seguimiento público sigue condicionado a la confirmación de sala y a una unidad de prueba asignada. El informe conserva estado de aceptación parcial hasta completar o aceptar explícitamente las limitaciones pendientes, incluida la recuperación de contraseña.

### Acuerdo de cierre parcial

El 4 de diciembre de 2026 el usuario aceptó cerrar 6.4 como entrega de APK de prueba y trasladar la aceptación pendiente a 6.5. Contexto.md registra seguimiento público, asignación de prueba, recuperación por correo, regresiones externas, conciliación de tareas y revisión de pendientes de campo. Las comprobaciones pendientes conservan su estado abierto y se retomarán desde esa entrega.
