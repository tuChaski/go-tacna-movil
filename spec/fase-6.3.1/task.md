# Tareas · Fase 6.3.1

Estado: rediseño inicial implementado; aceptación parcial. Rama `feature/movil-fase-6-3-1-pulido-visual`, base `efbcd4d`. Cada V-ID corresponde a spec.md. Las referencias T son heredadas; su estado remoto queda pendiente de contraste. Resultados y capturas en [informe.md](informe.md).

## Preparación

- [x] Confirmar rama y árbol limpio antes de redactar documentos.
- [x] Leer contexto.md, constitución e inventario de 6.3.
- [x] Revisar código de tema, contenedor, pasajero, cuenta, favoritos, acceso y asignación del conductor.
- [x] Consultar sitios oficiales de Transit y Citymapper; registrar propuestas y límites de la referencia.
- [x] Intentar consulta de Figma y T051/#44; registrar acceso no disponible.
- [x] Crear spec.md, plan.md y task.md con alcance, orden y criterios.
- [ ] Confirmar criterios/estado de T049, T050–T052, T092/T093, T074/T103, T063/T064 y T106 en GitHub.
- [ ] Revisar páginas/nodos relevantes de Figma y registrar correspondencia con cada flujo.
- [ ] Capturar antes de cada flujo V01–V09 y fijar configuración de pruebas.

## Base visual · A

- [x] Revisar paleta y contraste real, tipografía, espaciado, radios y superficies desde tokens existentes.
- [x] Unificar encabezados, botones, campos, tarjetas, diálogos y estados sin reducir objetivos de 48×48 dp.
- [x] Comparar retrospectivamente la pantalla del pasajero con la base efbcd4d y la captura actual. La comparación previa a la propagación no se realizó.
- [x] Diferenciar selección de línea con una marca visible y completar botones de favoritos, ubicación y recorrido con símbolos y texto. Selección de 10-b comprobada en Android.

## Pasajero · B · T051/T063/T093/T103

- [x] V03: compactar acceso a cuenta y priorizar búsqueda, líneas y mapa. Navegación al perfil comprobada en emulador; invitado conserva exploración.
- [x] V04: verificar filtro y cambio de línea en Android. Se observaron dos micros, uno al filtrar, dos al quitar el filtro y cero al cambiar a Terminal - Ciudad Nueva.
- [x] V05: equilibrar área del mapa, controles y ficha; preservar atribución del proveedor.
- [x] V05: comprobar línea → micro → ubicación en tres toques desde el catálogo con la línea visible. Se centró la cámara en el micro 20 de Viñani - La Cultura.
- [x] V06: agrupar señal, referencia, distancia, ETA y cercanía sin promesas de llegada con datos antiguos.
- [x] Repetir aislamiento por sesión, permisos, sala compartida, regreso desde segundo plano y límites por plan.

## Acceso, cuenta y favoritos · C · T050/T062/T101

- [x] V01: revisar bienvenida y prioridad de Explorar rutas; captura antes/después y acceso nativo comprobado.
- [x] V02: uniformar login/registro y verificar validación y teclado en Android.
- [x] V02: contraseña conservada al mostrarla y ocultarla en el formulario; dos intentos simultáneos de ingreso generan una llamada al cliente HTTP y se permite reintentar tras un rechazo. Pruebas automatizadas.
- [x] V07: ordenar cuenta y favoritos con datos existentes; perfil, vacío y regreso comprobados en emulador.
- [x] Verificar cierre y restauración de sesión y descarte de favoritos de otra identidad mediante regresiones de sesión, navegación y favoritos.
- [x] Mantener la revisión interna en el menú de desarrollo y comprobar la bienvenida pública mediante la suite de acceso.

## Conductor · D · T052/T064

- [x] V08: jerarquizar asignación, unidad/línea y acción principal; comprobar disponible a escala normal y 150 %.
- [x] Unificar los indicadores de captura GPS, confirmación del envío por el servidor y ausencia de unidad en la consola del conductor. Verificación automatizada de envío correcto, fallo de red y actualización de asignación.
- [x] Verificar confirmación de fin, protección del recorrido y cese de captura/envíos con unidad de prueba autorizada.

## Estados y accesibilidad · E · T049/T092/T074/T103

- [x] V09: carga, vacío, error, permiso denegado, desconexión, caché y cero unidades con mensajes/acciones pertinentes.
- [x] Verificar la ficha ampliada en el Pixel a 360 y 412 dp con texto al 100 % y 150 %. El cierre quedó por encima de la barra del sistema y devolvió al mapa en las cuatro configuraciones. Teclado verificado en el registro del Samsung. Véanse las capturas del informe.
- [x] Escucha humana en Samsung: el observador aceptó por ahora el tono de 2,5 segundos con el nivel ajustado.
Fuera del alcance por decisión del usuario el 3 de diciembre: prueba de usabilidad con participantes, sin ejecutar.
- [x] Reproducir la apertura desde cierre completo y registrar si requiere repetir el enlace Expo Go.

## Validación y entrega

