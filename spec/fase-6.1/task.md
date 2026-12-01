# Tareas · Fase 6.1

**Cierre técnico listo para revisión.** Las comprobaciones humanas y de campo siguen abiertas y se detallan en la tabla de cierre de informe.md.

## Preparación

- [x] Leer contexto.md y revisar los pendientes heredados de 4.3 y 5.4.
- [x] Confirmar el PR #14 integrado y crear feature/movil-fase-6-1-aceptacion-usabilidad desde origin/develop actualizado.
- [x] Redactar spec.md y plan.md con escenarios, orden y criterios de aceptación.
- [ ] Confirmar en GitHub el estado y los criterios actuales de las tareas vinculadas. El acceso web a T074 y T103 falló durante la preparación.
- [x] Preparar la [matriz de ejecución](matriz.md) con el entorno inicial. Añadir la versión desplegada del backend por escenario.
- [x] Preparar dos cuentas con distinto plan y tres micros QA en la línea 16. Comparar sus instantáneas por gateway y observar Premium en Android. Reabrir recorridos de prueba al repetir los casos.

## Ejecución

- [x] Con GPS apagado, solicitar ubicación y comprobar el mensaje para activarlo manteniendo el mapa. Restaurar GPS al terminar.
- [x] Denegar el permiso en el diálogo Android y comprobar el mensaje explícito conservando la línea y el mapa. Restaurar los permisos originales.
- [x] Reabrir la app con Wi-Fi y datos del emulador apagados, recuperar catálogo desde disco e intentar actualizar sin perder las líneas. Restaurar red.
- [x] Verificar centrado del micro 16 en Android mediante Ver ubicación: marcador [468,917][612,1061] dentro del mapa [42,367][1038,1610]. La regresión confirma también el target de referencia al volver del diálogo.
- [x] Verificar login, perfil y restauración de la cuenta de pruebas al detener y reabrir Expo Go en Pixel_10a.
- [x] Cambiar gratuito 53 → Premium 54 → gratuito 53 en Android. Comprobar lista vacía en Premium y recuperación del favorito propio al volver.
- [x] Guardar ruta 16 desde el mapa y comprobarla en favoritos junto al micro 16. Quitar una ruta desde la lista conservó el micro.
- [x] Recuperar el micro 20 tras cerrar sesión y volver a entrar en gratuito, comprobar que Premium carece de él y eliminarlo desde Android. Lista vacía confirmada.
- [x] Comprobar en la ficha del micro 16 señal antigua, último reporte y distancia y ETA no disponibles.
- [x] Observar estado moviendo y señal reciente en la ficha del micro QA 20. Guardar ese micro desde su ficha.
- [x] Verificar distancia y ETA en Pixel_10a con referencia simulada y micro 20 transmitiendo por gateway: 43 m y menos de 1 min.
- [ ] Confirmar rumbo visible en el recorrido de aceptación.
- [x] Verificar reconexión por Socket.IO y retorno desde segundo plano del pasajero gratuito, conservando el cupo de dos.
- [x] Verificar finalización con la ficha del micro QA 20 abierta en Android. Al terminar el recorrido se cerró la ficha y quedaron la lista y el contador con el micro 16.
- [x] Comparar las cuentas de desarrollo por gateway con los micros QA 20–22 transmitiendo posiciones controladas. Premium recibió [16,20,21,22] y gratuito [16,20], iguales tras reconectar. Android mostró 4 y 2 respectivamente.
- [x] Activar alerta de 200 m en Android y observar aviso del micro 20. Confirmar, activar 500 m y cancelar; volver a opciones iniciales. Android registró actividad de audio de Expo Go.
- [ ] Completar escucha humana del tono y verificar percepción sonora con el dispositivo disponible.
- [x] Comprobar aislamiento por cambio de sesión en Android, reinicio por cambio de referencia en regresión, y descarte de activación al cambiar de línea o perder Premium con la prueba de interfaz.
- [x] Revisar mapa y favoritos con texto ampliado al 150 % en Pixel_10a y restaurar la escala original.
- [x] Comprobar que TalkBack se vincula como servicio de accesibilidad en Pixel_10a y restaurar su estado inicial al terminar.
- [x] Activar TalkBack y seleccionar la línea 13 mediante exploración y doble toque, evitando el diálogo con permiso temporal de notificaciones. Restaurar ajustes.
- [x] Comprobar tres acciones de selección en Android: línea 16, marcador y Ver ubicación del micro. Se usó búsqueda previa y desplazamiento de pantalla.
- [ ] Completar evaluación auditiva de TalkBack, foco al cerrar ficha, texto ampliado en otras vistas y usabilidad con participantes de Fase 2.
- [x] Revisar las rutas y el controlador de recuperación; documentar campos y dependencia de correo. La revisión local de aforo sigue sin encontrar una fuente de ocupación actual.
- [x] Corregir acceso inicial al mapa del pasajero y verificarlo en Pixel_10a. Añadir regresión automatizada para ambos roles y revalidación.
- [x] Corregir los defectos reproducidos de entrada por rol y solicitud de ubicación, y verificar sus regresiones.

## Validación y entrega

- [x] Ejecutar typecheck, lint, smoke y UI. Registrar la repetición de Jest en informe.md.
- [x] Verificar arranque con npx expo start y apertura de bienvenida, mapa, cuenta y favoritos en Android.
- [ ] Completar el recorrido Android con señal reciente, alerta sonora y aceptación de ambos planes.
- [x] Crear [informe.md](informe.md) con resultados iniciales y dependencias. Actualizarlo durante la fase.
- [x] Actualizar contexto.md y añadir referencias a la evidencia de 6.1 en las fases heredadas.
- [x] Precisar en plan.md las condiciones y los datos que se registrarán durante una hora en 6.2. La ejecución en campo conserva su fase original.

## Ajuste de alcance · 01/12/2026

La ocupación actual se pospone por instrucción del usuario. La dependencia de aforo documentada conserva valor para retomarla en el futuro y deja de bloquear esta entrega. Continúan las comprobaciones de ubicación, distancia, ETA, cercanía y accesibilidad.

- [x] Conservar la consulta explícita de ubicación durante el desmontaje temporal de la flota y descartar respuestas al cambiar de línea. Regresión automatizada aprobada.
- [x] Recuperar Expo Go con localhost y adb reverse en 8108, y completar consulta de ubicación nativa con proveedores de prueba.

- [x] Recuperar acceso al gateway en la universidad con publicación autorizada en 192.168.146.69. API y Socket.IO verificados. Registrar reversión para casa en informe.md.
- [x] Recuperar descarga de Expo Go con Metro local en 8107 y adb reverse. La aceptación nativa de ubicación sigue abierta por error del proveedor del emulador.
