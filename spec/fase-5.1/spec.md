# Fase 5.1 · Cuenta y recuperación de acceso

## Objetivo y punto de partida

Dar al pasajero autenticado un acceso claro a su cuenta y preparar la recuperación de contraseña conforme al contrato publicado. El login, registro, perfil y almacenamiento seguro ya existen en Fase 4.1. [Contexto](../../contexto.md) · [Informe anterior](../fase-4.1/informe.md)

## Contraste inicial y tareas

T062 (#84) cubre login y registro y T101 (#91) persistencia. Ambas aparecen abiertas en GitHub aunque el móvil tiene evidencia de implementación. T068 (#90) cubre seguimiento múltiple, cercanía y aforo y depende de T034 (#67) y T063 (#85). La recuperación y la vista de cuenta requieren acordar una tarea propia o ampliar explícitamente una existente.

En la copia local consultada existen POST auth/login, POST auth/register, GET auth/me, POST auth/refresh y POST auth/logout. No se encontró una ruta de recuperación o restablecimiento en los archivos de rutas y OpenAPI revisados. Esta dependencia debe resolverse antes de integrar recuperación en la app.

## Comportamiento previsto

| Caso | Resultado observable |
| --- | --- |
| Pasajero autenticado abre su cuenta | Ve los campos de identidad publicados por auth/me y una acción de cierre de sesión. |
| Invitado intenta entrar en la cuenta | Puede acceder al login o registro conservando el acceso público al mapa. |
| Perfil cargando o servidor inaccesible | La pantalla informa del estado y permite reintentar sin presentar datos de otra cuenta. |
| Token rechazado | Se aplica el flujo de sesión vencida existente. |
| Cerrar sesión y entrar con otra cuenta | Se elimina la identidad anterior y se muestra la nueva al completar la autenticación. |
| Recuperar contraseña | Una vez publicado el contrato, se solicita recuperación, se abre el enlace o código de prueba y se confirma la nueva contraseña conforme a las reglas del servidor. |

## Dependencia de recuperación

Solicitar al backend el método y path de cada operación, esquemas de solicitud y respuesta, errores, expiración y uso del token, transporte del correo, formato del enlace y política sobre sesiones existentes. Una prueba completa requiere un destinatario de desarrollo y evidencia del envío y restablecimiento. Si esa información sigue ausente, registrar el bloqueo y completar los criterios independientes de cuenta.

Los favoritos se preparan en 5.2. Los permisos Premium se concretan en 5.3 y 5.4 con T068.
