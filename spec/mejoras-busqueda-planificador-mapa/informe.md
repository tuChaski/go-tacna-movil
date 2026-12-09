# Informe de correcciones de búsqueda y planificación

Trabajo iniciado el 9 de diciembre de 2026 en feature/movil-mejoras-busqueda-planificador-mapa desde develop 9b65379. El pedido detallado se recibió mediante el archivo adjunto de texto. Las cuatro capturas mencionadas en ese documento no estaban incluidas en este mensaje.

## Revisión de repositorios

Se comprobó por ls-remote que los cinco develop locales coinciden con los remotos. Móvil 9b65379, backend 700b604, docs 9ebb333, frontend 3e3d632 e infraestructura 7439ffc. Se consultaron contratos, integración de servicios y clasificación del planificador. Los cambios de esta ronda corresponden al móvil.

## Desarrollo realizado

Se retiró el efecto que ajustaba la cámara a la extensión completa de todas las rutas seleccionadas. Se conservan los controles explícitos y las geometrías, colores y separación de segmentos coincidentes. Se retiró el halo de 8 unidades y quedó la línea de 4.

El planificador tiene resumen contraído tras obtener alternativas, expansión para modificar puntos y selección sobre mapa contextual al campo activo. Conserva el resultado previo mientras se editan los puntos y vuelve a habilitar la búsqueda cuando hay modificaciones. Se eliminó la ficha extensa de pasos y la acción permanente que la abría. Las tarjetas usan el código corto, caminata y distancia en micro. Se retiró el contador permanente de micros.

El motor backend filtra candidatos por orden de abordaje y descenso y los ordena por caminata más 0,2 veces el recorrido en transporte, con desempate por ID. El cliente presenta las primeras dos opciones de esa clasificación existente. Cambiar de alternativa reutiliza el resultado. Las caminatas siguen siendo aproximaciones rectas y omiten segmentos inferiores a tres metros. Los puntos sugieren abordaje y descenso y la cámara se acerca al inicio, conservando la posibilidad de exploración manual.

## Búsqueda y proveedor externo

Se conserva Photon y el límite geográfico de Tacna. La búsqueda ya incorporaba debounce y aborto. Se añadió una promesa de plazo independiente de ocho segundos, que cubre petición y lectura del cuerpo, para resolver el estado incluso cuando el transporte ignore abort. Una regresión con fetch que nunca termina comprobó el vencimiento. Se retira el texto técnico del proveedor y se conserva atribución OpenStreetMap en los resultados.

Las consultas reales desde este equipo agotaron el plazo con y sin lang=es y con Plaza Vea, sesgo de Tacna y límites geográficos. Esto acredita falta de respuesta en este entorno. La causa raíz en el móvil y la cobertura efectiva del proveedor siguen pendientes. No se obtuvo evidencia que justifique reemplazarlo.

## Validación

Pasaron TypeScript y lint. Las 22 suites de interfaz aprobaron 87 casos, incluidos la selección contextual del punto y el timeout de búsqueda. Pasaron 33 pruebas de humo. Metro se inició con npx expo start en 8130 y el paquete Android respondió HTTP 200 al consultarlo desde el equipo. El Pixel conectado presentó un error de descarga de actualización en Expo Go y después quedó cargando. No se obtuvo evidencia visual válida de las pantallas modificadas.

## Pendientes de aceptación

- Diagnosticar Photon desde Android y confirmar sugerencias reales para Plaza Vea, mercados y avenidas. Verificar parámetros y conectividad por red. La prueba de mocks solo cubre el cliente.
- Completar la representación con iconos compactos y etiquetas visibles de caminata, abordaje y descenso, y validar la legibilidad.
- Revisar direcciones extensas, teclado y paneles en tamaños de texto ampliados, mapas claros y oscuros.
- Medir altura real del panel de dos alternativas. Objetivo aproximado de un cuarto de pantalla sujeto a accesibilidad.
- Completar regresiones de panel contraído, ocultar/recuperar y clasificación de más de dos opciones mediante escenarios dirigidos.
- Verificar geocodificación inversa y conservación de coordenadas sin permiso o dirección.
- Recorrer en Android los escenarios del pedido, con capturas antes/después y selección múltiple.
- Evaluar cobertura, costos y condiciones antes de cualquier cambio de proveedor.

