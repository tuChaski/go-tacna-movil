# Revisión del backend para las fases pendientes

**Fecha de revisión:** 01/12/2026. **Backend develop remoto:** `6e8ea1663e2285fa5dd79fa15058cc252436ee0a`, confirmado mediante git ls-remote. Revisión de código y contratos locales. Este documento distingue soporte implementado de configuración y aceptación pendientes. La preparación de esta auditoría conserva las pruebas de campo abiertas.

## Conclusión por entrega

| Entrega | Soporte disponible | Dependencia pendiente |
| --- | --- | --- |
| 6.2 · Campo | Catálogo, asignación, inicio/fin, posiciones, flota autorizada y ETA. Ya probados con datos controlados en 6.1. | Tener un servidor accesible desde las redes de ambos teléfonos durante todo el trayecto. Preparar observación y mediciones de una hora. |
| 6.3 · Calidad | Las operaciones anteriores permiten reproducir casos y contrastar respuestas. | Ejecutar las pruebas de campo, conservar evidencia y corregir los defectos concretos encontrados. |
| 6.4 · Distribución | Existe API autenticada y servicio realtime. | Definir el entorno estable de la app distribuida, direcciones, transporte y operación del servidor. La firma y el paquete corresponden al móvil. |
| Recuperación heredada de 5.1 | Existen solicitud, envío de token y confirmación del cambio. | Habilitar correo utilizable en el entorno elegido y completar la interfaz móvil. |
| Ocupación actual | Existe capacidad nominal de cada micro. | Función pospuesta por el usuario. Su ausencia deja de bloquear las fases actuales. |

## Dependencias que deben resolverse para campo y distribución

### 1. Acceso al servidor desde fuera de la Wi-Fi doméstica

**Qué se encontró.** Compose publica nginx mediante GATEWAY_BIND_HOST y GATEWAY_PUBLISHED_PORT. La configuración doméstica de pruebas usa 192.168.1.4:8001. Esa dirección pertenece a una red privada.

**Qué hace falta.** Confirmar o desplegar un entorno accesible para los dos teléfonos cuando el recorrido salga de esa Wi-Fi. Entregar las URLs REST y Socket.IO y probar desde los datos móviles de los equipos. Puede ser un entorno de desarrollo desplegado o una conexión de acceso acordada con infraestructura.

**Para qué y cómo se usará.** El conductor enviará posiciones cada 3–5 segundos y el pasajero recibirá eventos y consultará ETA a través de ese host. El móvil configura API_BASE_URL y WS_URL con los orígenes confirmados. Los cambios de IP de una PC requieren reconfigurar su publicación local.

**Aceptación.** Desde ambos teléfonos, comprobar catálogo, login, inicio del conductor y posiciones recibidas antes de iniciar el cronómetro de campo.

### 2. Entorno de distribución estable

**Qué hace falta.** Acordar la dirección estable del backend y realtime, la configuración HTTPS/WSS del despliegue y su certificado, la persistencia de la base y el responsable de operación. Su disponibilidad en producción no queda acreditada por esta revisión del código local.

**Para qué y cómo se usará.** La app de 6.4 incorporará las URLs del entorno de entrega. El servidor mantendrá REST y el handshake Socket.IO accesibles por el proxy. Verificar la configuración nativa resultante y el transporte en el cliente distribuido.

**Aceptación.** Instalar la entrega autorizada y repetir login, posiciones, ETA y reconexión desde una red externa.

### 3. Correo de recuperación de contraseña

**Qué ya existe.** Core implementa POST auth/password/forgot con correo. La respuesta evita revelar si la cuenta existe. POST auth/password/reset recibe correo, token, password y password_confirmation. El broker configura expiración y espera de 60 minutos y 60 segundos respectivamente.

**Qué falta por comprobar/configurar.** El ejemplo de entorno usa MAIL_MAILER=log. Esa configuración permite inspección de desarrollo y requiere un transporte de correo para entrega a una bandeja real. Confirmar remitente, transporte y recepción en el entorno de prueba o distribución. La notificación implementada entrega un token de texto para introducirlo en la app. Un enlace profundo puede añadirse si se decide ese flujo, pero el flujo de token manual ya tiene soporte.

**Para qué y cómo se usará.** El móvil pendiente de 5.1 debe ofrecer solicitud y formulario de token/contraseña usando esos endpoints. El código de backend existe, mientras la aceptación del correo y la integración móvil siguen pendientes.

**Aceptación.** Solicitar con un pasajero de prueba, recibir el token, cambiar la contraseña y comprobar login con la nueva. Probar token inválido, reutilizado y vencido, y documentar la política de sesiones ya abiertas.

## Contratos existentes que se reutilizarán

- REST de autenticación, rutas, micros y asignación del conductor en `gotacna-backend-core/routes/api.php`.
- `conductor/iniciar`, `tracking/position` y `conductor/finalizar` para los recorridos.
- `pasajero/tiempo-real/acceso` para permiso gratuito/Premium.
- `route:join`, `route:joined`, `route:leave`, `micro:position`, `micro:offline`, `micro:stopped` y consultas ETA en `realtime/src/handlers/passenger.js`.
- Favoritos personales y suscripciones administrativas ya utilizados en 6.1.

El DTO público aporta posición, velocidad y fecha. El móvil deriva el rumbo cuando dispone de desplazamiento y tiempos válidos. Para campo, sincronizar relojes y registrar cómo se mide la latencia. No se identificó la necesidad de un endpoint adicional para medir batería o datos, que se observan en Android.

## Comprobaciones operativas durante 6.2 y 6.3

- Observar errores 429 con la cantidad prevista de dispositivos. Core limita la API por IP a 120 solicitudes por minuto y tracking por usuario a 60. Evaluar el tráfico efectivo y la posible IP compartida antes de modificar límites.
- Comprobar restauración de unidades tras reiniciar realtime, recuperación después de cortes y cese de reportes al terminar.
- Registrar duración, condiciones y resultados. Un servicio existente conserva su aceptación pendiente hasta ejecutar el escenario.

Estas comprobaciones son trabajo de validación. Si aparece un fallo, registrar operación, versión, pasos y respuesta antes de abrir una modificación del backend.

## Funciones pospuestas

La ocupación actual sigue en backlog. Para retomarla se necesita fuente por micro, valor o nivel con significado, fecha de medición, vigencia y acceso autorizado. La capacidad nominal se conserva como dato independiente.

Los paraderos e ida/vuelta requieren un contrato y datos oficiales si se incorporan a un alcance futuro. El seguimiento por línea actual puede ejecutarse con los trazados existentes.

## Fuentes revisadas

- `gotacna-backend-core/routes/api.php`
- `gotacna-backend-core/app/Http/Controllers/Api/V1/AuthController.php`
- `gotacna-backend-core/app/Notifications/ResetPasswordTokenNotification.php`
- `gotacna-backend-core/config/auth.php` y `.env.example`
- `gotacna-backend-core/app/Providers/AppServiceProvider.php`
- `realtime/src/handlers/passenger.js` y `realtime/src/services/microDto.js`
- `go-tacna-infraestructura/docker-compose.yml`
- `go-tacna-docs/contratos/openapi.yaml`
- `contexto.md` y los registros móviles de 6.1 y 6.2.

