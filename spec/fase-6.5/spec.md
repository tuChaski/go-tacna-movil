# Especificación · Fase 6.5 · Aceptación final y rutas simultáneas

Preparada el 4 de diciembre de 2026 en feature/movil-fase-6-5-aceptacion-final, desde develop b8ec5d8.

## Objetivo

Permitir consultar varias líneas simultáneamente y completar la aceptación pública heredada de 6.4. La base instalada de referencia es Go Tacna 1.0.0, código Android 2. [Contexto](../../contexto.md) · [Informe previo](../fase-6.4/informe.md)

## Reglas acordadas

| Acceso | Máximo de líneas seleccionadas simultáneamente |
|---|---|
| Invitado | 2 |
| Cuenta gratuita | 3 |
| Premium | Pendiente de definición del usuario |

El límite cuenta líneas distintas. La regla existente de micros por línea y el nuevo límite de líneas deben quedar expresados por separado en el contrato y en la interfaz. El límite de líneas Premium y cualquier cambio del cupo de micros requieren definición antes de programar su comportamiento.

## Requisitos funcionales

1. Seleccionar y quitar líneas con estado visible y contador de selección. Al alcanzar el cupo, explicar cómo quitar una línea para elegir otra.
2. Mostrar en el mapa los trazados y micros de las líneas elegidas, con asociación reconocible entre línea, color y etiqueta. Conservar atribución del proveedor y controles accesibles.
3. Gestionar cada suscripción mediante el socket central. Quitar una línea libera su consumo y retira su trazado, micros y detalle. Aislar eventos retrasados, duplicados y cambios de identidad.
4. Conservar selección y datos coherentes tras reconectar. Diferenciar una línea vacía de una suscripción sin confirmar o de señal antigua. Evitar estimaciones con datos insuficientes.
5. Revalidar el acceso al cambiar de invitado a cuenta o entre planes. Definir una política de reducción de selección cuando baje el cupo y probarla.
6. Mantener el recorrido línea → micro → ubicación comprobable en Android y revisar el conteo de toques al añadir selección múltiple.

## Dependencias del backend

Contrastar el contrato vigente antes de editar clientes. Verificar si existe un campo de límite de líneas y cómo obtiene el servidor la identidad del invitado o la cuenta. La aplicación necesita que el servidor controle el cupo y responda de forma documentada ante un exceso. Reutilizar los eventos y DTO existentes cuando sean suficientes. Registrar cualquier campo o respuesta faltante en el informe antes de integrar lo bloqueado.

El despliegue público debe confirmar route:joined tras route:join y permitir un escenario autorizado de conductor, unidad y línea. La aceptación incluirá recepción de posiciones, cambio de selección, reconexión y fin del recorrido. Comprobar también recuperación de contraseña con correo real.

## Criterios de aceptación

- Invitado selecciona dos líneas y recibe una explicación al intentar añadir la tercera.
- Cuenta gratuita selecciona tres líneas y recibe una explicación al intentar añadir la cuarta.
- El mapa y la lista corresponden exactamente a las líneas seleccionadas.
- Eventos de una línea retirada y de sesiones previas quedan descartados.
- Reconexión y cambio de plan respetan el cupo acordado y conservan coherencia.
- El APK candidato abre en Samsung, carga mapa y catálogo, autentica y recibe señal reciente mediante servicios públicos y datos móviles.
- Recuperación de contraseña y limitaciones de campo tienen un resultado registrado.
- Informe final identifica versión, firma, SHA-256, escenarios y pendientes aceptados.

## Alcance de esta entrega

Se conserva la arquitectura por dominios, los clientes centrales y la navegación Expo Router. Código e identificadores técnicos en inglés, comentarios, documentos y textos de interfaz en español. Las pruebas de desarrollo usan npx expo start. La entrega de distribución se genera mediante EAS tras validar la candidata.

TalkBack y ocupación conservan el aplazamiento acordado. Las referencias de inDrive sirven para evaluar ideas visuales futuras. El reemplazo masivo de datos solicitado anteriormente conserva su preparación separada y requiere resolver el alcance de conservación de cuentas antes de ejecutarse.