## Comandos

Desde la raíz móvil se pueden revisar los archivos mediante git status --short y git diff. Para validar, usar npm run typecheck, npm run lint, npm run test:ui y npm run test:smoke. Para desarrollo, usar npx expo start --clear. Esta ronda no añadió dependencias ni cambios de Docker.

## Recuperación de Expo Go — 9 de diciembre de 2026

- Se comprobó HTTP 500 `UnexpectedServerError` al solicitar el manifiesto a Metro en modo conectado. El modo local con `EXPO_OFFLINE=1` devolvió HTTP 200.
- El entorno restringido también impedía crear `C:\Users\alexh\.expo\codesigning` (`EPERM`). Se inició Expo con permisos para acceder a su caché de usuario.
- Arranque utilizado: `$env:EXPO_OFFLINE='1'; npx.cmd expo start --localhost --port 8130`, con ADB reverse de TCP 8130 para el emulador. Esta variable afecta al CLI de Expo; no sustituye ni desconecta la API de la aplicación.
- Verificado en Expo Go del emulador: pantalla de bienvenida Go Tacna, «Tu ciudad, más cerca.», «Explorar rutas», «Iniciar sesión» y registro. Bundle Android entregado correctamente. No se generó un APK ni se modificaron dependencias.
- Este resultado resuelve el bloqueo de apertura; no constituye aceptación de búsqueda, rutas ni del resto de mejoras. Persisten advertencias de resolución de recursos del manifiesto y firma de desarrollo en modo offline.

## Seguimiento por tareas — actualizado el 9 de diciembre de 2026

Leyenda: [x] hecho y validado con pruebas automáticas · [~] hecho en código, falta verlo en un Android real · [ ] pendiente.

### Segunda sesión (continuación)

- [x] Se detectó que `TripPlannerMap.tsx` quedó dañado por una edición interrumpida: se habían perdido los operadores `??` y había texto con codificación rota. `tsc` fallaba con 5 errores. Se reescribió el componente completo.
- [x] Se corrigió el texto «desde dónde / a dónde» en `trip-planner.tsx`, que mostraba signos de interrogación.
- [x] Nueva prueba `tests/trip-planner-map.ui.test.tsx` (3 casos): caminata inicial y final discontinuas, sin etapa peatonal ficticia cuando origen y abordaje coinciden, y mapa sin alternativa.
- [x] Diagnóstico de Photon: desde este equipo responde HTTP 200 en ~1 s con los parámetros exactos de la app (bbox de Tacna, lat/lon, limit 8, lang=default). Resultados correctos para Plaza Vea, Mercado Grau, Avenida Bolognesi y Hospital Hipólito Unanue. Los tiempos agotados de la sesión anterior no se reprodujeron: se atribuyen a conectividad puntual del entorno y no a un error de parámetros. Falta confirmarlo desde el Android.
- [x] Validación: `tsc` sin errores, lint sin avisos, 23 suites de interfaz con 90 casos aprobados y 33 pruebas de humo aprobadas.

### Estado por requisito del pedido

