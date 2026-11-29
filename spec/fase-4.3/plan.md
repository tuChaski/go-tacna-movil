# Plan de ejecución · Fase 4.3

1. **Preparar ambos dispositivos.** Iniciar la app con `npx expo start`. Comprobar acceso a la API y Socket.IO desde la misma red. Usar la línea 16, Viñani - La Cultura, y el micro Z7A-218. Abrir la línea como pasajero en el teléfono antes de iniciar el recorrido en el emulador.
2. **Observar el recorrido.** Iniciar como conductor, proporcionar al emulador varios puntos sucesivos del trazado y seleccionar el micro en el teléfono. Anotar la hora de envío y recepción, el rumbo, la distancia, el ETA o el motivo de su indisponibilidad. Volver a entrar en la línea con el micro ya activo para verificar también la lista inicial.
3. **Comprobar recuperación.** Interrumpir temporalmente la red del pasajero mientras el conductor sigue emitiendo. Reconectar, cambiar a la línea 17 y regresar a la 16. Repetir tras enviar la app del pasajero al segundo plano. Finalizar desde el conductor y verificar la retirada en el teléfono.
4. **Revisar el flujo de pasajero.** Contar toques y recorrer el flujo con TalkBack y texto ampliado. Registrar diferencias respecto a Figma. Si siguen abiertas las comprobaciones de permiso, cámara o reapertura desde caché de Fase 3, registrar sus resultados por separado.
5. **Registrar resultados.** Anotar dispositivo, ruta, hora, resultado esperado y observado por criterio en `task.md`. Si se detecta un fallo, localizarlo en el emisor, la sala o la pantalla antes de corregirlo y repetir el caso. El informe final recogerá las pruebas ejecutadas y los pendientes reproducibles.

## Carpetas de trabajo

| Carpeta existente | Uso durante la fase |
| --- | --- |
| `src/features/driver/` y `src/services/location/` | Revisar la asignación y el envío de ubicaciones cuando falle el origen de la señal. |
| `src/services/websocket/` y `src/store/` | Revisar suscripción por línea, instantánea inicial, actualización de la flota y reconexión. |
| `src/features/passenger/` | Revisar mapa, marcadores, ficha, ETA e interacción accesible. |
| `tests/` | Ejecutar las pruebas existentes y cubrir los defectos reproducidos durante la integración. |
