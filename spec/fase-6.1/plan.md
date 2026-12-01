# Plan de ejecución · Fase 6.1

## 1. Preparar el inventario

Leer contexto.md y los registros abiertos de 4.3 y 5.1–5.4. Mantener el ID original de cada tarea y comparar con las issues y PR antes de modificar su seguimiento. T074 y T103 se toman de las referencias locales existentes. La consulta web de ambas issues falló al preparar estos documentos, por lo que su estado remoto queda pendiente de confirmación. [T074](https://github.com/tuChaski/go-tacna-frontend/issues/103) · [T103](https://github.com/tuChaski/go-tacna-frontend/issues/98)

Registrar una matriz durante la ejecución con los campos caso, origen, precondiciones, pasos, resultado esperado, resultado observado, dispositivo, versión de app/backend, evidencia y pendiente asociado. Confirmar una cuenta gratuita, una Premium y una línea con tres unidades activas para la aceptación de 5.3. Registrar los datos de prueba sin contraseñas.

## 2. Ejecutar por bloques

1. Comprobar gateway y Socket.IO con las URLs configuradas. Verificar que el emulador y el teléfono acceden al mismo entorno y anotar las versiones.
2. Probar acceso, cuenta, caché y favoritos para asegurar que las sesiones y los datos de referencia estén disponibles.
3. Ejecutar seguimiento con unidades activas, ficha abierta, cambio de línea, pérdida y retorno de red y fin del recorrido.
4. Comparar los planes en el mismo escenario de flota y probar la cercanía en primer plano con sonido audible.
5. Repetir la navegación con TalkBack y texto ampliado. Registrar el recorrido de tres toques y los problemas de comprensión que reporten los participantes disponibles.

## 3. Corregir y volver a probar

Reproducir cada defecto antes de editar. Trabajar en el dominio y la capa existentes del móvil, reutilizando clientes, sesión y componentes. Añadir una prueba de regresión cuando sea necesaria para el fallo encontrado. Actualizar el caso tras comprobar la corrección en su entrada normal.

Consultar la versión en package.json y la documentación correspondiente de Expo antes de tocar sus APIs. Separar lo comprobado en Expo Go de las capacidades que requieren otro cliente Android. Revisar aforo y recuperación en el backend actualizado. Si el contrato habilita una función pendiente, precisar el cambio en estos documentos y verificarla por gateway antes de implementarla.

## 4. Cerrar con evidencia

Ejecutar typecheck, lint, smoke y UI. Probar el arranque mediante npx expo start y documentar el recorrido en Android. Crear informe.md al ejecutar la fase con los apartados «Qué se hizo y cómo se hizo», «Resultados por escenario», «Qué falta del backend para completar esta fase» y «Pendientes que pasan a 6.2 o conservan su dependencia». Actualizar contexto.md y las tareas afectadas solo con los resultados verificados.

## Preparación de mediciones para 6.2

Elegir una ruta de Tacna y dos teléfonos, uno conductor y otro pasajero, con autorización de quienes participan. Registrar modelo, versión Android, versión móvil y backend, ruta, hora de inicio y fin, proveedor de red, porcentaje de batería y consumo de datos inicial. Mantener el recorrido durante una hora y anotar cada corte de señal, cambio de red y recuperación junto a su duración.

Al finalizar, registrar batería y datos finales en cada equipo. Para latencia, contrastar la hora del reporte del conductor y la recepción observada por el pasajero, indicando cómo se sincronizaron sus relojes. Conservar observaciones de señal, ETA, permisos y fin del recorrido. Usar posiciones controladas únicamente cuando se documente expresamente esa condición. El informe de campo debe indicar qué muestras provienen del recorrido y cuáles se obtuvieron en pruebas controladas.

## Ajuste de alcance · 01/12/2026

La ocupación actual se pospone por instrucción del usuario. La dependencia de aforo documentada conserva valor para retomarla en el futuro y deja de bloquear esta entrega. Continúan las comprobaciones de ubicación, distancia, ETA, cercanía y accesibilidad.