- [x] 1. Búsqueda y autocompletado: debounce de 650 ms, aborto de peticiones obsoletas, plazo de 8 s, distinción entre «sin coincidencias» y «fallo del proveedor», sesgo y límites de Tacna, nombre más referencia y distancia.
- [x] 1. Sugerencias reales confirmadas en el emulador Android (Plaza Vea con «Cusco · Jesús María · Tacna»). Causa raíz resuelta: ver tercera sesión. Photon sigue siendo el proveedor.
- [x] 2. Se retiró el texto técnico del proveedor. Se conserva «© OpenStreetMap contributors» junto a los resultados.
- [x] 3. Tarjeta compacta con Desde, Hasta, intercambio, ubicación actual y «Elegir en el mapa» contextual al campo activo.
- [x] 3. Geocodificación inversa verificada en el emulador: un punto marcado en el mapa se convirtió en «Ecuador 522, Tacna 23003, Peru».
- [x] 3. Sin permiso de ubicación verificado en el emulador: el punto marcado se conserva con la referencia «Punto en el mapa · lat, lng». El campo ya no recorta el inicio del texto (se muestra el comienzo con corte controlado).
- [x] 4. Planificador contraído tras obtener alternativas, con resumen y expansión para modificar, sin perder el resultado previo.
- [x] 5. Máximo de dos alternativas, tomadas de la clasificación del motor y no arbitrarias.
- [x] 5. Pruebas dirigidas con más de dos alternativas y con una sola (`tests/trip-planner-results.ui.test.tsx`).
- [x] 6. Panel inferior compacto con «Ruta N», caminata y km en micro. Se retiró «0 micros transmitiendo» y la descripción larga. Se conserva «Ocultar» y el control para recuperarlo.
- [x] 6. Altura medida en el emulador (1080×2424): el panel de dos alternativas ocupa ≈20 % de la pantalla y ≈26 % del área entre las barras.
- [x] 6. Texto del sistema al 150 %: las dos alternativas se ven completas; el listado crece con el tamaño de texto (máximo 30 % de la pantalla). Con texto normal el panel ocupa ≈20 %.
- [x] 7. Se eliminó «Ver pasos del viaje» y su ficha.
- [x] 8. Mapa con caminata discontinua, tramo en micro con el color de la ruta, marcadores «Sube aquí · Ruta N» y «Baja aquí», etiqueta «Camina N m» e iconos. No se dibuja etapa peatonal menor a 3 m.
- [x] 8. Legibilidad de caminata, abordaje y descenso verificada en el emulador con mapa claro.
- [x] 8. Mapa oscuro: no aplica, la app no implementa tema oscuro (solo `userInterfaceStyle: automatic` sin lógica de esquema ni estilo de mapa). Queda como mejora futura.
- [x] 9. Las caminatas se marcan como aproximadas y los puntos como sugeridos, no como paraderos. No se incorporó un servicio peatonal nuevo.
- [ ] 9. Evaluar un servicio de rutas peatonales reales (cobertura, costos y condiciones).
- [x] 10. Cámara: enfoca la primera acción (caminata inicial o abordaje) con zoom urbano. Ya no encuadra todo el viaje y se detiene si el usuario mueve el mapa; se reactiva al cambiar de alternativa.
- [x] 11. Se retiró el ajuste automático de cámara al seleccionar rutas en Ver rutas. Verificado en el emulador: al marcar una línea el mapa no se mueve.
- [x] 12. Trazado de 4 unidades sin halo blanco. Se conserva la separación de segmentos coincidentes.
- [x] 12. Trazado delgado y sin borde blanco verificado en el emulador con mapa claro.
- [x] 12. Mapa oscuro: no aplica, ver punto 8.
- [x] 13. Nombres cortos, filtro por línea, selección que sube al inicio y listado contraíble verificados en el emulador.
- [x] 14. Se oculta «Buscar rutas» cuando hay resultado válido y se vuelve a habilitar al modificar los puntos.
- [x] 15. El cambio entre alternativas reutiliza el resultado, sin nueva petición.
- [x] 16. Sin cambios en backend en esta ronda. No se tocó el historial de viajes, el registro de abordaje ni WhatsApp.
- [x] 17. Recorrido de aceptación completo en el emulador (Pixel_10a, 1080×2424) con 27 capturas en `evidencias/`. Escenarios sin dato real en el backend (más de dos alternativas, resultado único, ocultar y recuperar, modificar y volver a buscar, no repetir la consulta) cubiertos con pruebas automáticas dirigidas.
- [ ] 17. Pendiente solo lo que exige hardware o datos que no hay: celular físico y otras resoluciones, y un viaje real sin caminatas (cubierto por prueba del mapa).
- [x] 18. Entrega final redactada en la sección «Cierre» de este informe. No se hizo commit, push ni despliegue.

### Próximos pasos sugeridos

1. Abrir la app en el Android con `npx expo start --clear` y recorrer los escenarios del punto 17.
2. Medir el panel de alternativas y revisar textos ampliados y mapa oscuro.
3. Añadir pruebas dirigidas del panel contraído y de la clasificación con más de dos opciones.
4. Decidir si se evalúa un servicio de caminata real.

## Tercera sesión — verificación en el emulador Android — 9 de diciembre de 2026

### Causa raíz de la búsqueda de lugares

Photon (`photon.komoot.io`) responde **403** al User-Agent `okhttp/*`, que React Native envía por defecto en Android. Con curl o con un User-Agent propio responde 200. Por eso la búsqueda funcionaba desde la PC y fallaba en el dispositivo. Reproducido con `curl -A "okhttp/4.12.0"` (403) frente a `-A "GoTacna/1.0 …"` (200).

