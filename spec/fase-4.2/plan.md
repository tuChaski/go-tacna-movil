# Plan de trabajo · Fase 4.2

1. Contrastar en Core y en la documentación los contratos de asignación, inicio, posición y fin. Identificar payloads, respuestas, errores y cómo se recupera un recorrido al reabrir la app.
2. Reutilizar la sesión de 4.1 y el cliente HTTP central. Implementar las operaciones de conductor en `src/features/driver/services/`.
3. Gestionar captura y liberación de GPS en `src/services/location/`. Coordinar el ciclo del recorrido desde `src/features/driver/hooks/` y presentarlo en la consola existente de `src/features/driver/screens/` con sus controles en `components/`.
4. Ejecutar las pruebas automatizadas y levantar la app con `npx expo start`. Usar el emulador como conductor con una asignación de prueba y observar desde el teléfono la misma línea. Registrar qué logra verificar cada dispositivo para la integración de 4.3.
