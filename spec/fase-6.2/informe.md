# Informe de ejecución · Fase 6.2

## Estado

**01/12/2026. Preparación local en curso.** El usuario confirmó que dispone por ahora de emulador y Wi-Fi doméstica. El recorrido físico de una hora continúa pendiente.

**Disponibilidad actualizada.** El usuario confirmó también un teléfono físico. La revisión ADB detectó únicamente emulator-5554. Se prepara la conexión del teléfono para un ensayo local con el emulador como segundo cliente. Las mediciones físicas se atribuirán al rol ejecutado en ese teléfono.

## Qué se hizo y cómo se hizo

Se revisaron el plan de 6.2 y las condiciones de medición. Se creó registro-campo.md para identificar equipos, versiones, contadores, muestras e incidentes antes del ensayo.

Se ejecutó una comprobación local desde la PC con el cliente Socket.IO instalado en el proyecto y GET rutas del gateway doméstico. La solicitud REST devolvió HTTP 200 y diez rutas en la primera página. Una muestra registró 204 ms de duración total de consulta. Ese valor corresponde a una consulta local puntual y carece de representatividad para la latencia de campo.

La suscripción a la línea 16 devolvió el micro 16 en estado desconectado. Su reporte tenía una antigüedad aproximada de 162 millones de milisegundos, por lo que esa unidad no aporta una medición de seguimiento actual. Conservar su timestamp como evidencia de señal antigua.

Durante una ventana de 15 segundos, Socket.IO confirmó la suscripción y no recibió eventos micro:position. TypeScript y lint pasaron tras preparar los registros.

## Entorno observado

| Dato | Valor |
| --- | --- |
| Rama | feature/movil-fase-6-2-pruebas-campo |
| Commit de preparación | a30c6a80ad9fb490eb9cdf38ee2332e941791ed6 |
| Android detectado por ADB | sdk_gphone64_x86_64, Android 17 |
| Entorno emulado | ro.kernel.qemu=1 |
| Expo Go | 58.0.6 |
| Gateway local | 192.168.1.4:8001 |

## Qué falta del backend para completar esta fase

Para salir de la Wi-Fi doméstica se necesita confirmar un entorno del servidor accesible desde la red móvil de ambos teléfonos. La configuración actual publica el gateway en una IP privada local. La API y Socket.IO respondieron en la comprobación local.

Las operaciones funcionales requeridas por la prueba ya existen según la revisión del backend. Una ruta con unidad asignada y transmitiendo debe estar disponible al ejecutar el recorrido. La ocupación actual continúa pospuesta y deja de condicionar la aceptación.

## Pendientes y resultado de campo

### Teléfono físico conectado

Se autorizó depuración USB y ADB detectó un Samsung SM-A556E con Android 16. Expo Go abrió la bienvenida de Go Tacna mediante el puerto 8110 reenviado por USB. En la comprobación inicial la batería indicó 75 % y carga USB activa. Esta lectura es un dato de preparación; la medición de descarga de batería necesita registrar un intervalo con las condiciones de carga controladas.

Confirmar dos teléfonos, participantes, ruta y acceso al servidor fuera de casa. Completar el registro de 60 minutos con batería, datos, señal y recuperación. La escucha del tono, la evaluación auditiva de TalkBack, usabilidad y rumbo requieren observación de participantes. Este informe conservará los resultados pendientes hasta contar con esa evidencia.


## Ensayo local en el Samsung · 01/12/2026

El Samsung inició sesión con el pasajero Premium 54, abrió la línea Viñani - La Cultura y consultó su ubicación física. La referencia se utilizó temporalmente para generar posiciones QA próximas; las coordenadas privadas quedaron fuera del repositorio.

Para aislar la alerta se enviaron posiciones controladas del micro 20 por tracking/position desde un script en la PC, primero fuera de 200 metros y después a unos 56 metros de la referencia. Esta ventana valida API y recepción en teléfono físico. El envío GPS desde la app del conductor del emulador conserva su comprobación aparte. Se finalizaron ambos recorridos QA y se cerraron las sesiones del conductor.

La primera ventana tuvo 23 solicitudes de posición en 90 segundos, con duraciones HTTP observadas entre 170 y 523 ms. Son tiempos completos de petición desde la PC en la red local; no equivalen a latencia de transporte conductor–pasajero durante un recorrido.

### Defecto encontrado y corrección

Los reportes podían llegar unos milisegundos adelantados respecto al reloj del Samsung. La evaluación original de cercanía ocurría únicamente cuando cambiaban sus entradas, por lo que quedaba esperando aunque la muestra ya fuese válida un segundo después. Se añadió una reevaluación cada segundo mientras la alerta está activa, conservando el rechazo a horas futuras y la protección contra duplicados. Una regresión adelanta el timestamp 500 ms y verifica un único disparo al avanzar el reloj, sin otra posición.

### Aviso sonoro

El usuario primero informó que no escuchó el aviso. Android mostró volumen multimedia activo, salida por altavoz y nivel 12 de 15. Se añadió espera al estado de carga del audio y una acción Reproducir aviso. Al repetirlo el usuario confirmó un sonido de menos de un segundo, consistente con el archivo original de 0,4 s. Se amplió el recurso a tres pulsos en 1,5 s. La aceptación humana de la versión ampliada queda pendiente.

### Validación de los cambios

TypeScript y lint aprobados. Pasaron 32 pruebas smoke y 63 pruebas UI. El intervalo de batería continúa con USB cargando, por lo que no se atribuye descarga a este ensayo. La sesión real de una hora con contadores permanece abierta.

