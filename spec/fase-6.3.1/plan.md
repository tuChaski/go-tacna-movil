# Plan de ejecución · Fase 6.3.1

## 1. Diagnóstico y referencias

Leer contexto.md antes de preparar/actualizar esta entrega. Partir del inventario de 6.3 y del código existente; capturar cada flujo V01–V09 antes de editar y registrar estado, rol, dispositivo, escala y fuente de datos. Una observación de código identifica un candidato, no demuestra por sí sola un fallo visual.

Contrastar las páginas relevantes de Figma y anotar nodo, flujo, elemento conservado y ajuste propuesto. Si continúa inaccesible, avanzar con la identidad existente y registrar el contraste pendiente. Consultar las tareas GitHub heredadas y sus criterios sin inventar estado remoto ni duplicar issues. Estudiar capturas oficiales pertinentes de Transit/Citymapper antes de atribuirles decisiones concretas.

Hallazgos iniciales de código: AccountActions coloca nombre y botones de cuenta/cierre antes del mapa; PassengerLiveScreen combina catálogo, mapa y actualización en el contenedor desplazable general; cuenta, favoritos y asignación presentan información con distintos agrupamientos. Revisar sus efectos en Android antes de elegir cambios.

## 2. Sistema visual y muestra inicial

Revisar `src/theme/index.tsx`, AppText, ActionButton, IconButton, TextField, AppHeader, ScreenLayout, ScreenStateView, AlertBox y BottomSheetCard. Conservar escalas, Inter, colores de identidad y áreas táctiles existentes, ajustando usos y variantes compartidas cuando corresponda.

Aplicar primero una muestra coherente al flujo pasajero: encabezado compacto, cuenta secundaria, búsqueda/selector, mapa y ficha. Capturar y comparar antes de extender decisiones al resto. Esta revisión es parte de la implementación autorizada futura; no requiere una aprobación adicional por cada ajuste reversible.

Definir por escrito jerarquía de acciones, estados seleccionados y color de línea. Comprobar contraste con los colores reales. No sustituir el sistema entero ni añadir dependencias para resolver espaciado, tarjetas o iconos.

## 3. Implementación por paquetes verificables

| Orden | Archivos/área previstos | Trabajo y regresión principal |
| --- | --- | --- |
| A | src/theme y src/components | Tokens y componentes comunes; estados, texto ampliado, campos, botones y diálogos. Revisar efectos sobre todas las pantallas consumidoras. |
| B | src/features/passenger y src/app/passenger.tsx | Composición del mapa, acceso compacto a cuenta, selector, ficha, filtros y avisos; conservar sala única, ciclo de vida, ubicación y aislamiento por sesión. |
| C | src/features/auth y src/app/(auth), account, favorites | Bienvenida, formularios, cuenta/favoritos y mensajes. Mantener rutas/roles actuales y validaciones; no crear flujos ausentes. |
| D | src/features/driver y src/app/driver.tsx | Asignación, indicadores y controles; verificar inicio, confirmación de fin y ausencia de envíos posteriores. No iniciar recorridos de usuarios ajenos. |
| E | Estados transversales y accesibilidad | Loading/empty/error/offline/permission-denied, teclado, TalkBack, foco y tamaños. Corregir las diferencias introducidas en A–D. |

Cada paquete registra archivos, motivo, captura posterior y casos repetidos. Si un ajuste exige nueva capacidad de backend o arquitectura, separar esa dependencia y continuar el resto sin simular soporte.

## 4. Herramientas y comprobaciones

TypeScript, React Native y Expo Router del proyecto; estilos y componentes existentes, iconos instalados, emulador Android Studio y Samsung cuando esté disponible. Antes de tocar una API Expo/RN, leer la versión de expo en package.json y consultar documentación oficial compatible, conforme a AGENTS.md. Esta entrega documental no cambia APIs ni dependencias.

Usar solo `npx expo start` para levantar/probar. Admitir `adb reverse` para conectividad del emulador. Registrar estado inicial y restaurar escalas, permisos y ajustes modificados para pruebas. No ejecutar expo run, prebuild, EAS build ni generar APK en esta fase.

Ejecutar `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run test:smoke` y `npm.cmd run test:ui` tras cambios de código. Añadir regresiones para comportamientos modificados o defectos reales: acceso a cuenta, navegación, foco, selección, permisos y aislamiento. No crear tests que solo comparen valores de estilos.

## 5. Matriz de validación

Registrar por caso: V-ID, tarea T, versión, rol/plan, dispositivo y dimensiones, escala, estado, datos/servidor o fixture, pasos, esperado, observado, evidencia y estado aprobado/parcial/fallido/pendiente.

- Pasajero invitado y autenticado: abrir catálogo, seleccionar línea, micro y ubicación; filtro/todos; favoritos y regreso; comprobar accesos por plan.
- Formularios: teclado, errores, contraseña visible/oculta, envío en curso y retorno.
- Cuenta/favoritos: carga, vacío, error, cierre y segunda identidad sin datos anteriores.
- Conductor: sin asignación, disponible, error y recorrido con datos de prueba autorizados; confirmación de fin y cese de telemetría.
- Red/ubicación: caché, caída/reintento, permiso denegado y señal antigua sin ETA engañoso.
- Accesibilidad: 360/412 dp, 100/150 %, TalkBack, foco al cerrar ficha y orden de lectura.

Guardar capturas sanitizadas en `evidencias/` durante ejecución; no incluir contraseñas, tokens ni coordenadas personales innecesarias. No crear capturas o mediciones ficticias durante la planificación.

## 6. Entrega y continuidad

Actualizar task.md únicamente con verificaciones ejecutadas. Crear informe.md al implementar, con comparativa visual, desarrollo por paquete, pruebas, backend y pendientes. Actualizar contexto.md en los apartados afectados cuando haya resultados, conservando historia y origen de pendientes.

Para presentación visual no se ha identificado necesidad de un nuevo endpoint. Revalidar contratos actuales antes de integración y registrar problemas concretos si aparecen. Servidor externo/HTTPS/correo son dependencias heredadas de campo/distribución, no una razón para bloquear estilos locales.

Antes de pasar a 6.4, revisar accesibilidad, reapertura, regresiones y aceptación pendientes. El trabajo visual no declara completas las mediciones urbanas ni el servicio de segundo plano.
