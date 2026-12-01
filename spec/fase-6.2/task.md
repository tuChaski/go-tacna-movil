# Tareas · Fase 6.2

## Preparación

Consultar la [revisión de backend para las fases pendientes](../revision-backend-fases-pendientes.md) antes del ensayo.

- [x] Revisar contexto.md y el plan de mediciones de 6.1.
- [x] Confirmar PR #15 integrado y crear feature/movil-fase-6-2-pruebas-campo desde origin/develop actualizado.
- [x] Redactar alcance, trazabilidad y método de ejecución.
- [ ] Confirmar criterios y estado vigente de T073, T104 y T105 en GitHub. La consulta web inicial falló.
- [ ] Confirmar ruta, participantes, cuentas y unidad asignada. El usuario dispone de un teléfono físico y emulador. ADB detecta por ahora solo el emulador.
- [ ] Preparar prueba local teléfono–emulador y medir el rol ejecutado en el teléfono. Registrar por separado el ensayo y el recorrido de campo.
- [x] Conectar el Samsung SM-A556E, Android 16, por ADB autorizado y abrir la bienvenida de Go Tacna en Expo Go. Registrar carga USB activa antes de medir consumo.
- [ ] Confirmar acceso al backend durante el trayecto y descarga del proyecto Expo.
- [ ] Registrar versiones y preparar contadores, relojes y objetivos de medición.
- [x] Identificar emulador y Expo Go, comprobar REST y suscripción local, y preparar registro-campo.md. Las mediciones físicas conservan sus casillas abiertas.

## Recorrido

- [ ] Registrar batería y datos iniciales, condiciones de pantalla y hora.
- [ ] Iniciar recorrido y confirmar unidad visible en el pasajero.
- [ ] Observar movimiento, rumbo, señal, distancia y ETA con referencia válida.
- [ ] Ejecutar y documentar 60 minutos efectivos o informar la duración real y repetir si falta tiempo.
- [ ] Registrar pérdidas de cobertura y recuperación, o realizar un caso controlado adicional identificado.
- [ ] Verificar fin del recorrido, retirada del micro y cese de posiciones.
- [ ] Registrar batería y datos finales, diferencias y limitaciones de atribución.

## Aceptación humana heredada

- [ ] Escuchar el aviso de cercanía, confirmar unicidad y comprensión.
- [ ] Revisar lectura TalkBack y foco al cerrar la ficha.
- [ ] Completar usabilidad pendiente con participantes y registrar dispositivos y observaciones.
- [ ] Revisar las demás vistas con texto ampliado según los pendientes de 6.1.

## Validación y cierre

- [x] Corregir el aviso que quedaba esperando por timestamps ligeramente futuros y cubrirlo con regresión. Mejorar carga y repetición del audio tras la prueba física.
- [ ] Aceptar con el usuario el tono ampliado de tres pulsos.
- [x] Ejecutar typecheck, lint, 32 pruebas smoke y 63 UI tras las correcciones.
- [x] Iniciar informe.md con preparación local, límites de las muestras y soporte pendiente del backend. Completar al ejecutar el recorrido.
- [ ] Actualizar contexto.md y referencias heredadas, y preparar el inventario de 6.3.

La preparación de estos documentos conserva abiertos los resultados de campo. La ocupación actual se mantiene pospuesta por acuerdo del usuario.

- [x] Ejecutar ensayo local en Samsung como pasajero Premium con posiciones QA por API desde PC; registrar duración y límites de los tiempos HTTP.
- [x] Confirmar con el usuario que Reproducir aviso produce sonido. El tono ampliado conserva aceptación pendiente.

## Ensayo local teléfono–emulador

- [x] Iniciar desde la app del conductor QA en el emulador y comprobar Posición enviada con proveedores de prueba.
- [x] Confirmar micro 20 y contador dos en el Samsung pasajero.
- [x] Finalizar desde el diálogo del conductor y comprobar contador uno en el Samsung. Restaurar ubicación simulada del emulador.
- [ ] Completar trayecto físico, cortes de cobertura y mediciones de una hora. Estos resultados mantienen su registro independiente del ensayo local.

- [x] Ejecutar corte controlado de Wi-Fi en Samsung durante 15 s y observar estado sin conexión. Restaurar Wi-Fi y recuperar dos unidades mediante Reintentar conexión.
- [x] Repetir corte Wi-Fi sin reintento manual. A los 7,7 s de ordenar restauración permanecía offline y a los 15,2 s se observó contador uno, mantenido a los 22,8 s. Registrar intervalo y método en informe.md.

## Registro físico parcial detenido por el usuario

- [x] Preparar ADB por Wi-Fi y registrar batería del Samsung sin USB: 20 muestras en 19 min 5,7 s, de 75 % a 73 %.
- [x] Detener la sesión a petición del usuario, finalizar recorrido, retirar proveedores QA, restaurar apagado a 30 s según su elección y volver ADB a modo USB.
- [x] Añadir registrador CSV con cierre mediante .stop, respaldo del tiempo de pantalla y prueba de restauración en emulador.
- [ ] Completar, cuando se programe, la sesión física de una hora y medición de datos con alcance definido. El ensayo parcial no satisface ese criterio original.
