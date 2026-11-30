# Tareas y evidencia · Fase 5.1

## Preparación

- [x] Crear la rama desde develop con la Fase 4.4 integrada.
- [x] Renombrar la rama a feature/movil-fase-5-1-cuenta-recuperacion.
- [x] Actualizar contexto.md con entregas y pendientes de Fase 4 y orden de Fase 5.
- [x] Consultar en GitHub T062, T101, T063, T068 y su dependencia T034. Documentar el alcance real de cada una.
- [x] Revisar las rutas locales de autenticación y OpenAPI. Registrar la ausencia de recuperación en las fuentes consultadas.
- [ ] Asignar una tarea de GitHub a cuenta y recuperación con el equipo. La búsqueda inicial «recuperar contraseña» no devolvió coincidencias.

## Contratos e implementación

- [x] Verificar las versiones vigentes de Core, gateway y documentación y los campos exactos del perfil.
- [x] Definir la entrada de cuenta y su diseño y completar los estados de invitado, carga, error y sesión vencida.
- [x] Implementar la vista reutilizando sesión, cliente HTTP y almacenamiento seguro.
- [x] Comprobar en prueba de interfaz que al salir y entrar con otra cuenta se descarta una respuesta privada tardía de la primera.
- [ ] Obtener contrato de solicitud y confirmación de recuperación, correo, token y retorno a la app. Dependencia abierta del backend.
- [ ] Implementar y comprobar la recuperación contra ese contrato.

## Validación y entrega

- [x] Ejecutar TypeScript, lint y las pruebas de regresión pertinentes.
- [ ] Probar cuenta y sesión con npx expo start en Android.
- [ ] Probar el correo y el restablecimiento completo con el backend de desarrollo cuando esté disponible.
- [x] Redactar informe.md y registrar los pendientes con su dependencia y evidencia.