## Ensayo con la app del conductor en el emulador

Se inició sesión en Expo Go del emulador con el conductor QA asignado al micro 20 y la línea 16. Se prepararon proveedores Android de prueba en el emulador para suministrar coordenadas próximas al punto de espera del pasajero. Al pulsar Iniciar recorrido, la consola mostró Recorrido en curso y después Posición enviada. En este ensayo, el envío salió de la aplicación del conductor.

El Samsung pasajero mostró el marcador del micro 20 y contador dos. Al finalizar desde la consola, confirmar el diálogo y esperar la respuesta, el emulador mostró Unidad disponible y Recorrido finalizado. El Samsung volvió a contador uno. Se retiraron los proveedores de ubicación simulada del emulador y se restauró el permiso de shell.

La sesión confirma inicio, captura de ubicación de prueba, transmisión y fin entre dos instancias reales de la app por el backend local. El movimiento y la cobertura del trayecto físico y la medición de consumo de una hora conservan su aceptación pendiente.


## Corte de Wi-Fi controlado en el Samsung

Con la app del conductor del emulador en recorrido y el Samsung mostrando dos unidades, se deshabilitó temporalmente solo la Wi-Fi del teléfono. Los datos móviles se conservaron en su estado habilitado. La ventana medida entre la orden de corte y la orden de restauración fue de 15 segundos. El teléfono mostró «Estás sin conexión», timeout del servicio realtime y Reintentar conexión.

Seis segundos después de restaurar Wi-Fi aún se observó el estado de desconexión. Se pulsó Reintentar conexión y se recuperó la flota con dos unidades, incluido el micro 20, sin incremento del contador. Esta ejecución acredita recuperación mediante acción explícita. La recuperación automática y su duración necesitan un ensayo separado con observación continua y relojes.

Se finalizó desde el diálogo del conductor y el Samsung volvió a contador uno. Se retiraron los proveedores de prueba del emulador y se restauró el permiso de simulación de shell. La Wi-Fi del Samsung quedó habilitada y los datos móviles conservaron su valor original.

## Pendientes concretos para continuar

- Confirmar la percepción del tono ampliado. La reproducción breve anterior sí fue confirmada por el usuario.
- Repetir el corte observando si se recupera automáticamente antes de pulsar Reintentar y medir el tiempo desde conectividad restaurada.
- Ejecutar el registro físico de una hora sin carga USB para batería, con un contador de datos definido y un servidor accesible durante el trayecto.
- Conservar la aceptación de TalkBack y usabilidad con observadores.

## Recuperación automática observada

Se repitió un corte local de Wi-Fi de diez segundos sin pulsar Reintentar, con el micro 16 como unidad restante de la línea. Se tomó como origen la orden de restaurar Wi-Fi. La muestra a 7,7 s todavía mostró offline; a 15,2 s se observó «Ver unidades · 1» y a 22,8 s se mantuvo ese contador. La recuperación observada está acotada entre 7,7 y 15,2 s desde la orden, que incluye el retorno de la conectividad del teléfono. La frecuencia de captura de jerarquía Android impide asignar un instante exacto o aislar el tiempo de recuperación de la app.

Esta repetición acredita recuperación automática para el corte ensayado y complementa la prueba manual anterior. La prueba de cobertura de campo permanece pendiente.


## Registro de batería del Samsung y cierre anticipado

El usuario solicitó detener el ensayo antes de completar la hora. El CSV mediciones/ensayo-local-2026-12-01.csv conserva 20 muestras entre 14:57:38 y 15:16:43 (UTC−05:00), con 1145,7 segundos observados, equivalentes a 19 minutos y 5,7 segundos.

| Medición | Resultado |
| --- | --- |
| Batería inicial | 75 % |
| Batería final | 73 % |
| Diferencia observada | 2 puntos porcentuales |
| Muestras con carga USB, AC o inalámbrica | 0 |
| Muestras con Go Tacna en primer plano | 20 de 20 |
| Conexión | Wi-Fi doméstica con ADB por red |
| Trabajo del conductor | App en emulador con posiciones controladas |
| Datos transferidos atribuibles a la app | Sin medición válida. Android denegó lectura de contadores de interfaz. |

El resultado corresponde a este intervalo y condiciones. El porcentaje entero de batería y la duración parcial impiden concluir el consumo de una hora o generalizarlo a cobertura móvil y recorrido físico.

Se detuvieron el registrador y la inyección de ubicaciones. El conductor confirmó Recorrido finalizado y Unidad disponible. La interrupción del proceso impidió ejecutar la restauración automática del tiempo de pantalla, por lo que se consultó al usuario y se fijó su preferencia de 30 segundos. Se restauró el permiso de simulación del emulador y se devolvió ADB del Samsung a modo USB, cerrando la conexión de depuración por Wi-Fi.

### Instrumentación

Se añadió scripts/measure-android.ps1, que exporta muestras CSV de batería, carga y actividad de la app. Para ejecuciones futuras guarda el tiempo de pantalla original en un archivo .settings.json. Crear un archivo con la ruta del CSV seguida de .stop permite finalizar normalmente y restaurar el ajuste. Se comprobó el registrador y la restauración con una ejecución de dos segundos en el emulador. Esa comprobación conserva su condición de diagnóstico y no se mezcla con las muestras físicas.

### Estado al detener

Ensayo local parcial finalizado por indicación del usuario. La sesión de campo de una hora, consumo de datos y aceptación humana del tono ampliado conservan sus casillas abiertas.
