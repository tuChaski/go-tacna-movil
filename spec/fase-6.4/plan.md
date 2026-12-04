# Plan de ejecución · Fase 6.4

## 1. Revisar la preparación

Contrastar cada dependencia de T107 con el [inventario de calidad](../fase-6.3/inventario.md) y el [informe de 6.3.1](../fase-6.3.1/informe.md). Anotar qué dispositivo, flujo y versión respalda cada criterio. Conservar los vacíos de evidencia, incluidas las comparaciones visuales incompletas.

## 2. Preparar identidad y servicios

La base declara la versión `1.0.0` y el paquete `com.anonymous.rutasentiemporealmovil` en `app.json`. Confirmar la identidad definitiva antes de firmar, ya que afecta a las actualizaciones y a las restricciones de Google Maps. Revisar la configuración Expo resuelta, el código de versión, el proyecto EAS y la custodia de la clave. Al iniciar esta fase no existe un `eas.json` versionado.

Revisar API, canal de tiempo real y restricciones de la clave de mapas para el paquete y el certificado de entrega. Comprobar acceso desde datos móviles y transporte seguro. Probar la recuperación de contraseña si existe correo operativo. Registrar en el informe cualquier dependencia pendiente de backend o infraestructura con el flujo afectado.

## 3. Validar antes de compilar

Ejecutar TypeScript, lint y las suites de interfaz y de humo. Usar `npx expo start` para regresiones de desarrollo. Guardar los resultados e identificar cambios desde la revisión validada. Si falta un servicio, documentar qué comprobaciones locales siguen siendo válidas.

## 4. Generar y verificar la entrega autorizada

Una vez autorizada la distribución, configurar un perfil EAS de producción que produzca APK. Revisar la firma configurada y generar el paquete. Verificarlo con `apksigner verify --print-certs` y calcular su SHA-256. Instalar ese mismo archivo en el teléfono de prueba y abrirlo sin Metro. Registrar modelo, versión de Android, red y resultado de los flujos de aceptación.

## 5. Elaborar el informe

Crear `informe.md` con lo realizado, cómo se hizo, revisión y versión, ubicación controlada del artefacto, pruebas de instalación, resultados funcionales, limitaciones y apartado de pendientes del backend. Registrar la decisión de entrega con la evidencia obtenida.
