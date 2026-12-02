# Plan de ejecución · Fase 6.3

## 1. Auditar la evidencia disponible

Leer contexto.md, spec/contitution.md, la revisión del backend y los registros de 6.1 y 6.2. Contrastar las tareas remotas cuando haya acceso y comprobar que los informes identifican correctamente los resultados actuales.

Crear durante la ejecución un inventario con identificador del caso, tarea original, versión, dispositivo, entrada normal, resultado esperado, resultado observado, evidencia y estado. Priorizar defectos que afecten acceso, pérdida de datos, envío de ubicación tras finalizar, recuperación y acciones principales. Evitar alterar los registros originales para aparentar pruebas más completas.

## 2. Reproducir y corregir

Para cada fallo, registrar los pasos mínimos y repetirlo en el entorno aplicable antes de editar. Reutilizar servicios, sesión, almacenes y componentes existentes. Confirmar que el dato o evento consumido corresponde al contrato del backend.

Si falta soporte del servidor, precisar operación, campo, estado o despliegue afectado y cómo se comprobará su entrega. Continuar con el trabajo independiente del móvil. Consultar la documentación correspondiente a la versión de Expo antes de modificar sus APIs.

Añadir pruebas de regresión para los defectos que lo necesiten y repetir el flujo afectado en Android. Toda modificación de permisos, red o configuración de prueba debe registrar el estado inicial y su restauración.

## 3. Revisar la instrumentación de 6.2

Revisar el CSV de batería y scripts/measure-android.ps1. Confirmar que duración, puntos porcentuales, carga y primer plano coincidan con el informe. Verificar el cierre mediante .stop y restauración del tiempo de pantalla con una prueba corta antes de reutilizar el registrador.

El ensayo doméstico permite evaluar el mecanismo de captura. El recorrido físico y el consumo de datos conservan las condiciones especificadas en 6.2. Documentar cualquier medición faltante y evitar extrapolar el intervalo parcial a una hora.

## 4. Validar y entregar T106

Ejecutar npm run typecheck, npm run lint, npm run test:smoke y npm run test:ui al modificar código. Levantar únicamente con npx expo start para las pruebas de desarrollo. Registrar dispositivo y versión por recorrido.

Al cierre, generar informe.md con estos apartados.

- Qué se hizo y cómo se hizo.
- Inventario de defectos y correcciones, con comprobación posterior.
- Resultados automatizados, emulador y dispositivo físico.
- Mediciones disponibles y límites de interpretación.
- Qué falta del backend para completar esta fase.
- Pendientes de aceptación, problemas visuales para 6.3.1 y condiciones para distribución 6.4.

Actualizar contexto.md y los enlaces de seguimiento de fases anteriores con la evidencia verificada. Mantener el estado de cada pendiente hasta contar con su prueba.
