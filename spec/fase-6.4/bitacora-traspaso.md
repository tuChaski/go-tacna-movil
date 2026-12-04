# Bitácora de traspaso · Go Tacna · Fase 6.4

Actualizada el 3 de diciembre de 2026. Su objetivo es permitir que otro integrante prepare la primera entrega instalable y complete la evidencia de distribución.

## Ubicación y estado del trabajo

El repositorio es go-tacna-movil de la organización tuChaski. El workspace local está en E:/UNJBG/OCTAVO CICLO 8/INGENIERIA WEB/PROYECTO-CHASQUI/go-tacna-movil. La rama activa es feature/movil-fase-6-4-distribucion-android y parte de develop en c427353. Los cambios de esta fase están locales, pendientes de commit y push en la última consulta.

Los repositorios hermanos backend, docs, frontend e infraestructura se consultan como referencia. Esta fase modifica el repositorio móvil.

## Qué se está preparando

La tarea T107 pide un APK Android firmado. Se preparó EAS Build para generar ese archivo en la nube. Las pruebas de desarrollo se realizan mediante Expo Go y Metro. La aceptación final requiere instalar el archivo firmado y comprobarlo en Android con los servicios de entrega.

| Archivo o carpeta | Qué contiene y cuándo modificarlo |
|---|---|
| app.json | Nombre visible Go Tacna, paquete pe.gotacna.movil, versión 1.0.0, versionCode 1, propietario alexhb y projectId. Cambiar versión al preparar nuevas entregas y revisar identidad antes de la primera firma. |
| app.config.js | Configuración dinámica que añade el plugin de react-native-maps y lee la clave Android del entorno. |
| eas.json | Perfil production, entorno EAS production y salida APK. |
| .env | Direcciones locales y clave de mapas del equipo de desarrollo. Consultarlo localmente para reproducir su entorno. |
| .env.example | Nombres y propósito de variables que necesita otro integrante. |
| spec/fase-6.4/spec.md | Alcance y criterios de aceptación de distribución. |
| spec/fase-6.4/plan.md | Orden previsto para configuración, compilación, firma y pruebas. |
| spec/fase-6.4/task.md | Seguimiento de las comprobaciones realizadas y pendientes. |
| spec/fase-6.4/informe.md | Resultados, capturas y explicación detallada de lo que falta, su finalidad y forma de completarlo. |

## Herramientas y cuentas

Se usan TypeScript, React Native y Expo SDK 58 con Expo Router. EAS CLI administra el proyecto y las credenciales de compilación. Android SDK aporta ADB y apksigner. El dispositivo físico usado es Samsung Galaxy A55 SM-A556E. El emulador es Pixel_10a de Android Studio.

| Servicio | Identificación disponible |
|---|---|
| Expo propietario elegido | alexhb |
| Organización también accesible en la sesión del usuario | alexhbs-team |
| Correo de la cuenta Expo indicado por whoami | ayhuarachab@unjbg.edu.pe |
| Proyecto EAS | rutas-en-tiempo-real-movil |
| Project ID | a0cc9741-467c-4d1a-9b4f-84066501c4b6 |
| Identificador Android elegido | pe.gotacna.movil |
| Primera versión | 1.0.0, código Android 1 |

La sesión Expo la inició el propietario en su terminal mediante autenticación en navegador. La contraseña de Expo queda bajo su custodia. Para que un compañero administre la entrega, el propietario debe conceder acceso al proyecto con su cuenta de Expo. El gestor de credenciales de EAS permitirá comprobar la clave Android cuando se configure.

