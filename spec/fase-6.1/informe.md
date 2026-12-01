# Informe de ejecución · Fase 6.1

**Cierre técnico · 01/12/2026.** Entrega lista para revisión, con aceptación humana y de campo pendiente según la tabla de cierre. Rama feature/movil-fase-6-1-aceptacion-usabilidad. TypeScript, lint, 32 pruebas smoke y 62 pruebas UI aprobadas. La ocupación actual queda pospuesta por decisión del usuario.

## Estado

Fase en curso. La [matriz](matriz.md) recoge las comprobaciones iniciales y conserva las pruebas de aceptación abiertas.

## Qué se hizo y cómo se hizo

Se comprobó el gateway, se ejecutaron las suites y se abrió Expo Go en Pixel_10a con Metro en el puerto 8106. La descarga mediante loopback falló con «Failed to download remote update». Se recuperó el acceso usando la IP LAN del equipo. La bienvenida y la entrada al catálogo se observaron mediante la jerarquía nativa de Android. El catálogo presentó su origen guardado y su fecha.

TypeScript y lint pasaron. Las 32 pruebas smoke pasaron. Una prueba de interfaz agotó el tiempo al ejecutar simultáneamente varias comprobaciones. Se repitió la suite por separado y pasaron las 57 pruebas. Esta incidencia queda registrada antes de atribuirle un defecto funcional.

## Qué falta del backend para completar esta fase

Preparar el pasajero Premium puede hacerse mediante el flujo administrativo existente de suscripciones. El controlador permite al administrador general registrar usuario, plan, fechas y estado activo. Core comprueba que el plan esté marcado como Premium y vigente al consultar el permiso. Esta preparación agrega datos de desarrollo mediante la API. La prueba también necesita tres unidades asignadas a la misma línea y transmitiendo. La falta de esos datos se registra como precondición de prueba.

La ocupación actual conserva la dependencia descrita en el informe de 5.4. Para probarla se necesita una fuente por micro, fecha de medición, vigencia y contrato de consulta autorizado. La copia local de rutas ya incluye solicitud y confirmación de recuperación de contraseña. Falta contrastar su contrato completo y el entorno de correo antes de integrar esa función pendiente.

La comparación de planes requiere dos cuentas con distinto permiso y tres micros activos de la misma línea. Registrar la disponibilidad efectiva al ejecutar PLAN-01.

## Próxima ejecución

Completar SES-01, LIVE-01, PLAN-01, ALERT-01 y ACC-01 con las precondiciones de la matriz. Las mediciones de una hora de cobertura, batería y datos mantienen su planificación en 6.2.

## Segunda ejecución en Pixel_10a

Se inició sesión con el pasajero de desarrollo y se recuperó su perfil tras detener y reabrir Expo Go. Se prepararon por API dos favoritos, ruta 16 y micro 16. La lista Android mostró ambos, y eliminar la ruta desde la pantalla conservó el micro. El micro permanece en la cuenta de pruebas. Quedan pendientes el alta desde el mapa, el cambio a una segunda cuenta y la aceptación completa de sesión y favoritos.

Se observó que el login abre Mi cuenta. La selección explícita de passenger sí abrió el mapa. La navegación inicial necesita una reproducción dedicada antes de aplicar una corrección. No se conserva una modificación de navegación sin verificación.

## Corrección del acceso inicial y comprobación de favoritos

Se añadió en AppNavigator una redirección cuando cambia el rol confirmado. Tras cerrar sesión e iniciar nuevamente con el pasajero en Pixel_10a, se abrió el mapa con «Cuenta de María» y acceso a Mi cuenta. Las visitas posteriores a favoritos conservan su destino. TypeScript, lint y las 57 pruebas UI pasaron después del cambio.

Desde la línea Viñani - La Cultura se pulsó Guardar ruta en favoritos. Al volver a la lista, aparecieron la ruta y el micro previamente guardado. Queda pendiente repetir el ciclo con otra cuenta.

