# Informe de desarrollo · Fase 5.4

## Estado de la entrega

**Cierre parcial acordado.** Se entrega la implementación disponible de 5.4 y se trasladan las verificaciones Android a la Fase 6. Las casillas pendientes conservan su estado. T068 mantiene abierta la ocupación actual, que requiere la entrega de T034 y su integración móvil.

Implementadas las alertas locales de cercanía en primer plano para pasajeros Premium y la consulta de capacidad nominal en la ficha. El aforo actual queda pendiente de una fuente de ocupación del backend.

## Qué se hizo y cómo se hizo

1. **Verificación del contrato.** Se contrastaron CU-15 y CU-16 con las rutas de Core, el servidor realtime y la copia de OpenAPI. La rama remota develop del backend apuntaba a 6e8ea16. CU-16 permite elegir un umbral de distancia o tiempo. Para esta entrega se eligió distancia directa, usando como punto de espera la ubicación que el pasajero obtiene explícitamente. Los radios de 200 y 500 metros son opciones de interfaz elegidas para probar el flujo. El contraste visual con Figma y la consulta directa de las issues quedaron pendientes de acceso.
2. **Permisos y ciclo de vida.** TrackingAccessNotice reutiliza la consulta del plan de 5.3 y entrega al mapa el resultado confirmado. La pantalla monta los controles con Premium vigente y los retira al perderlo o al fallar la revalidación. La alerta pertenece a la línea abierta y a su punto de espera. Cambiar de línea, consultar otro punto, salir de la vista o pasar a segundo plano desmonta la activación.
3. **Detección y aviso.** ProximityAlert usa la flota autorizada por Socket.IO y las funciones existentes de distancia y frescura. Un reporte con estado moviendo y fecha reciente activa el aviso al alcanzar o entrar en el radio. El pasajero ve el identificador del micro, oye un tono local mediante expo-audio y puede confirmar el aviso. El componente registra el disparo antes de pedir la reproducción para evitar repeticiones y permite cancelar la espera. La pérdida de red vacía la flota y la evaluación se reanuda cuando llegan muestras válidas.
4. **Información de ocupación.** OccupancyInfo consulta GET micros/{id} con el cliente HTTP compartido y valida el identificador y la capacidad antes de mostrarla. En desarrollo, el micro 16 respondió con capacidad nominal de 30 pasajeros. La ficha muestra «Aforo no reportado» porque el contrato revisado carece de una medición actual de pasajeros a bordo. La capacidad de 30 sigue siendo válida aunque la ocupación sea desconocida.
5. **Pruebas.** Se añadieron pruebas de interfaz para muestras antiguas y fuera de radio, entrada en el radio, cancelación, confirmación, reactivación, reproducción única y capacidad nominal. La reproducción se verifica con un sustituto del módulo de audio en Jest. TypeScript y lint aprobados; 32 pruebas smoke y 57 pruebas Jest aprobadas. Metro arrancó con npx expo start --port 8104 y sirvió el paquete Android con HTTP 200.

## Pendientes y aceptación

- Para completar el aforo, T034 debe indicar el origen del reporte por micro, el significado de su valor o nivel, la fecha de medición, el criterio de vigencia y cómo obtiene la app esos datos con el permiso correspondiente.
- Confirmar con diseño los radios y el flujo, probar el tono audible, permisos y TalkBack en un Android con cuenta Premium y unidad activa. En esta ejecución ADB no enumeró Pixel_10a tras intentar iniciarlo. La descarga del paquete acredita el arranque de Metro.
- Esta versión evalúa cercanía mientras la línea está abierta. Los avisos con pantalla bloqueada o en segundo plano requieren especificación y validación separadas.
- Sigue pendiente la prueba heredada de 5.3 con dos cuentas de desarrollo y tres micros activos de la misma línea.

## Qué puede completarse ahora en el móvil

- Verificar en Android con Expo Go que al entrar un micro en el radio elegido aparece el aviso y se escucha el tono una sola vez. La prueba automatizada acredita la solicitud de reproducción. La audición real sigue pendiente.
- Probar cancelación, confirmación y nueva activación, así como salida de la línea, cambio de cuenta, pérdida de Premium, permiso de ubicación denegado y reconexión.
- Revisar etiquetas y foco con TalkBack. Confirmar con diseño los radios iniciales de 200 y 500 metros y la presentación de los estados.
- Completar la aceptación heredada de 5.3 cuando se disponga de una línea con tres unidades activas y dos cuentas con distinto plan.

Estas comprobaciones permiten cerrar la parte de cercanía en primer plano. El aforo actual requiere la entrega descrita a continuación y su posterior integración móvil.

## Qué falta del backend para completar esta fase

La revisión se realizó sobre develop 6e8ea16. El bloqueo identificado corresponde a la medición de ocupación actual de cada micro. La consulta de capacidad nominal y la telemetría usadas para cercanía ya están disponibles.

| Entregable de T034 | Qué necesita el equipo móvil | Cómo comprobarlo |
| --- | --- | --- |
| Fuente del aforo | Definir quién registra o calcula los pasajeros a bordo o el nivel de ocupación, y cómo actualiza ese reporte. | Generar un reporte de prueba para un micro concreto y comprobar que puede recuperarse. |
| Contrato de consulta y actualización | Publicar la operación REST o evento que entrega la ocupación, el identificador del micro, la fecha de medición y la representación de un reporte ausente. Si se entrega un nivel, documentar su significado. | Consultar dos micros y verificar que cada respuesta o evento corresponde al micro solicitado. |
| Vigencia | Definir cuándo un reporte deja de ser vigente y qué sucede si termina el recorrido o se pierde la fuente de datos. | Probar un reporte reciente, uno vencido y una unidad sin reporte. |
| Autorización | Precisar y aplicar en el servidor qué pasajero puede consultar el aforo y cómo se responde al acceso rechazado o a la pérdida de vigencia de Premium. | Comparar una cuenta autorizada, una gratuita y un invitado según la política publicada. |
| Publicación y entorno de prueba | Documentar campos, unidades, errores y ejemplos en el contrato del sistema y desplegar la versión correspondiente por el gateway. | Entregar una unidad con reporte verificable para que el móvil pruebe la ficha en Expo Go. |

El backend puede ampliar una operación existente o publicar una específica. El móvil integrará la estructura que publique el equipo. Para cercanía en primer plano, CU-16 permite calcular el umbral con las posiciones actuales. La validación sonora y de accesibilidad corresponde al cliente Android.

## Pendientes trasladados a la Fase 6

| Pendiente | Seguimiento previsto | Criterio para cerrarlo |
| --- | --- | --- |
| Sonido y aviso visual en Android | 6.1, aceptación funcional | Registrar el disparo único, confirmación, cancelación y nueva activación en Expo Go. |
| Limpieza, permisos y reconexión | 6.1, aceptación funcional | Verificar salida, cambio de cuenta o línea, pérdida de Premium, GPS denegado y recuperación de señal. |
| TalkBack y contraste visual | 6.1, usabilidad | Registrar foco, etiquetas y comprensión del aviso y la ficha. |
| Gratuito frente a Premium con tres micros | 6.1, heredada de 5.3 | Comparar IDs y contador con dos cuentas de desarrollo y repetir tras reconexión. |
| Ocupación actual | T034 y T068 | Recibir contrato y fuente de aforo, integrar el reporte y probar vigencia, ausencia y autorización. Retomar cuando el backend lo entregue. |
| Avisos en segundo plano y pantalla bloqueada | Evaluación de capacidades en Fase 6 | Precisar el cliente compatible y el alcance antes de implementar y validar esa modalidad. |
