# Fase 4.1 · Acceso y sesión

**Objetivo.** El pasajero registrado consulta el mapa con su cuenta y el conductor entra a su consola mediante credenciales verificadas por Core. El invitado conserva la consulta de rutas. La entrega corresponde a T062 y a la parte de sesión de T101 del [plan móvil](../../contexto.md).

| Criterio | Resultado observable |
| --- | --- |
| AC1 · Registro público | Con DNI, nombre, apellido, teléfono, correo y contraseña válidos, Core crea un pasajero y la app abre el mapa. Campos incompletos, contraseñas distintas o datos duplicados producen una indicación en español. El cliente omite el rol en el envío. |
| AC2 · Inicio por rol | Un pasajero activo abre el mapa. Un conductor activo abre su consola. El formulario indica credenciales incorrectas y la app dirige a los administradores al panel web mediante un aviso. Las rutas privadas respetan el rol también al acceder por enlace. |
| AC3 · Reapertura | En Android se guarda el token en el almacenamiento seguro del sistema. Al iniciar, Core confirma el perfil asociado. Si falla la red, la app permite consultar como invitado y reintentar. |
| AC4 · Cierre y vigencia | Al cerrar sesión se elimina el token local y se solicita su revocación a Core. Al vencer el JWT o recibir un rechazo de perfil, se retira el acceso privado. La caché pública de rutas conserva su propio ciclo de vida. |
| AC5 · Límites de esta entrega | Los controles del conductor siguen identificados como demostración hasta 4.2. El invitado puede consultar las líneas sin crear una cuenta. |

La recuperación de contraseña, el envío de GPS y la asignación real del vehículo corresponden a entregas posteriores. En web la sesión dura mientras permanezca abierta la instancia de la aplicación.