Al consultar ubicación apareció el diálogo de precisión de Android. Tras descartarlo se observó Mi cuenta, por lo que el retorno desde el diálogo de ubicación debe reproducirse antes de cerrar NAV-01. Las pruebas de sonido y planes requieren una cuenta Premium y la flota de tres unidades. Se solicitó confirmar su disponibilidad.

## Resultado del retorno desde ubicación

El usuario confirmó que aún faltan preparar la cuenta Premium y la línea con tres unidades. PLAN-01 conserva esa precondición abierta.

Se repitió el acceso a ubicación en Pixel_10a y se descartó únicamente el diálogo de precisión. La app conservó la línea Viñani - La Cultura y el mapa. La observación anterior de Mi cuenta coincidió con un toque posterior sobre ese control tras el desplazamiento de la pantalla. No se reproduce una redirección al descartar el diálogo.

Al abrir el marcador del micro 16, la ficha mostró desconectado, señal antigua, último reporte y distancia y llegada no disponibles. Esa evidencia verifica el estado de señal antigua. La prueba de ETA con posición reciente continúa abierta.

## Texto ampliado y regresión de acceso

Con la escala del sistema Android en 1.5, se observaron la cuenta en el mapa y la lista de favoritos con sus títulos y botones disponibles. Se restauró el valor original 1.0 al terminar. Esta observación cubre esas pantallas y conserva pendiente la navegación completa con TalkBack.

La prueba navigation-session.ui.test.tsx verifica que confirmar el rol dirige al pasajero a passenger y al conductor a driver, y que revalidar el mismo rol conserva el destino. Pasaron TypeScript y 59 pruebas UI.

La cuenta Premium y las tres unidades de desarrollo aún no están preparadas según el usuario. Las pruebas restantes del plan y sonido conservan esa precondición, junto a la aceptación auditiva en Android.

## Preparación administrativa y comparación de planes

Por autorización del usuario se registraron mediante la API dos pasajeros de desarrollo, gratuito ID 53 y Premium ID 54. Al segundo se asignó el Plan Mensual Premium vigente del 30/11/2026 al 30/12/2026. La consulta de permiso devolvió gratuito/2 y premium/null respectivamente. Las credenciales se guardaron en gotacna-61-accounts.json dentro del directorio temporal de Windows, fuera del repositorio.

Se crearon los micros 20, 21 y 22 y sus conductores de prueba, vinculados a la línea 16. Se iniciaron sus recorridos y se enviaron posiciones controladas por tracking/position cada cuatro segundos durante una ventana limitada. La cuenta gratuita recibió IDs 16 y 20; Premium recibió 16, 20, 21 y 22. El micro 16 era una unidad anterior y se conservó su recorrido.

En Pixel_10a se inició sesión con el nuevo pasajero Premium y la línea presentó el aviso de plan, los controles de cercanía y «Ver unidades · 4». Al finalizar los tres recorridos QA el contador pasó a uno y la lista mostró solo el micro 16. Las unidades y conductores QA permanecen en desarrollo para repetir pruebas. Las posiciones enviadas fueron datos controlados para validar la integración por el gateway.

La preparación confirma que el backend permite asignar Premium y filtra la flota. Continúan abiertas la comparación visual con el pasajero gratuito, la reconexión comparada, el sonido audible y TalkBack. La ocupación actual sigue siendo la dependencia funcional de backend descrita en este informe.

## Comparación Android y reconexión

En una segunda ventana de transmisión controlada por gateway, ambos clientes recibieron las mismas listas antes y después de desconectar y reconectar: gratuito [16,20] y Premium [16,20,21,22]. Pixel_10a con el pasajero gratuito mostró «Ver unidades · 2», con el 16 desconectado y el 20 moviendo, y conservó dos al volver desde segundo plano. La ejecución anterior con Premium mostró cuatro. Este escenario completa la comparación de permisos de desarrollo con posiciones controladas.

