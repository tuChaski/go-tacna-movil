# Plan de ejecución · Fase 6.2

## 1. Preparar entorno y participantes

Releer contexto.md, la constitución y los pendientes de 6.1. Contrastar las tareas remotas y el contrato de telemetría vigente. Elegir ruta de Tacna y una unidad, con conductor y un observador que opere la app cuando corresponda. Coordinar las acciones con el vehículo detenido.

Preparar un Android para conductor y otro para pasajero. Registrar modelo, Android, Expo Go, commit móvil y versión desplegada del backend. Confirmar cuentas, asignación, GPS, permisos y acceso al servidor desde ambas redes. El gateway local solo es accesible en su red configurada. Para un trayecto fuera de esa cobertura se necesita un host accesible desde la conexión móvil; verificarlo antes de iniciar el cronómetro.

Levantar con npx expo start. Confirmar que ambos dispositivos pueden cargar el proyecto por el flujo de desarrollo disponible. Si falla alguna dependencia, registrar su causa antes de ejecutar el ensayo.

## 2. Fijar el método de medición

El usuario confirmó un teléfono físico además del emulador. Con esa disponibilidad puede ejecutarse un ensayo local con un rol en el teléfono y otro en el emulador, y medir el consumo del teléfono para ese rol. Si se intercambian roles, registrar sesiones independientes. Para el recorrido fuera de la Wi-Fi, confirmar primero acceso al servidor y quién operará cada cliente. La evidencia de consumo del emulador conserva su carácter de diagnóstico local.

| Medición | Método y datos requeridos |
| --- | --- |
| Duración | Registrar inicio y fin con reloj sincronizado. Conservar interrupciones y tiempo efectivo. |
| Latencia | Para la misma unidad y reporte, comparar timestamp del servidor con recepción en cliente, indicando desfase de relojes y método. Si se mide observación visual, identificar su resolución y error. |
| Batería | Tomar porcentaje inicial y final por teléfono, carga conectada, brillo, modo de ahorro y tiempo de pantalla. Usar puntos porcentuales para la diferencia. |
| Datos | Registrar bytes o MB iniciales y finales y fuente del contador. Expo Go comparte recursos y puede incluir descarga del bundle y otras apps de prueba; definir el intervalo tras cargar el proyecto y documentar el alcance del contador. |
| Recuperación | Anotar inicio del corte, retorno de red y momento de recuperar lista y posiciones. Separar la espera de red de la recuperación de la app. |

La instrumentación que se necesite se añadirá en la ejecución tras revisar los medios disponibles. Reutilizar timestamps, logs y eventos existentes y evitar guardar tokens o trazas privadas.

## 3. Recorrer y anotar

Realizar una sesión objetivo de 60 minutos con las apps visibles. Registrar al menos las condiciones de inicio y fin y observaciones periódicas de señal, ficha y ETA. Ante incidentes, anotar momento y pasos. Probar el cierre del recorrido y el estado del pasajero.

Usar durante la ejecución esta estructura de registro.

| Hora | Equipo y red | Ruta/micro | Acción | Señal y ETA | Resultado observado | Evidencia |
| --- | --- | --- | --- | --- | --- | --- |

Para cada teléfono, conservar también duración, batería inicial/final y consumo inicial/final. Adjuntar un registro de incidentes con duración, causa observada, recuperación y repetición si aplica.

## 4. Resolver y entregar

Reproducir los fallos dentro del móvil y añadir regresión cuando resulte necesaria. Las incidencias del servidor se describirán con operación, respuesta, impacto y comprobación de aceptación. Ejecutar typecheck, lint y las suites pertinentes al modificar código.

Al finalizar, redactar informe.md con «Qué se hizo y cómo se hizo», resultados medidos y sus limitaciones, pendientes heredados y «Qué falta del backend para completar esta fase». Consolidar lo que deba retomarse en 6.3 y actualizar contexto.md. La aceptación auditiva requiere observación humana y conserva su casilla hasta recibir el resultado.
