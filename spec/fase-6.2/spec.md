# Fase 6.2 · Pruebas de campo

## Objetivo y base

Medir el comportamiento de Go Tacna en un recorrido de una hora en Tacna con Android físico, registrando cobertura, recuperación, latencia, batería y datos. La base móvil es develop 33ef9b7, con 6.1 integrada mediante el PR #15. [Contexto](../../contexto.md) · [Informe de 6.1](../fase-6.1/informe.md)

## Trazabilidad

| Tarea | Trabajo de esta fase |
| --- | --- |
| T073 | Recorrido de campo con conductor y pasajero, ruta y unidades identificables. |
| T104 | Pérdida de cobertura y recuperación del seguimiento. |
| T105 | Consumo de batería y datos durante una hora. |

Las referencias se conservan desde contexto.md. La consulta web de las issues falló al preparar estos documentos. Confirmar sus criterios y estado remoto durante la ejecución. [T073](https://github.com/tuChaski/go-tacna-frontend/issues/102) · [T104](https://github.com/tuChaski/go-tacna-frontend/issues/106) · [T105](https://github.com/tuChaski/go-tacna-frontend/issues/107)

## Escenarios de aceptación

| Escenario | Resultado que debe registrarse |
| --- | --- |
| Inicio | El conductor confirma asignación e inicia el recorrido con GPS habilitado. El pasajero ve la línea y su unidad. Registrar versiones e IDs. |
| Movimiento y rumbo | Comparar desplazamiento y orientación del icono con el movimiento observado y reportes recibidos. |
| Señal y llegada | Con referencia del pasajero, observar distancia y ETA. Registrar hora, señal y valores. La estimación conserva el carácter aproximado del contrato. |
| Cobertura | Registrar un corte y su retorno. La app informa la pérdida, deja de presentar ETA no confirmada y recupera las unidades sin duplicados. Si el recorrido carece de cortes, ejecutar un caso controlado adicional y etiquetarlo. |
| Finalización | Terminar el recorrido con el vehículo detenido. Comprobar retirada de unidad y ficha y cese del envío de posiciones. |
| Consumo | Registrar valores iniciales y finales por equipo, duración efectiva, conectividad, brillo y uso de pantalla. Calcular diferencias con su unidad y alcance. |
| Pendientes humanos de 6.1 | Escuchar tono y TalkBack, comprobar foco al cerrar ficha y anotar comprensión del flujo. Registrar personas y resultados sin identificar innecesariamente a participantes. |

## Condiciones y límites de salida

Cada resultado tendrá dispositivo, red, versión, duración, pasos y evidencia. Acordar antes del ensayo los objetivos cuantitativos de latencia y consumo con los requisitos vigentes. Si una medición carece de objetivo contractual, presentar el valor observado y su limitación.

Una sesión de emulador puede ensayar el protocolo. La aceptación del recorrido y de una hora de consumo requiere el dispositivo físico y el registro efectivo. El GPS de Expo Go se valida con la app visible. Documentar por separado pantalla bloqueada y segundo plano según las capacidades comprobadas.

El aforo actual permanece pospuesto. Recuperación de contraseña conserva su seguimiento heredado. Las correcciones e informe global se consolidan en 6.3 y la distribución en 6.4.
