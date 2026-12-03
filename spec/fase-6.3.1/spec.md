# Especificación · Fase 6.3.1 — Pulido visual y experiencia de uso

## 1. Objetivo y estado

Convertir los flujos funcionales actuales en una experiencia móvil ordenada, legible y coherente: entender qué muestra cada pantalla, identificar la acción principal y consultar el transporte con pocos pasos. Modernizar la presentación conservando la identidad de Go Tacna y los comportamientos comprobados.

Estado: implementación inicial y validación parcial; ver [informe](informe.md) y task.md. Rama: `feature/movil-fase-6-3-1-pulido-visual`. Base: develop `efbcd4d`, PR #17 de 6.3. Fuentes locales: [contexto](../../contexto.md), [constitución](../contitution.md), [inventario de calidad](../fase-6.3/inventario.md) y código actual. Esta especificación desarrolla el alcance ya acordado en contexto.md.

## 2. Referencias y trazabilidad

- [Figma Go Tacna](https://www.figma.com/design/Lw9Pbwc65lMKyjsW5IWZaD/go-tacna?node-id=73-1148): referencia principal de identidad y flujos. La consulta del 01/12/2026 no pudo abrir el archivo; quedan pendientes inspección visual, inventario de páginas/nodos y contraste por pantalla. No se declara conformidad con Figma.
- [Transit](https://transitapp.com/): su sitio oficial presenta consulta de transporte cercano y datos en tiempo real. Se propone estudiar la prioridad de la información útil para el pasajero; no se incorporan sus funciones ni datos.
- [Citymapper](https://citymapper.com/): referencia adicional para estudiar organización de la pantalla principal de una app de transporte. Su portada oficial se consultó; queda pendiente comparar capturas pertinentes antes de adoptar detalles visuales.
- [Tablero](https://github.com/orgs/tuChaski/projects/1/views/13): conservar T049 (guía visual), T050–T052 (prototipos), T092 (componentes), T093 (tres toques), T074/T103 (usabilidad/navegación), T063/T064 (interfaces) y T106 (calidad). Vinculación heredada del contexto y registros; confirmar títulos, criterios y estado remoto. La consulta pública de T051/#44 falló. No se crearán tareas duplicadas ni se marcarán issues terminadas sin evidencia.

Son referencias de principios de organización, no una instrucción para copiar marcas, ilustraciones, pantallas o funciones. La dirección propuesta es una interfaz clara, con superficies suaves, jerarquía fuerte y poca decoración.

## 3. Dirección visual

| Elemento | Decisión inicial y comprobación |
| --- | --- |
| Identidad | Conservar logo, azul principal, navy y menta existentes; revisar usos y contraste antes de ajustar tonos. Los colores de línea identifican ruta en selector, trazado y ficha. |
| Texto | Reutilizar Inter y AppText. Títulos breves, cuerpo legible y etiquetas consistentes; evitar grandes titulares repetidos en pantallas operativas. |
| Espaciado | Aplicar escala existente de 4 puntos desde src/theme. Agrupar contenido relacionado y separar secciones por propósito; evitar espacios arbitrarios y tarjetas anidadas sin necesidad. |
| Superficies | Fondo neutro y tarjetas con bordes/sombra discretos. Reservar énfasis para selección, aviso importante y acción principal. |
| Acciones | Una acción principal dominante por estado; acciones secundarias con menor peso. Cerrar sesión pertenece al área de cuenta y no debe desplazar el contenido principal. |
| Iconos | Reutilizar el sistema existente. Bus para unidades, ubicación para el pasajero/referencia y símbolos acompañados de texto cuando el significado sea ambiguo. |
| Movimiento | Transiciones cortas y útiles; conservar animación y rumbo de las unidades. Evitar efectos decorativos que compitan con el mapa o generen trabajo por cada posición. |

No se agrega modo oscuro en esta entrega. No se impone una nueva librería de diseño ni una migración de navegación. El cambio de estilo del mapa es opcional y debe preservar contraste, atribución del proveedor y legibilidad de calles/trazados.

## 4. Organización por flujo

| ID / flujo | Cambio previsto | Criterio observable |
| --- | --- | --- |
| V01 · Bienvenida | Encabezado compacto, ilustración proporcionada, mensaje corto y prioridad a Explorar rutas; acceso y registro secundarios. Mantener revisiones internas fuera del flujo normal. | Se comprende la finalidad y se encuentra Explorar rutas sin desplazamiento excesivo a escala normal; con texto ampliado todo sigue accesible mediante scroll. |
| V02 · Login y registro | Misma estructura de título, campos, ayuda, error y botón. Ajustar teclado, espaciado y estados de envío. | El teclado no impide completar/enviar; campos y errores se leen; mostrar contraseña conserva valor; no se duplica el envío. Registro público sigue siendo de pasajero. |
| V03 · Pasajero invitado y autenticado | Priorizar búsqueda, selector y mapa. Sustituir la pila de cuenta/cierre encima del mapa por acceso compacto a cuenta, conservando las rutas existentes. | Ambos modos llegan al catálogo y mapa; cuenta accesible sin ocupar una sección de botones antes del mapa; no se exige login para explorar. |
| V04 · Líneas y unidades | Selector con selección visible, nombres legibles, búsqueda y desplazamiento inequívocos. Ordenar contador, lista y filtro por micro. | Seleccionar línea filtra correctamente; elegir un micro y volver a todos funciona; misma unidad no aparece duplicada. Color nunca es la única identificación. |
| V05 · Mapa y ficha | Dar al mapa espacio útil; controles consistentes sin tapar atribución. Ficha con identidad de unidad/línea, señal y llegada antes de acciones complementarias. | Línea → micro → Ver ubicación en máximo tres toques desde catálogo cargado y línea visible. Cerrar ficha devuelve foco al origen accesible; al ampliar texto la ficha se desplaza sin ocultar su cierre. |
| V06 · Distancia y cercanía | Agrupar referencia de ubicación, distancia, ETA y aviso. Separar capacidad nominal de información de llegada. | Sin permiso o sin señal reciente no se promete una llegada válida. Activar/cancelar aviso conserva reglas por plan; aviso perceptible visualmente y con texto. |
| V07 · Cuenta y favoritos | Cuenta con identidad/rol, acceso a favoritos y cierre claramente separados. Favoritos en filas/tarjetas uniformes con acción identificable. | No se añaden campos que auth/me no entrega; favoritos vacíos, error y eliminación comprensibles; no se muestra información de otra sesión. No se prometen edición de perfil ni acceso directo nuevo a una ruta favorita. |
| V08 · Conductor | Resumen de empresa/unidad/línea, estado del recorrido y GPS/red/envío agrupados; inicio o fin como acción principal. Cuenta en un lugar secundario compatible con las restricciones del recorrido. | Disponible, iniciando, en recorrido y finalizando se distinguen por texto; fin exige confirmación; no se altera captura/envío ni protección al abandonar un recorrido. |
| V09 · Estados comunes | Unificar carga, vacío, error, permiso denegado, desconexión y catálogo guardado. | Cada estado explica lo ocurrido y ofrece una acción pertinente; cero unidades no se confunde con espera indefinida; caché no se presenta como telemetría en vivo. |

La disposición final del mapa/ficha se decidirá tras comparar capturas: comenzar con los componentes existentes y evitar gestos, paneles complejos o barras nuevas sin una necesidad demostrada. La navegación inferior es una opción a evaluar, no un requisito ni una autorización para reestructurar la aplicación.

## 5. Accesibilidad y tamaños

- Objetivos táctiles mínimos de 48×48 dp, conforme a los tokens existentes; no reducirlos para compactar la vista.
- Objetivo de contraste 4,5:1 en texto normal y 3:1 en texto grande y elementos gráficos esenciales; registrar colores y cálculo comprobado antes de marcarlo cumplido.
- Evaluar anchos de 360 y 412 dp como mínimo, escala de texto 100 % y 150 %, teclado abierto y navegación Android. Registrar configuración real del dispositivo; dimensiones y dp no son intercambiables.
- Sin texto ni acciones principales cortados. Nombres largos pueden ocupar más líneas; no desactivar ampliación para evitar problemas de layout.
- Etiquetas y estados de selección accesibles, orden de foco coherente, lectura de errores y restauración de foco tras diálogos/fichas. Verificar con TalkBack; una prueba de componentes no sustituye la escucha humana.

## 6. Límites y dependencias

Conservar Expo Router, separación de dominios/capas, servicios HTTP y Socket.IO compartidos, sesión segura, contratos, permisos, caché, favoritos, filtros y reglas por plan. No alterar frecuencia GPS ni cálculo de ETA para resolver un cambio visual. Código e identificadores en inglés; comentarios, documentación y textos visibles en español.

Fuera de alcance: nuevos endpoints, pagos, paraderos, ida/vuelta, ocupación actual, recuperación de contraseña no integrada, edición de perfil, GPS en segundo plano, builds y distribución. La capacidad nominal disponible puede presentarse sin insinuar aforo actual.

El trabajo visual puede avanzar con fixtures identificados en tests/revisión interna. La aceptación contra servidor usará datos reales de desarrollo y registrará si la telemetría es controlada. No se mostrarán datos inventados como respuesta real.

Los pendientes de 6.1–6.3 conservan origen: tono ampliado, TalkBack, participantes, rumbo/campo, una hora y consumo de datos. Aquí se retoman accesibilidad/usabilidad afectadas y se investiga la reapertura de Expo Go si se reproduce; el ensayo urbano completo y despliegue siguen en sus registros originales.

## 7. Cierre

Se aceptará la entrega cuando V01–V09 estén implementados dentro del alcance, existan capturas antes/después y matriz por estado/dispositivo, pasen regresiones pertinentes, typecheck y lint, y se ejecuten los flujos en Android mediante `npx expo start`. Las pruebas disponibles smoke/UI se repetirán cuando se cambie código. No generar APK ni builds nativos.

El informe final describirá «Qué se hizo y cómo se hizo», resultados y límites, decisiones visuales frente a referencias, pendientes y «Qué falta del backend para completar esta fase». La falta de observación humana o de acceso a una referencia se documenta sin marcar aceptación falsa. No hacer commit, push, merge ni PR sin instrucción del usuario.
Actualización de alcance del 3 de diciembre: la evaluación con participantes se descarta por decisión del usuario. Las verificaciones técnicas y visuales mantienen sus criterios.
