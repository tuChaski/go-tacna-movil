# Fase 4.2 · Recorrido del conductor

**Estado:** especificación inicial. La fase parte de la sesión por rol entregada en 4.1. [Plan móvil](../../contexto.md)

| Tarea | Resultado esperado |
| --- | --- |
| T064 · Asignación | Al entrar a la consola, el conductor ve el micro y la ruta que devuelve el backend. Si carece de asignación, ve el motivo y el inicio queda deshabilitado. |
| T064 · Inicio y fin | El conductor puede iniciar su recorrido y confirmar su finalización. La interfaz distingue una operación pendiente, una confirmada y un error que requiere reintento. |
| T065, T045 y T100 · Ubicación | Con permiso y un recorrido activo, la app envía posiciones mientras está visible. Al finalizar, detiene la captura y los envíos. La consola informa de permiso denegado, GPS apagado o pérdida de conexión. |

La prueba de desarrollo usará Expo Go. La continuidad con pantalla bloqueada queda pendiente de un cliente Android compatible. [Criterios de la Fase 4](../../contexto.md)