La ficha del micro 20 mostró señal reciente y permitió guardarlo en favoritos. La distancia y ETA quedaron no disponibles por ausencia de referencia del pasajero. Sus comprobaciones continúan abiertas. Las pruebas de movimiento físico en campo mantienen su seguimiento en 6.2.

## Finalización con ficha abierta

Se mantuvo abierta la ficha del micro 20 mientras finalizaban los recorridos QA. Android cerró la ficha sin recargar y presentó contador uno y solo el micro 16 en la lista. Se finalizaron los recorridos 20, 21 y 22 al concluir la ventana de transmisión.

## Aislamiento de favoritos y GPS apagado

En Pixel_10a, la cuenta gratuita 53 mostró su favorito micro 20; tras cerrar sesión e iniciar con Premium 54 la lista estuvo vacía. Al regresar a gratuito, el micro reapareció. Se eliminó desde la pantalla y se confirmó el estado vacío. La prueba completa el cambio de cuentas y persistencia de ese favorito.

Se apagó la ubicación del emulador, se pulsó Usar mi ubicación en la línea y apareció «Activa la ubicación para consultar distancia y llegada». Se mantuvo el mapa. El servicio de ubicación se restauró a su estado inicial habilitado. El comando de coordenadas de la consola del emulador devolvió «unknown command»; la aceptación con una referencia concedida y ETA continúa abierta.

## Contratos heredados revisados

El controlador de Core acepta correo en auth/password/forgot. Para auth/password/reset valida correo, token, password y password_confirmation, con contraseña de al menos ocho caracteres; rechaza el token inválido o vencido con 422. El soporte de solicitud y confirmación existe. Sigue pendiente comprobar entrega del correo, enlace de retorno y recorrido móvil completo antes de cerrar la recuperación heredada de 5.1. La revisión local de rutas y realtime continúa sin encontrar un reporte de ocupación actual para aforo.

## Ajuste de alcance · 01/12/2026

La ocupación actual se pospone por instrucción del usuario. La dependencia de aforo documentada conserva valor para retomarla en el futuro y deja de bloquear esta entrega. Continúan las comprobaciones de ubicación, distancia, ETA, cercanía y accesibilidad.

## Consulta de ubicación y validación posterior al ajuste de alcance

Se trasladó la consulta explícita de ubicación al contenedor de la pantalla para que el desmontaje de la flota al abrir un diálogo Android no invalide esa solicitud. Cambiar de línea reinicia la referencia y su generación, descartando respuestas antiguas. La flota y el ETA siguen desmontándose al perder actividad.

Una nueva prueba comprueba que el reinicio invalida una respuesta pendiente y admite una consulta posterior. TypeScript, lint y las 60 pruebas UI pasaron. La prueba nativa posterior quedó interrumpida por «Failed to download remote update» en Expo Go, aunque Metro entregó el paquete Android con HTTP 200. Se retiraron los proveedores de ubicación simulada creados para la prueba y se restauró el permiso de simulación de shell a su valor por defecto. La validación de ubicación y ETA en Android continúa abierta.

## Ejecución del 01/12/2026 y cambio de red

Expo Go volvió a cargar mediante npx expo start --localhost --port 8107 y adb reverse. La consulta de ubicación permaneció activa tras el diálogo de precisión, a diferencia del desmontaje previo. El emulador terminó mostrando un error controlado de ubicación; la referencia simulada no completó la consulta de Google Play Services. Se restauraron los proveedores de ubicación y el permiso de simulación de shell. Las 32 pruebas smoke pasaron después del ajuste.

El equipo cambió de IP LAN a 192.168.146.69. Los contenedores locales quedaron saludables al arrancar, pero el gateway conserva la publicación en 192.168.1.4:8001. La URL anterior no responde. Esta dependencia de entorno impide continuar las pruebas reales de ETA y autenticación hasta volver a la red anterior o ajustar la publicación de infraestructura con autorización. El problema observado corresponde a conectividad y conserva su seguimiento separado del soporte de backend.

