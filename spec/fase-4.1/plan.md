# Plan de ejecución de Fase 4.1

1. **Confirmar el contrato.** Contrastar OpenAPI y las reglas de registro, autenticación y perfil de Core. Las rutas siguientes son relativas a la base pública `/api/v1`. Los datos de entrada y la contraseña permanecen en el formulario hasta el envío.
2. **Integrar el dominio de acceso.** Los servicios de `src/features/auth/` utilizan el cliente HTTP compartido. El registro y el ingreso validan el usuario devuelto por Core. La navegación consume únicamente rol y nombre confirmados.
3. **Administrar sesión y ciclo de vida.** Usar Expo SecureStore en Android para el JWT e identificar la clave por entorno de API. Consultar el perfil al abrir o recuperar primer plano. Leer el vencimiento con base64-js, compatible con Hermes; la validación del token y del rol corresponde al servidor. Reservar AsyncStorage para el catálogo público. [Expo SecureStore SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/)
4. **Adaptar las pantallas.** Ampliar el formulario, proteger las rutas con Expo Router y presentar el cierre en mapa y consola. Mantener el acceso público al catálogo.
5. **Validar.** Ejecutar `npm run typecheck`, `npm run lint`, `npm run test:smoke` y `npm run test:ui`. Probar los servicios con Core local, levantar Metro con `npx expo start`, abrir Expo Go y comprobar ingreso, persistencia y cierre. Registrar dispositivo y resultado de cada caso en el informe.

| Operación | Solicitud | Evidencia esperada |
| --- | --- | --- |
| Registro | POST auth/register | 201 con usuario pasajero y token; 422 por duplicados. |
| Login | POST auth/login | 200 con usuario y token; 401 por credenciales inválidas. |
| Restauración | GET auth/me con Bearer | Perfil activo o 401 para token inválido. |
| Cierre | POST auth/logout con Bearer | Confirmación de Core y rechazo al intentar reutilizar el token. |

**Dependencias de prueba.** El emulador o teléfono debe alcanzar la URL configurada para Core. Se requiere una cuenta de pruebas por rol. La verificación heredada de permisos, GPS y caché física sigue documentada en [Fase 3](../fase-3/task.md).
