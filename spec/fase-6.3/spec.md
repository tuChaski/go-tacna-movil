# Fase 6.3 · Correcciones e informe de calidad

## Objetivo y base de trabajo

Consolidar la evidencia disponible de la aplicación móvil, identificar los defectos reproducibles, corregirlos y presentar un informe de calidad con límites de aceptación explícitos. La base es develop 206c66d, con el PR #16 de 6.2 integrado. [Contexto](../../contexto.md) · [T106](https://github.com/tuChaski/go-tacna-frontend/issues/108)

La consulta web de T106 falló durante la preparación. Su vinculación procede de contexto.md y conserva pendiente la verificación de los criterios y estado remoto.

## Alcance

| Área | Resultado esperado |
| --- | --- |
| Evidencia de 6.1 y 6.2 | Inventario que vincule escenario, versión, dispositivo, fuente de datos, resultado y limitación con su registro original. |
| Defectos | Cada corrección tendrá pasos reproducibles, causa, cambio aplicado y comprobación posterior en el flujo normal. |
| Regresión | Verificar acceso, ubicación, seguimiento, favoritos y cercanía cuando el cambio los afecte. Preservar la separación por capas y los clientes compartidos. |
| Informe T106 | Explicar lo realizado y cómo se hizo, los resultados, fallos corregidos, riesgos observados y dependencias abiertas. |
| Transición | Preparar el inventario de problemas visuales para 6.3.1 y las condiciones técnicas pendientes para 6.4. |

## Evidencia heredada y criterios de aceptación

6.2 terminó por indicación del usuario con un ensayo local de 20 min 6 s, 21 muestras y batería de 75 % a 73 %. Conservar esa duración y el CSV. La sesión de campo de una hora y el consumo de datos de la app siguen pendientes.

La aceptación del tono de tres pulsos continúa abierta. El usuario confirmó que escuchó el tono breve anterior. La evaluación auditiva de TalkBack, el foco al cerrar la ficha, usabilidad con participantes y rumbo visible en campo mantienen sus referencias originales.

Una prueba automatizada, una simulación y una observación física se identificarán por su fuente. Cada caso tendrá estado comprobado, fallido, parcial o pendiente, con evidencia suficiente para revisarlo. Los objetivos de rendimiento se contrastarán con requisitos vigentes antes de calificarlos.

El aforo actual permanece pospuesto. El pulido integral de estética corresponde a 6.3.1. Las correcciones visuales que impidan usar un flujo pueden resolverse aquí con su regresión.
