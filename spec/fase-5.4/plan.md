# Plan de ejecución · Fase 5.4

## 1. Resolver el contrato de cada función

CU-16 describe un punto de espera, un umbral configurable y un aviso visual y sonoro. CU-15 distingue capacidad y ocupación. En la revisión de las copias locales de las rutas de Core, el código realtime y OpenAPI no se identificó una operación específica de aforo o alertas. El contrato de seguimiento de 5.3 ya aporta posiciones y ETA. La decisión de calcular un aviso en el móvil puede apoyarse en esos datos cuando las reglas estén confirmadas.

Antes de programar, revisar develop y ramas de T034, eventos WebSocket, OpenAPI, tablero y pantallas de Figma. Registrar para cercanía la fuente del punto de espera, unidades, valores admitidos, vigencia y autorización. Para aforo, identificar quién reporta la ocupación, cómo se vincula al micro, cómo conocer su antigüedad y qué recibe el pasajero. Si una parte carece de soporte, documentar el dato faltante y avanzar con la otra función cuando sea verificable.

## 2. Integrar en el flujo existente

- En el dominio pasajero, reutilizar el almacén de flota y la consulta ETA de la ficha. Mantener la activación vinculada a la sesión, línea y referencia elegidas. Si la regla usa distancia, verificar si el contrato requiere distancia directa o sobre el recorrido.
- Reutilizar el socket compartido y el cliente HTTP autenticado. Validar los nuevos campos en la frontera de entrada. Conservar la última muestra válida solo mientras corresponda a la unidad, sesión y plazo de vigencia.
- Separar la evaluación del umbral de la presentación del aviso. Registrar el disparo antes de reproducir el sonido para evitar duplicados ante nuevas posiciones o reconexiones. Liberar observadores y recursos de audio al desactivar.
- Añadir el aforo en la ficha actual. Mantener legibles el nombre de la unidad, la señal y el ETA. Usar etiquetas en español accesibles con TalkBack y un indicador de ocupación comprensible sin depender del color.
- Consultar la documentación de la versión Expo de package.json antes de elegir el mecanismo de aviso. Verificar en Android permisos, sonido y ciclo de vida.

## 3. Verificar y entregar

Probar umbral justo por encima, igual y por debajo, eventos repetidos, cancelación, pérdida de señal y cambio de cuenta. Para aforo cubrir reporte válido, ausente, antiguo y de otro micro. Ejecutar typecheck, lint, smoke y UI. Levantar con npx expo start y documentar resultados en informe.md distinguiendo gateway real, datos controlados y dispositivo.