Solución: `placeSearch.ts` identifica la app con `User-Agent: GoTacna/1.0 (aplicacion movil de transporte, Tacna)`, como piden las condiciones de uso del servicio público. No lleva datos personales. Prueba de regresión en `place-search-service.ui.test.tsx`. Comprobado en el emulador: «plaza vea» devuelve sugerencias con nombre, referencia y atribución OpenStreetMap. Servicios externos: Photon (OpenStreetMap) y, para direcciones, el geocodificador del sistema.

### Correcciones hechas durante la verificación

- [x] `codigo_ruta = "?"` del backend para rutas sin código en el nombre («DEMO La Cultura - Centro»): las tarjetas y el marcador muestran el nombre en vez de «Ruta ?». Auxiliar `routeLabel` en `tripPlanner.ts`.
- [x] `routeCode` solo reconocía nombres con prefijo «Ruta/Línea»; el backend local entrega nombres como `"13"` o `"10-b"`. El chip de Ver rutas decía «Ruta ?» y el trazado salía gris. Ahora el prefijo es opcional. Auxiliar `routeTitle`.
- [x] Etiquetas «Camina N m» que tapaban «Origen» y «Baja aquí»: se colocan bajo la línea, solo si la caminata mide 80 m o más; con una alternativa activa origen y destino van solo con icono (el detalle sale al tocarlos).
- [x] El marcador conservaba la imagen de una etiqueta anterior (franja blanca descentrada). Se remonta cuando cambia el texto y luego se congela.
- [x] Al tocar «Modificar» sin cambiar nada no había forma de volver a las opciones: se añadió «Volver a las opciones».
- [x] Aviso de caminatas reducido a una línea.
- [x] Registro `console.warn` solo en desarrollo cuando falla la búsqueda de lugares.

### Notas del entorno

- El backend local estaba apagado: Docker Desktop no corría. Se encendió y se levantó `go-tacna-infraestructura` con `docker compose up -d`.
- `nginx` no arrancaba porque el `.env` de infraestructura fija `GATEWAY_BIND_HOST=192.168.1.4`, una IP que esta máquina ya no tiene. Se levantó con `GATEWAY_BIND_HOST=127.0.0.1 docker compose up -d nginx`, sin modificar el `.env`.
- Emulador `Pixel_10a` con `adb reverse tcp:8130 tcp:8130` (Metro) y `adb reverse tcp:8001 tcp:8001` (API).
- Las dos alternativas idénticas (254 m, 3 min) del viaje de prueba son rutas demo con el mismo trazado, no un fallo de clasificación.

### Evidencias

Carpeta `spec/mejoras-busqueda-planificador-mapa/evidencias/`: 01 inicio y fallo de catálogo sin backend, 03 Cómo llegar, 04 sugerencias de Plaza Vea, 05 a 06 destino y origen en el mapa con geocodificación inversa, 07 y 08 resultados antes y después de las correcciones, 09 segunda alternativa, 10 opciones ocultas, 11 etiquetas corregidas, 12 a 15 Ver rutas (selección sin alejar el mapa y trazado sin borde), 16 recorrido final.

### Validación

`tsc` sin errores, lint sin avisos, 23 suites de interfaz con 95 casos y 33 pruebas de humo aprobadas.

### Pendientes

- Mapa oscuro, textos ampliados y otros tamaños de pantalla.
- Caso sin permiso de ubicación y direcciones muy extensas.
- Selección múltiple de rutas, viaje sin caminatas, resultado único y más de dos alternativas con datos reales.
- Pasada en un celular físico (red móvil y rendimiento).
- Evaluar un servicio de caminata real y los costos de cualquier cambio de proveedor.
- El backend devuelve `?` como código para rutas sin número; conviene normalizar esos datos o el campo.

## Cierre — 9 de diciembre de 2026

### Trabajo de esta última etapa