## Ajuste temporal para la red universitaria · 01/12/2026

Con autorización del usuario, se configuró GATEWAY_BIND_HOST=192.168.146.69 en el .env local de infraestructura y se recreó el servicio nginx del proyecto Compose gotacna-local. En el .env móvil, API_BASE_URL y WS_URL pasaron de 192.168.1.4 a 192.168.146.69. La API devolvió HTTP 200 y Socket.IO respondió al handshake Engine.IO. Expo se inició en modo localhost en el puerto 8108 con acceso del emulador por adb reverse.

Al volver a casa, confirmar primero la IP del equipo. Si vuelve a ser 192.168.1.4, cambiar GATEWAY_BIND_HOST a esa dirección en infraestructura y API_BASE_URL y WS_URL a la misma IP en el .env móvil. Recrear nginx con docker compose -p gotacna-local y reiniciar Expo para cargar las variables. Antes del ajuste universitario el .env de infraestructura declaraba 127.0.0.1, aunque el contenedor existente estaba publicado en 192.168.1.4. Para pruebas por LAN se debe publicar explícitamente en la IP elegida.

## Ubicación, ETA y alerta comprobados en la red universitaria

Con Expo Go en Pixel_10a, Metro local en 8108 y el gateway universitario, se inició sesión con el pasajero Premium 54. Se fijó una referencia de prueba en latitud -18.013 y longitud -70.24 mediante proveedores Android de prueba. La app mostró Mi ubicación y confirmó la referencia consultada.

Se renovaron las credenciales del conductor QA del micro 20 mediante la API administrativa, conservándolas fuera del repositorio, y se inició un recorrido de 90 segundos con posiciones controladas cercanas a la referencia. La ficha mostró señal reciente, distancia de 43 m y «Menos de 1 min» para el ETA del servidor. El error inicial de escritura de credenciales en la automatización se resolvió limpiando los campos y localizando el botón por su etiqueta; el login por API confirmó las cuentas.

La alerta de 200 m mostró «El micro 20 está a 200 m o menos de tu punto de espera». dumpsys audio registró solicitud y liberación de foco de audio de host.exp.exponent al disparar el aviso. Se confirmó con Entendido, se volvió a activar a 500 m y se canceló, recuperando las opciones. La escucha humana conserva su casilla pendiente.

Se finalizó el recorrido QA al terminar. Se retiraron los proveedores gps y network de prueba y se restauró el permiso de ubicación simulada de shell al valor por defecto. Estas pruebas acreditan la integración técnica con datos controlados y conservan el ensayo físico en 6.2.

## Permiso denegado, caché sin red y accesibilidad

Se revocaron temporalmente los permisos de ubicación de Expo Go en Pixel_10a. En el diálogo Android se eligió No permitir. La pantalla conservó el mapa de la línea y mostró «Permiso de ubicación denegado. Puedes seguir viendo la línea». Se restauraron los permisos fino y aproximado que estaban concedidos al iniciar.

Se apagaron Wi-Fi y datos del emulador y se detuvo y reabrió Expo Go mediante el enlace local por ADB. Android informó «Active default network: none». Se mostró el catálogo guardado con su fecha. Al pulsar Actualizar líneas apareció el error de conexión y permaneció el selector con las rutas guardadas. Se restauraron Wi-Fi y datos a sus valores originales habilitados.

Se activó temporalmente TalkBack. dumpsys accessibility confirmó el servicio vinculado y sus canales hablado, audible y háptico. Un diálogo de permiso de notificaciones de Android Accessibility Suite interrumpió el recorrido. Por eso la vinculación técnica queda comprobada y la aceptación de lectura, foco y navegación conserva su estado pendiente. Se restauraron enabled_accessibility_services=null y accessibility_enabled=0 al terminar.

## Retorno a la red doméstica

