# Fase 6.4 · Distribución Android

El objetivo es entregar una versión de producción de Go Tacna instalable en un Android físico. Esta etapa inicial prepara los documentos. La compilación y la firma quedan para la ejecución autorizada de la distribución.

## Alcance y antecedentes

La tarea de entrega está registrada en el repositorio frontend. El código y la configuración del paquete pertenecen al repositorio móvil. La base de trabajo es el commit `c427353` de `develop`. [T107](https://github.com/tuChaski/go-tacna-frontend/issues/109) · [Plan general](../../contexto.md)

| Dependencia declarada por T107 | Estado consultado el 3 de diciembre de 2026 | Evidencia que revisar |
|---|---|---|
| [T063 · Mapa](https://github.com/tuChaski/go-tacna-frontend/issues/85) | Abierta | Selector de línea, trazado y ficha en el mapa público de pasajero. |
| [T065 · Transmisión GPS](https://github.com/tuChaski/go-tacna-frontend/issues/87) | Abierta | Contrastar el transporte que pide la tarea con los envíos HTTP del conductor y la recepción en vivo del pasajero registrados en 6.3.1. Documentar la correspondencia antes de darla por cubierta. |
| [T103 · Tres toques](https://github.com/tuChaski/go-tacna-frontend/issues/98) | Abierta | Identificar una prueba en Android físico desde la selección de línea hasta la ubicación del micro, con número de toques y dispositivo. |

## Criterios de aceptación

1. Identificar la revisión de código, el identificador Android, la versión visible, el código de versión y el entorno de servicios incorporados a la entrega.
2. Generar un APK de producción firmado y verificar su firma. Registrar la huella pública del certificado y el SHA-256 del archivo para poder reconocer exactamente el paquete probado. La clave privada y sus contraseñas quedan en el gestor de credenciales.
3. Instalar ese archivo en un Android físico, abrir la aplicación de forma autónoma y comprobar el acceso al catálogo, el mapa y el inicio de sesión. Para el seguimiento, registrar la línea y la disponibilidad de una unidad transmisora.
4. Documentar los resultados y las limitaciones de campo por separado. La evidencia de Expo Go sirve como regresión de desarrollo. La aceptación de instalación requiere el APK entregado.

La fase preserva la interfaz actual. La publicación en tiendas, las mejoras futuras de TalkBack y el cálculo de aforo quedan fuera de este alcance.
