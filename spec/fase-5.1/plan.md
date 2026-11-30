# Plan de Fase 5.1

1. Revisar contexto.md y las issues antes de programar. Registrar la tarea que cubra cuenta y recuperación y los enlaces a dependencias.
2. Contrastar las versiones vigentes de documentación, Core y gateway. Verificar los campos reales de auth/me y el estado del servicio de recuperación. Actualizar spec.md con los contratos comprobados.
3. Diseñar la entrada de cuenta desde el flujo autenticado y su regreso al mapa. Reutilizar la sesión y los componentes de acceso. Revisar el diseño disponible antes de crear la pantalla.
4. Implementar la vista en src/features/auth/ y la ruta en src/app/ según la estructura existente. Mantener peticiones en los servicios existentes, token en almacenamiento seguro y tipos derivados del contrato. Documentar en español la responsabilidad del código nuevo.
5. Resolver recuperación cuando se publique su contrato. Añadir los tipos y operaciones HTTP necesarios, formularios y manejo del enlace de retorno según el transporte confirmado. Revisar las instrucciones de Expo SDK 58 para navegación y enlaces antes de utilizar sus APIs.
6. Probar cuenta autenticada, invitado, expiración, indisponibilidad y cambio de usuario. Para recuperación, probar token válido, inválido, vencido y reutilizado según el contrato. Usar datos controlados para regresión y servidor de desarrollo para el flujo completo.
7. Ejecutar tipos, lint y pruebas disponibles. Iniciar Expo con npx expo start y verificar en Android. Registrar qué se probó en emulador y teléfono y conservar abiertos los casos dependientes del backend.
8. Crear informe.md al finalizar con implementación, evidencia y bloqueos. Actualizar task.md y el contexto cuando cambie el alcance comprobado.

## Organización del trabajo

| Ubicación | Responsabilidad |
| --- | --- |
| spec/fase-5.1/ | Alcance, decisiones, tareas y evidencia de esta entrega. |
| src/features/auth/ | Vista de cuenta, validaciones y coordinación con la sesión existente. |
| src/app/ | Entrada y navegación Expo Router para la cuenta y el retorno confirmado. |
| src/services/api/ y src/types/ | Cliente compartido y contratos necesarios, reutilizando los actuales. |
| tests/ | Regresión de estados, sesión y recuperación cuando exista contrato. |

Las carpetas de código se crean al necesitar una implementación concreta dentro de la estructura existente.