Se confirmó la IP 192.168.1.4 y se restauró esa dirección en GATEWAY_BIND_HOST del .env local de infraestructura y en API_BASE_URL y WS_URL del .env móvil. Se recreó nginx y se comprobaron HTTP 200 en rutas y handshake Socket.IO válido. Metro se reinició con npx expo start --localhost --port 8109 para cargar el entorno doméstico. ADB no detectó emuladores o teléfonos durante esta comprobación.

## TalkBack, centrado y recorrido de selección

En Pixel_10a se otorgó temporalmente el permiso de notificaciones a Android Accessibility Suite para evitar el diálogo que había interrumpido la prueba anterior. TalkBack quedó vinculado y permitió seleccionar la línea 13 mediante exploración y doble toque. Después se restauraron el permiso de notificaciones a denegado, los servicios de accesibilidad a null y accessibility_enabled a 0. La revisión de lectura y comprensión auditiva continúa pendiente.

Sin TalkBack, con la búsqueda Vi preparada, se seleccionó la línea 16, se tocó el marcador y se pulsó Ver ubicación del micro: tres acciones de selección, con desplazamiento previo para ver los controles. La ficha se cerró y el marcador quedó en [468,917][612,1061], centrado en el mapa [42,367][1038,1610]. Esta prueba corresponde al micro 16 con señal antigua y valida navegación y centrado.

Se añadió una regresión que mantiene la consulta de ubicación pendiente al desactivar temporalmente la flota, completa la referencia y verifica el target al regresar. Cambiar de línea borra esa referencia. Pasaron 61 pruebas UI. El aparente fallo de la API desde el aislamiento de herramientas se contrastó fuera de él, obteniendo HTTP 200 con los servicios saludables.


## Tabla de cierre y aceptación pendiente

| Área | Resultado final |
| --- | --- |
| Sesión y favoritos | Login y restauración en Android, cambio entre dos pasajeros, aislamiento, persistencia y eliminación comprobados. Se corrigió la entrada inicial por rol. |
| Ubicación y caché | Referencia de prueba, permiso denegado, GPS apagado, centrado y reapertura de catálogo sin red comprobados. Se corrigió la conservación de la consulta durante el diálogo Android. |
| Tiempo real | Comparación gratuito/Premium, reconexión, regreso desde segundo plano y finalización con ficha abierta comprobados por gateway y Android con posiciones controladas. |
| Cercanía | Aviso visual, actividad de audio Android, confirmación, reactivación y cancelación comprobados. Regresión de pérdida de Premium y cambio de línea aprobada. |
| Accesibilidad | TalkBack vinculado y selección por doble toque, texto al 150 % en vistas revisadas y tres acciones de selección comprobados. |
| Aceptación humana | Escucha del tono, calidad auditiva de TalkBack, foco al cerrar ficha y usabilidad con participantes permanecen abiertas. Registrar dispositivo, observador y resultado antes de cerrarlas. |
| Recorrido físico | Confirmar rumbo visible y rendimiento en el recorrido de 6.2. La derivación del rumbo conserva pruebas automatizadas; esta entrega no acredita su percepción en campo. |
| GitHub | La comprobación remota de T074/T103 sigue pendiente de acceso. Conservar sus IDs y actualizar el tablero cuando pueda verificarse. |

## Qué falta del backend al cierre

La sesión, los favoritos, el acceso Premium y la telemetría usados en esta entrega funcionaron por el gateway. El aforo actual mantiene su dependencia de contrato y fuente, pero fue excluido del criterio de cierre por el usuario. La recuperación de contraseña conserva soporte en Core y requiere validar correo, enlace de retorno e integración móvil como pendiente heredado de 5.1. Las pruebas auditivas y de usabilidad pendientes corresponden al cliente y a la aceptación humana.

Las cuentas y unidades QA permanecen en desarrollo para repetir los casos. Todos los recorridos QA iniciados en las pruebas registradas se finalizaron. Las credenciales temporales se conservaron fuera del repositorio.
