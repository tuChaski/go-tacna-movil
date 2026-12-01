# Fase 6.1 · Aceptación funcional y usabilidad

## Objetivo y base

Completar la evidencia Android pendiente de las entregas anteriores, corregir los fallos reproducibles y dejar una matriz de aceptación que permita preparar las pruebas de campo de 6.2. Se parte de develop móvil c0168c0, con el PR #14 de 5.4 integrado. [Contexto](../../contexto.md) · [Constitución](../contitution.md)

## Matriz de aceptación prevista

| Origen y tareas | Escenarios y resultado esperado |
| --- | --- |
| 4.3, T063/T066 | Observar rumbo, señal, distancia y ETA con referencia válida. Al perder red o terminar el recorrido, invalidar datos y retirar ficha y marcador según el estado confirmado. Recuperar la flota sin duplicados. |
| 3 y 4.3, T048/T101 | Conceder y denegar ubicación, apagar GPS y volver a abrir con la API inaccesible. Conservar acceso al catálogo guardado, explicar su antigüedad y permitir recuperar la conexión. |
| 5.1, T062/T101 | Comprobar cuenta, restauración y cierre. Dos accesos consecutivos deben presentar los datos del usuario actual. Revisar soporte vigente de recuperación y registrar por separado su integración pendiente. |
| 5.2 | Guardar ruta y micro, salir y volver a entrar, quitar uno y confirmar que el otro permanece. Cambiar de cuenta y verificar el aislamiento en Android. |
| 5.3, T068/T034 | En la misma línea con tres micros activos, la cuenta gratuita ve hasta dos y Premium los tres. Comparar IDs tras reconectar y al perder vigencia. |
| 5.4, T068 | En primer plano, activar el radio, recibir un aviso visual y sonoro único, confirmar, cancelar y volver a activar. Verificar limpieza por salida, cuenta, referencia y permiso. Mostrar capacidad nominal y «Aforo no reportado» cuando falta ocupación. |
| 2 y 4.3, T074/T103 | Recorrer línea → micro → ubicación en hasta tres toques. Con TalkBack y texto ampliado comprobar foco, etiquetas, lectura, acciones y ausencia de controles inaccesibles. |

## Criterio de salida

Cada caso tendrá un resultado aprobado, fallido o pendiente, con dispositivo, versión, pasos y evidencia. Un fallo corregido requiere repetir el escenario afectado. Los casos que dependen de contratos conservarán el detalle exacto de la dependencia y su tarea original.

Las mediciones de batería, datos, cobertura y latencia durante una hora se preparan para 6.2. La distribución firmada corresponde a 6.4. La validación de esta fase se inicia con npx expo start.

## Ajuste de alcance · 01/12/2026

La ocupación actual se pospone por instrucción del usuario. La dependencia de aforo documentada conserva valor para retomarla en el futuro y deja de bloquear esta entrega. Continúan las comprobaciones de ubicación, distancia, ETA, cercanía y accesibilidad.
