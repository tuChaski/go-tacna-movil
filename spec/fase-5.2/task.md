# Tareas y evidencia · Fase 5.2

## Preparación

- [x] Revisar contexto.md y crear la rama feature/movil-fase-5-2-favoritos desde origin/develop actualizado, con la entrega 5.1 integrada.
- [x] Buscar tareas de favoritos en GitHub y vincular T016 y T051 como antecedentes en [spec.md](spec.md).
- [x] Revisar controlador y recurso de Core, ruta genérica del gateway y copia local de OpenAPI. Registrar los hallazgos en [plan.md](plan.md).
- [ ] Acordar con el equipo la tarea de integración móvil y confirmar la regla de acceso por plan.
- [x] Contrastar las operaciones con el contrato publicado y ejecutar por gateway el ciclo real de guardar, listar y eliminar con cuentas de prueba.

## Implementación

- [x] Incorporar tipos y operaciones autenticadas para listar páginas, guardar ruta o micro y eliminar por ID de favorito.
- [x] Añadir la acción de guardar y quitar en la línea y en la ficha de micro.
- [x] Añadir «Mis favoritos» en la cuenta y mostrar carga, lista, vacío, acceso restringido, error y reintento.
- [x] Controlar pulsaciones repetidas, sesión vencida y respuestas tardías al salir o cambiar de usuario.

## Pruebas y cierre

- [x] Verificar con dos cuentas que cada una recupera únicamente sus elementos.
- [x] Verificar persistencia tras volver a entrar, paginación, guardado repetido y eliminación independiente de ruta y micro.
- [x] Probar una interrupción de red durante alta o baja y reconciliar la lista al volver la conexión.
- [x] Ejecutar npm run typecheck, npm run lint, npm run test:smoke y npm run test:ui.
- [ ] Probar el recorrido principal en Android mediante npx expo start.
- [x] Redactar informe.md y actualizar las casillas con evidencia de cada resultado.

Los resultados y las condiciones pendientes se detallan en el [informe de la fase](informe.md).

## Evidencia posterior en 6.1

Consultar la [matriz de 6.1](../fase-6.1/matriz.md) y su [informe de cierre técnico](../fase-6.1/informe.md) para las comprobaciones Android posteriores. Las pruebas humanas y de campo pendientes conservan su referencia en la tabla de cierre de ese informe.