- [x] Consultar documentación Expo SDK 58, índice oficial y componentes RN antes de editar.
- [x] Añadir dos regresiones de acceso compacto y cierre permitido del conductor; ajustar expectativas del mensaje de flota.
- [x] Ejecutar typecheck y lint después de implementar: aprobados, incluida repetición final.
- [x] Ejecutar smoke y UI: 32 smoke y 67 UI en 14 suites aprobadas. Repetición UI tras ajustes finales: aprobada.
- [x] Levantar con npx expo start en 8112 y recorrer bienvenida, login, mapa invitado/autenticado, cuenta, favoritos vacíos y conductor disponible. Sin builds.
- [ ] Consolidar matriz y capturas antes/después, con versiones y resultados reales.
- [x] Redactar informe.md de avance con «Qué se hizo y cómo se hizo» y «Qué falta del backend para completar esta fase».
- [x] Actualizar contexto.md y estado de especificación con resultados verificados.
- [x] Revisar criterios de cierre y separar pendientes de aceptación, campo y distribución.

## Registro de ejecución · 01/12/2026

- [x] Agrupar perfil y acciones de cuenta, distinguir las tarjetas de ruta y unidad por símbolo y conservar el color de la línea. Abrir cuenta y navegar a favoritos en Expo Go. Evidencia en el informe.

- [x] Implementar SectionCard compartido, encabezado con acción secundaria y formularios con ayudas legibles.
- [x] Calcular contraste de los pares de texto principales y seis colores de línea; valores en informe. La auditoría completa permanece abierta.
- [x] Mantener cierre de ficha fuera del scroll y ordenar acciones principales antes de opciones complementarias; regresiones UI aprobadas. Falta observación nativa de ficha con unidad activa.
- [x] Comprobar teclado virtual en login y completar accesos de pasajero/conductor existentes; restaurar ajuste de teclado a 0.
- [x] Capturar cuenta, favoritos y conductor a 360 dp/150 %; corregir espacio del encabezado interno. Restaurar densidad 420 y fuente 1.0.
- [x] Completar captura y observación final de registro, ficha, filtros, alerta y recorrido tras el cambio visual.
- [ ] Completar comparación antes/después por flujo: esta ronda conserva antes de bienvenida y capturas posteriores de las otras vistas.

## Alcance pendiente

Ocupación actual pospuesta por el usuario. La hora de campo, consumo de datos y rumbo en trayecto mantienen su registro en 6.2; servidor externo, HTTPS y correo mantienen la revisión de backend. TalkBack queda como trabajo futuro. La evaluación con participantes fue descartada. El avance implementado no cierra los criterios aún sin evidencia. No se autoriza commit/push/PR en esta entrega.

## Repetición del 2 de diciembre

- [x] Registrar capturas de señal antigua, señal reciente con telemetría de desarrollo, filtro, lista completa, línea vacía, mapa centrado y registro con texto ampliado.
- [x] Verificar el catálogo local en casa con respuesta HTTP 200.
- [x] Repetir las 67 pruebas con el comando habitual. Se asignaron 30 segundos al escenario integrado sin geometría. Las 14 suites aprobaron.

## Ensayo de conductor y alerta Premium en Pixel 10a

- [x] Iniciar desde la consola, elegir Continuar en la confirmación y finalizar en el segundo intento. Tras el cierre se recuperaron la unidad disponible y el acceso a la cuenta.
- [x] Activar el aviso a 200 m y comprobar el mensaje del micro 20 con posiciones de desarrollo. Entendido permitió configurar una nueva alerta.
- [x] Confirmar en el gateway el cese de envíos de posición desde el Pixel 10a. Hubo tres POST durante el recorrido y cero en los 16 segundos posteriores, aun con tres cambios adicionales de ubicación simulada.
- [x] Observar simultáneamente la línea 16 en el Samsung como invitado y el recorrido desde el Pixel. El micro 20 apareció una vez al transmitir y desapareció al finalizar.
- [x] Ejecutar el disparo y la repetición manual del aviso en el Samsung con posiciones sintéticas y registrar la captura.
- [x] Registrar la escucha del aviso original y de su repetición en Samsung. Ajustar un segundo adicional y +4,35 dB según la observación y repetir la prueba física.
Trabajo futuro acordado: las comprobaciones de lectura y retorno del foco con TalkBack se trasladan al apartado de accesibilidad futura de contexto.md.
- [x] V02: enviar el registro vacío en el Pixel y verificar errores de contraseña, confirmación y aceptación de términos junto a sus controles.
- [x] Contrastar la estructura del mapa, selector de ruta, línea y micro seleccionado con P01–P04 de la página 04 de Figma. El informe registra diferencias y alcance de la consulta.
- [x] V02 · Samsung Galaxy A55 a 150 %: corregir la confirmación, desplazarse con el teclado abierto y pulsar Crear cuenta. Se verificó validación local y se restauró la escala original.

## Base visual, pasajero, cuenta y favoritos · 3 de diciembre

- [x] Usar el borde de control y el radio del tema en los botones del mapa conservando el objetivo de 48 dp.
- [x] Identificar el punto de referencia de distancia y llegada en la ficha y distinguir la hora del último reporte.
- [x] Probar desde Mis favoritos la recuperación tras un error y la eliminación de una ruta conservando el micro del mismo número.
