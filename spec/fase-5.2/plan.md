# Plan de ejecución · Fase 5.2

## 1. Verificar el contrato accesible desde el móvil

La revisión local encontró las siguientes operaciones bajo la base de la API de Core.

| Operación | Comportamiento observado en el controlador |
| --- | --- |
| GET mis-favoritos | Lista paginada del usuario autenticado, ordenada por ID descendente. Usa 15 registros por defecto. |
| POST mis-favoritos | Recibe exactamente uno de los campos ruta_id o micro_id. Responde 201 al crear y 200 si ya existía. Si llegan ambos o ninguno, responde 422. |
| DELETE mis-favoritos/{favorito} | Usa el ID del registro favorito. Core verifica la propiedad y responde 404 cuando pertenece a otro usuario. |

El recurso contiene id, usuario_id, ruta_id, micro_id y created_at. Puede incluir la relación ruta o micro. La copia local de OpenAPI consultada carece de estas rutas y el gateway declara una ruta de proxy genérica. Antes de integrar, contrastar con OpenAPI publicado y probar listado, alta y eliminación por la URL de desarrollo del móvil. Registrar estructura de paginación, respuestas de error y permisos reales.

## 2. Implementar por capas

- **src/features/passenger/**. Gestionar favoritos desde la línea y la ficha. Usar el ID del elemento para guardarlo y el ID del favorito para quitarlo. Evitar solicitudes duplicadas mientras la operación esté en curso.
- **src/features/auth/**. Reutilizar la sesión vigente para autenticar las operaciones y descartar respuestas de una cuenta anterior. Incorporar la entrada desde «Mi cuenta».
- **src/app/**. Registrar la navegación a la lista y el regreso. Mantener disponible el mapa público para invitados.
- **src/services/api/ y src/types/**. Reutilizar el cliente HTTP y validar los campos consumidos. La lista confirmada por el servidor será la fuente de verdad.
- **tests/**. Probar la interfaz y el servicio con dos usuarios, una ruta y un micro. Cubrir paginación, reintento tras respuesta perdida, expiración y cambio de sesión durante una consulta.

## 3. Validar y entregar

En Android con Expo Go, guardar una ruta, cerrar sesión, volver a entrar y comprobar que aparece en «Mis favoritos». Repetir con un micro, quitar uno de los elementos y verificar el resultado tras reabrir la lista. Registrar dispositivo, entorno y resultados sin incluir credenciales. Al cierre, crear informe.md con pruebas automatizadas, evidencia en Android y dependencias pendientes.
