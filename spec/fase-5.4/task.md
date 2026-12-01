# Tareas · Fase 5.4

**Entrega cerrada parcialmente por acuerdo del usuario.** Las tareas abiertas mantienen su referencia y se retoman según la tabla del [informe](informe.md). El aforo actual continúa dependiendo de T034.

## Preparación y dependencias

- [x] Crear la rama desde origin/develop y revisar contexto.md, CU-15 y CU-16.
- [x] Registrar alcance, criterios de aceptación y plan de pruebas.
- [ ] Contrastar T068 y T034 con ramas remotas y Figma. Identificar qué flujo y qué contrato corresponden a cada función.
- [ ] Confirmar regla Premium, punto de espera, umbral, fuente del aforo y vigencia de los datos. Registrar evidencia y dependencias por función.

## Construcción

- [x] Integrar activación, cancelación y confirmación del aviso en el flujo de la línea.
- [ ] Evaluar muestras vigentes y comprobar aviso visual y sonoro sin duplicados.
- [ ] Limpiar el estado al cambiar de ruta, cuenta o permiso y reconciliarlo tras reconexión.
- [ ] Validar la ocupación recibida y mostrarla en la ficha con el estado «Aforo no reportado» cuando corresponda.
- [ ] Cubrir accesibilidad, permisos denegados y pérdida de conexión.

## Validación y cierre

- [ ] Ejecutar pruebas de umbral, vigencia, duplicados, aislamiento, aforo y regresión del mapa.
- [x] Ejecutar npm run typecheck, npm run lint, npm run test:smoke y npm run test:ui.
- [ ] Verificar el flujo en Android con npx expo start. Registrar por separado primer plano y las limitaciones observadas en segundo plano.
- [ ] **Heredada de 5.3:** comparar una cuenta gratuita y una Premium de desarrollo en una misma línea con al menos tres micros activos. Anotar los IDs visibles y repetir tras reconectar. [Informe anterior](../fase-5.3/informe.md)
- [x] Redactar informe.md con versiones, resultados, evidencia y pendientes. Actualizar solo las casillas verificadas.

- [x] Comprobar con pruebas controladas la solicitud de sonido única, el aviso visual y la separación entre aforo desconocido y capacidad nominal. La audición en Android sigue pendiente. [Informe](informe.md)

## Evidencia posterior en 6.1

Consultar la [matriz de 6.1](../fase-6.1/matriz.md) y su [informe de cierre técnico](../fase-6.1/informe.md) para las comprobaciones Android posteriores. Las pruebas humanas y de campo pendientes conservan su referencia en la tabla de cierre de ese informe.