[Proyecto en Expo](https://expo.dev/accounts/alexhb/projects/rutas-en-tiempo-real-movil)

## Credenciales visibles de las cuentas de desarrollo

Estas cuentas están declaradas en gotacna-backend-core/database/seeders/DatabaseSeeder.php del backend local. Su disponibilidad depende de los datos de la base del entorno al que se conecte la app.

| Rol de prueba | Correo | Contraseña declarada |
|---|---|---|
| Administrador general | admin@gotacna.pe | admin123 |
| Administrador de empresa | admin.empresa@gotacna.pe | empresa123 |
| Conductor 1 | conductor1@gotacna.pe | conductor123 |
| Conductor 2 | conductor2@gotacna.pe | conductor123 |
| Pasajero | pasajero@gotacna.pe | pasajero123 |

En esta fase se comprobó el ingreso de conductor1. El Samsung mostró la unidad V1A-101 en Ruta Centro - Mercado. La cuenta histórica ab@gamil.com con contraseña 123456789 devolvió HTTP 401 en el intento registrado. Conviene usar una cuenta vigente del entorno de prueba para repetir la aceptación.

## Datos de conexión y credenciales de servicios

La configuración local consultada usa API_BASE_URL y EXPO_PUBLIC_API_BASE_URL con http://127.0.0.1:8001/api/v1. WS_URL y EXPO_PUBLIC_WS_URL apuntan a http://127.0.0.1:8001. El gateway proporciona la API y Socket.IO por ese puerto. La app consume servicios HTTP y Socket.IO.

La clave Android de mapas se consulta en .env bajo MAPS_API_KEY o EXPO_PUBLIC_MAPS_API_KEY. Para la compilación, incorporarla al entorno EAS production con las restricciones del paquete y el certificado de entrega. Su valor real y sus restricciones siguen pendientes de verificación para el APK.

Las credenciales SMTP y del servidor de entrega deben proporcionarlas los responsables de backend e infraestructura. La clave privada Android, su contraseña y las credenciales Expo deben administrarse mediante las cuentas y almacenes del equipo. En esta fase quedan pendientes la firma y la identificación de los servicios públicos HTTPS.

## Cómo repetir el trabajo

Desde la raíz móvil, comprobar rama y estado antes de editar.

```powershell
git branch --show-current
git status --short
npx eas-cli@latest whoami
npm run typecheck
npm run lint
npm run test:ui
npm run test:smoke
npx expo start --localhost --port 8124
```

Para una conexión USB al Samsung, ADB debe mostrar el dispositivo autorizado. La ruta habitual del ejecutable es %LOCALAPPDATA%/Android/Sdk/platform-tools/adb.exe. Usar el identificador correspondiente si hay más de un dispositivo conectado.

```powershell
$adbPath = "$env:LOCALAPPDATA/Android/Sdk/platform-tools/adb.exe"
& $adbPath devices -l
& $adbPath -s R5CXA2J336F reverse tcp:8124 tcp:8124
& $adbPath -s R5CXA2J336F reverse tcp:8001 tcp:8001
& $adbPath -s R5CXA2J336F shell am start -a android.intent.action.VIEW -d exp://127.0.0.1:8124/--/passenger
```

Para preparar las credenciales de la primera entrega, ejecutar en la terminal del integrante autenticado.

```powershell
npx eas-cli@latest credentials:configure-build --platform android --profile production
```

La automatización encontró acceso denegado al abrir la terminal interactiva de ese comando. Su ejecución y resultado siguen pendientes de registrar. Al generar la clave, obtener la huella pública requerida por Google Maps y confirmar quién conserva la capacidad de recuperación.

## Evidencia disponible

Pasaron TypeScript, lint, 70 pruebas de interfaz en 14 suites y 32 pruebas de humo. Se verificaron en el Samsung catálogo, mapa, apertura de ficha, tres pulsaciones desde una línea visible hasta centrar el micro, acceso del conductor y recepción de señal reciente.

El micro 19 se ensayó con dos posiciones sintéticas enviadas por la API de conductor en la ruta 4. Después se confirmó el estado disponible y sin conexión y la sala quedó sin unidades. La captura de señal reciente está en seguimiento-samsung.png. La prueba requirió reabrir Expo Go después de una suscripción inicialmente sin confirmar.

## Backend consultado y novedades

Develop remoto estaba en 6e8ea1663e2285fa5dd79fa15058cc252436ee0a. La rama feat/importar-rutas-simular-micro contiene el commit 05cc84b0d576f3aea83ffd4bf7116a50c9f703b1, que añade importación de recorridos y simulador mediante la API HTTP. Consultar su guía antes de usarlo y comprobar la revisión desplegada.

La diferencia de T065 continúa documentada. La descripción de la tarea pide envío WebSocket desde conductor, mientras el contrato usado envía posiciones por HTTP y actualiza al pasajero mediante Socket.IO.

## Próxima intervención del compañero

1. Revisar task.md e informe.md y comprobar el estado real de la rama.
2. Completar la clave de firma en EAS y registrar su huella pública.
3. Autorizar Google Maps para pe.gotacna.movil y ese certificado.
4. Coordinar las URL HTTPS de API y tiempo real y comprobar el correo de recuperación.
5. Configurar los valores de entrega en EAS production.
6. Generar el APK según el plan de distribución, comprobar firma y SHA-256 e instalar ese mismo archivo en el Samsung.
7. Repetir los flujos desde datos móviles y registrar versión, dispositivo, resultados y limitaciones.
8. Actualizar task.md e informe.md con lo efectivamente verificado antes de cerrar T107.

### Actualización de la firma

El propietario ejecutó la preparación de credenciales y EAS confirmó «Created keystore» para Android y production. La creación de clave queda completada. El próximo integrante debe consultar sus huellas públicas mediante eas credentials y configurar la restricción Android de Google Maps.

### Certificado Android de la primera entrega

El propietario consultó las credenciales de production en EAS. El paquete asociado es pe.gotacna.movil y el almacén es JKS.

| Dato público | Valor |
|---|---|
| Configuración EAS | Build Credentials 4KtvWA1IIA (Default) |
| Alias de clave | 2df1706978bc2c25dd1b744d087779d9 |
| SHA-1 | 43:36:D0:3C:98:4A:4F:ED:07:04:84:76:D1:8D:F2:E9:DD:19:94:C7 |
| SHA-256 | E5:50:F5:97:9B:B2:10:88:2D:C2:FA:85:44:53:5F:7A:1B:14:89:3C:39:0D:A8:F1:69:A0:34:7F:06:F3:D6:97 |

Para la restricción Android de Google Maps se usará el paquete y la SHA-1 anteriores. La firma del APK generado deberá contrastarse con este certificado durante la aceptación.

### Variable de mapas en EAS production

El propietario confirmó la creación de EXPO_PUBLIC_MAPS_API_KEY como String sensitive en el proyecto EAS. Se administra desde las variables del entorno production. El comando env:create informó que está obsoleto y recomienda env:set para próximas modificaciones. La aceptación del mapa sigue pendiente de la instalación del APK firmado.