- [x] Pruebas dirigidas del planificador (`tests/trip-planner-results.ui.test.tsx`, 6 casos): máximo de dos alternativas en el orden del motor, resultado único sin relleno, planificador contraído y sin botón «Buscar rutas», ocultar y recuperar, modificar y volver a buscar, cambio de alternativa sin nueva consulta.
- [x] Texto del sistema al 150 %: el listado de alternativas se adapta con `useWindowDimensions().fontScale` y el aviso de caminatas pasa de una barra aparte al encabezado del panel.
- [x] Sin permiso de ubicación: referencia corta «Punto en el mapa · lat, lng», selección fijada al inicio del texto para no recortar el comienzo, y sin autocorrector sobre nombres de lugares.
- [x] Selección múltiple de líneas verificada en el emulador (tres líneas marcadas, el mapa no se mueve).
- Mapa oscuro: no aplica; la app no tiene tema oscuro.

### Resumen de la entrega

- **Causa del fallo de búsqueda:** Photon rechaza con 403 el User-Agent `okhttp/*` de React Native en Android. Se envía un User-Agent propio (`GoTacna/1.0`).
- **Autocompletado:** debounce de 650 ms, aborto de peticiones obsoletas, plazo de 8 s, estados distintos para «sin coincidencias» y «fallo», límites geográficos de Tacna, nombre más referencia más distancia.
- **Servicios externos:** Photon (OpenStreetMap) para lugares y el geocodificador del sistema para direcciones. Sin cambio de proveedor.
- **Clasificación:** el motor del backend ordena por caminata más 0,2 veces el recorrido en micro, con desempate por ID; el cliente muestra las dos primeras. No hay relleno si solo existe una.
- **Representación peatonal:** caminata discontinua aproximada, tramo en micro con el color de la ruta, marcadores «Sube aquí» y «Baja aquí», etiqueta «Camina N m» (desde 80 m), sin etapa ficticia por debajo de 3 m. Los puntos se marcan como sugeridos, no como paraderos.
- **Cámara y trazados:** sin ajuste automático a la extensión de la ruta; trazado de 4 unidades sin halo; se conserva la separación de segmentos coincidentes.
- **Backend:** sin cambios. Se detectó que devuelve `?` como código para rutas sin número en el nombre; el móvil lo maneja mostrando el nombre.
- **Dependencias:** ninguna nueva. **Docker:** sin cambios de imagen ni de compose.

### Archivos modificados (solo móvil)

`src/app/trip-planner.tsx`, `src/features/passenger/components/TripPlannerMap.tsx`, `src/features/passenger/components/PassengerMapView.tsx`, `src/features/passenger/screens/PassengerLiveScreen.tsx`, `src/features/passenger/services/placeSearch.ts`, `src/features/passenger/services/tripPlanner.ts`, `src/features/passenger/routeIdentity.ts`; pruebas `tests/trip-planner-map.ui.test.tsx` y `tests/trip-planner-results.ui.test.tsx` (nuevas) y ajustes en `tests/map-identity.ui.test.tsx`, `tests/passenger-navigation.ui.test.tsx`, `tests/place-search*.ui.test.tsx`.

### Validación final

`tsc` sin errores, lint sin avisos, 24 suites de interfaz con 101 casos y 33 pruebas de humo aprobadas.

### Limitaciones pendientes

- Prueba en un celular físico (red móvil, rendimiento, otras resoluciones).
- Servicio de caminata real: hoy las caminatas son rectas aproximadas y se indican como tales. Falta evaluar cobertura, costos y condiciones.
- Tema oscuro de la app y del mapa (fuera del alcance).
- Normalizar en el backend el código de ruta `?` y los datos demo duplicados.

### Comandos

```
# revisar los cambios
git status --short
git diff

# validar
npm run typecheck
npm run lint
npm run test:ui
npm run test:smoke

# commits sugeridos (no se ejecutaron)
git add src/features/passenger/services/placeSearch.ts tests/place-search-service.ui.test.tsx tests/place-search.ui.test.tsx
git commit -m "fix(movil): identifica la app ante Photon para evitar el 403 en Android"
git add src/app/trip-planner.tsx src/features/passenger tests spec/mejoras-busqueda-planificador-mapa
git commit -m "feat(movil): compacta el planificador y dibuja caminatas, abordaje y descenso en el mapa"

# reiniciar Expo con el backend local
cd ../go-tacna-infraestructura && GATEWAY_BIND_HOST=127.0.0.1 docker compose up -d
cd ../go-tacna-movil && npx expo start --clear
# emulador: adb reverse tcp:8130 tcp:8130 && adb reverse tcp:8001 tcp:8001
```
