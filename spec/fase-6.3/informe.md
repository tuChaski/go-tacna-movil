# Informe de desarrollo y calidad · Fase 6.3

Fecha: 01/12/2026. Rama: `feature/movil-fase-6-3-calidad-correcciones`. Base: `206c66d`, PR #16 integrado en develop. Alcance vinculado a T106; la consulta pública de la incidencia no permitió confirmar su estado remoto. No se modificó el tablero.

## Qué se hizo y cómo se hizo

Se revisaron contexto, constitución, especificación y registros de 6.1/6.2. El [inventario](inventario.md) distingue pruebas automatizadas, coordenadas controladas, observaciones del teléfono y aceptación humana pendiente. Se contrastó el CSV original con las cifras de los documentos sin alterar las muestras.

Se auditó la transición de sesión en `AppNavigator`: `restore()` publica el rol y después marca `ready=true`. El efecto de navegación actualizaba su referencia mientras el navegador seguía en carga. Al terminar, consideraba ese rol ya procesado y omitía la redirección. Se reprodujo con dos pruebas, una por rol, que fallaron con cero llamadas a `router.replace`. Se añadió una salida temprana mientras la sesión no está lista. Ahora el cambio de rol se consume cuando puede mostrarse el navegador. Se conservan los destinos al revalidar una sesión sin cambio de rol.

Los comentarios explicativos nuevos están en español. Se reutilizan Expo Router y la sesión existentes; no se incorporaron dependencias, endpoints ni instancias de red. Antes de modificar se consultaron [SDK 58](https://docs.expo.dev/versions/v58.0.0/) y [rutas protegidas](https://docs.expo.dev/router/advanced/protected/).

## Correcciones y evidencia

| Identificador | Defecto y comprobación |
| --- | --- |
| Q63-01 | Restaurar rol con ready=false seguido de ready=true omitía la redirección. Dos regresiones fallaron antes; las cuatro pruebas del archivo pasan después, incluyendo acceso normal y revalidación. |
| Q63-02 | Los documentos de batería omitían la última fila del CSV. Se corrigieron informe, tareas y registro 6.2 y especificación 6.3: 21 muestras, elapsed final 1206 s, batería 75→73 %, 21 en primer plano y ninguna cargando. |

El intervalo entre timestamps del CSV es aproximadamente 1205,36 s. Los 1206 s del contador incluyen el arranque del registrador. Esta precisión no convierte el ensayo doméstico parcial en una medición de una hora ni acredita consumo de datos móviles.

## Instrumentación

Se ejecutó `scripts/measure-android.ps1` en el emulador con duración máxima de 30 s e intervalo de 1 s, solicitando cierre mediante el archivo `.stop` tras la primera muestra. El proceso terminó con estado Completed y restauró `screen_off_timeout` de 2147483647 a su mismo valor. Se guardó el valor inicial en `.settings.json` y el CSV de diagnóstico en TEMP, separado de la medición física.

Una terminación forzada del proceso puede impedir `finally`; el archivo de ajustes permite recuperar el valor. Una pérdida de ADB también puede impedir restauración inmediata y requiere reconectar y comprobar el ajuste. No se cambiaron ajustes del teléfono físico durante esta auditoría.

## Validación automatizada

| Comprobación | Resultado |
| --- | --- |
| `npm.cmd run typecheck` | Aprobado. |
| `npm.cmd run lint` | Aprobado. |
| `npm.cmd run test:smoke` | 32 aprobadas. |
| `npm.cmd run test:ui` | 65 aprobadas en 13 suites. |

Se usa npm.cmd en PowerShell porque la política local bloquea npm.ps1. No se modificó la política del sistema. La invocación del registrador utilizó una política limitada al proceso de diagnóstico.

## Android mediante Expo Go

Se inició `npx.cmd expo start --localhost --port 8111`, con `adb reverse` en Pixel_10a. Metro compiló el paquete JavaScript Android (2081 módulos) y se observó la bienvenida. La primera apertura se adelantó a la disponibilidad de Metro y mostró fallo de descarga; se recuperó al reiniciar Expo Go y abrir de nuevo, sin cambiar el código ni generar builds.

Se inició sesión con un pasajero de prueba existente y se observó su mapa con «Mi cuenta», «Cerrar sesión» y búsqueda de rutas. La primera automatización del formulario fue rechazada; al limpiar completamente los campos y repetir se completó el acceso. Ambas cuentas preparadas respondieron correctamente al login por API. Las credenciales permanecen fuera del repositorio.

Se cerró el proceso de Expo Go y se abrió nuevamente el proyecto: aparecieron el mapa, «Mi cuenta», «Cerrar sesión» y búsqueda sin volver a introducir credenciales. Después se cerró sesión, se accedió con el conductor de prueba y se repitió la reapertura: aparecieron «Modo conductor», «Unidad disponible» e «Iniciar recorrido», sin reenviar credenciales. No se inició ningún recorrido.

Después de cada cierre forzado, la primera orden de apertura terminó dejando el launcher de Android visible; una segunda apertura del mismo enlace recuperó el proyecto. La consulta acotada de logcat no mostró una excepción fatal de la app. Se registra como limitación del arranque mediante Expo Go/ADB, sin atribuir una causa no demostrada ni considerar comprobada la apertura en un único intento. La sesión persistida sí quedó observada en ambos roles. La secuencia exacta de actualizaciones intermedias del store se verifica mediante las regresiones; una apertura nativa por sí sola no asegura que React exponga todos esos estados.

## Qué falta del backend para completar esta fase

Se confirmó por consulta remota que develop continúa en `6e8ea1663e2285fa5dd79fa15058cc252436ee0a`, coincidente con la copia revisada. Existen autenticación, recuperación por token, permiso de seguimiento por plan, inicio/envío/fin del conductor y los eventos de flota documentados. No se identificó un endpoint o campo nuevo necesario para corregir Q63-01 o auditar Q63-02.

| Dependencia pendiente | Para qué y cómo se usará |
| --- | --- |
| Servidor accesible fuera de la LAN | Ensayo en trayecto con datos móviles: REST y Socket.IO deben ser alcanzables durante el recorrido. Es dependencia de despliegue, no un contrato inventado. |
| HTTPS y WebSocket estable del entorno de entrega | Configurar las URLs reales de 6.4 y repetir acceso, posiciones y recuperación desde red externa. |
| Transporte de correo real | El ejemplo usa MAIL_MAILER=log. Configurar remitente/transporte y comprobar recepción del token de recuperación. El flujo manual de token ya tiene contratos. |

La [revisión de backend](../revision-backend-fases-pendientes.md) conserva los detalles. No se modificaron backend, infraestructura ni documentación hermana. La ocupación actual permanece pospuesta por el usuario.

## Aceptación pendiente y continuidad

Permanecen abiertas escucha del tono ampliado de tres pulsos, evaluación auditiva y foco de TalkBack, pruebas con participantes, texto ampliado en vistas restantes y rumbo visible en recorrido físico. Siguen pendientes trayecto de campo de una hora y bytes atribuibles a la app. La recuperación doméstica registrada anteriormente conserva su evidencia y sus límites.

El inventario incluye las pantallas y criterios iniciales para 6.3.1 y condiciones para 6.4. La revisión integral de Figma y capturas de todas las vistas se realizará al especificar el pulido visual. Esta entrega registra correcciones técnicas verificadas; la aceptación integral permanece parcial hasta completar las comprobaciones abiertas. No se hicieron commit, push, merge ni PR.
