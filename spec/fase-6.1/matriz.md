# Matriz de ejecución · Fase 6.1

Entorno inicial con Expo SDK 58, Pixel_10a detectado como emulator-5554 y gateway 192.168.1.4:8001. Rama móvil feature/movil-fase-6-1-aceptacion-usabilidad. La versión base integra el PR #14.

| Caso | Pasos y resultado observado | Estado |
| --- | --- | --- |
| ENT-01 | Consultar GET rutas por gateway. HTTP 200. | Aprobado |
| APP-01 | Iniciar npx expo start --port 8106 y descargar paquete Android. HTTP 200. | Aprobado |
| APP-02 | Abrir Expo Go mediante loopback. Falló la descarga remota. Abrir después mediante exp://192.168.1.4:8106. Se mostró bienvenida y se pudo abrir Explorar rutas. | Aprobado con incidencia de conexión registrada |
| CAT-01 | Abrir Explorar rutas. Se presentó el catálogo guardado con antigüedad visible, buscador y selector. | Parcial, falta reapertura controlada sin API |
| AUTO-01 | TypeScript, lint y 32 pruebas smoke aprobados. Jest agotó el tiempo en un caso durante ejecución simultánea con otras comprobaciones. La repetición aislada pasó 57 pruebas. | Aprobado |
| SES-01 | Login del pasajero de desarrollo mostró el perfil María. Tras detener y reabrir Expo Go se recuperó la cuenta. Falta cambiar a una segunda identidad. | Parcial |
| LIVE-01 | Rumbo, ficha, ETA, fin de recorrido y reconexión en Android. | Pendiente |
| PLAN-01 | Gratuito y Premium con tres micros de desarrollo. | Pendiente |
| ALERT-01 | Sonido audible, cancelación, limpieza y reactivación. | Pendiente |
| ACC-01 | TalkBack, texto ampliado y tres toques. | Pendiente |
| FAV-01 | Se prepararon por API ruta 16 y micro 16 en el pasajero de pruebas. Android mostró ambos. Eliminar la ruta desde la pantalla conservó el micro. Falta completar el alta desde el mapa y repetir con dos cuentas. | Parcial |
| NAV-01 | Tras login y reapertura se presentó Mi cuenta. Confirmar el destino de inicio esperado y corregir la navegación con prueba de regresión si corresponde. | En revisión |
| NAV-02 | Tras la redirección por cambio de rol, cerrar sesión y volver a iniciar abrió el mapa del pasajero. El retorno desde el diálogo Android de precisión aún requiere revisión. | Parcial |
| FAV-02 | Guardar ruta 16 desde el mapa y abrir favoritos mostró la ruta junto al micro 16 existente. | Aprobado para alta de ruta en esa cuenta |
| LOC-02 | Descartar el diálogo de precisión de Android conservó el mapa y la ruta seleccionada. | Aprobado para retorno del diálogo |
| LIVE-02 | Ficha del micro 16 con estado desconectado y señal antigua mostró último reporte y distancia/ETA no disponibles. | Aprobado para señal antigua |
| PRE-PLAN | El usuario confirma que aún faltan preparar cuenta Premium y tres unidades de desarrollo. | Pendiente de datos de prueba |

Los casos parciales conservan las casillas originales abiertas.

| Caso adicional | Resultado observado | Estado |
| --- | --- | --- |
| ACC-02 | Escala Android 1.5 en mapa y favoritos. Identidad, etiquetas y acciones visibles. Escala restaurada a 1.0. | Aprobado para estas vistas |
| NAV-REG | Dos pruebas de acceso por rol y revalidación sin nueva redirección. Suite completa con 59 pruebas aprobadas. | Aprobado automatizado |

| Caso adicional | Resultado observado | Estado |
| --- | --- | --- |
| PRE-PLAN-02 | Pasajeros 53 gratuito y 54 Premium preparados por API. Micros QA 20–22 asignados a línea 16. | Aprobado |
| PLAN-02 | Gateway entregó [16,20] a gratuito y [16,20,21,22] a Premium durante transmisión controlada. | Aprobado por API/Socket.IO |
| PLAN-03 | Android Premium mostró contador 4 y controles de cercanía. Finalizar QA retiró tres unidades y dejó contador 1 sin recarga. | Parcial, falta Android gratuito y reconexión |

| Comparación y seguimiento | Resultado | Estado |
| --- | --- | --- |
| PLAN-04 | Android gratuito mostró dos; Android Premium mostró cuatro en transmisión QA por gateway. Ambos sockets conservaron sus IDs tras reconexión. | Aprobado para datos controlados de desarrollo |
| LIVE-03 | Android gratuito recuperó la flota con dos al volver desde segundo plano. | Aprobado |
| FAV-03 | Micro QA 20 guardado desde su ficha en la cuenta gratuita 53. | Aprobado para alta de micro |

| Finalización Android | Resultado | Estado |
| --- | --- | --- |
| LIVE-04 | Con ficha del micro 20 abierta, finalizar QA cerró el detalle y dejó contador/lista en uno con el micro 16. | Aprobado |

| Últimos casos | Resultado | Estado |
| --- | --- | --- |
| SES-02 | Gratuito → Premium → gratuito conserva aislamiento de favoritos. | Aprobado Android |
| FAV-04 | Recuperación al reingresar y eliminación del micro 20 termina con lista vacía. | Aprobado Android |
| LOC-03 | GPS apagado muestra indicación de activación y mantiene mapa. GPS restaurado. | Aprobado Android |

| Escenario universitario | Resultado | Estado |
| --- | --- | --- |
| LOC-04 | Referencia simulada concedida en Android y marcador Mi ubicación. | Aprobado controlado |
| ETA-01 | Micro 20, señal reciente, 43 m y ETA inferior a 1 min recibido del servidor. | Aprobado controlado |
| ALERT-02 | Aviso de 200 m, actividad nativa de audio, confirmación, reactivación a 500 m y cancelación. | Aprobado técnico; escucha humana pendiente |

| Validación Android adicional | Resultado | Estado |
| --- | --- | --- |
| LOC-05 | Denegar permiso muestra explicación y conserva mapa. Permisos originales restaurados. | Aprobado |
| CAT-02 | Sin red por Wi-Fi ni datos, reapertura recupera catálogo desde disco; actualización falla conservando rutas. Red restaurada. | Aprobado |
| ACC-03 | TalkBack vinculado, pero diálogo de Accessibility Suite interrumpe recorrido. Ajustes restaurados. | Parcial |

| Navegación y accesibilidad | Resultado | Estado |
| --- | --- | --- |
| ACC-04 | TalkBack activo seleccionó línea 13 por exploración y doble toque. Permisos y servicios restaurados. | Aprobado técnico; revisión auditiva pendiente |
| NAV-03 | Línea 16 → marcador → Ver ubicación, tres acciones tras búsqueda previa y desplazamiento. Marcador centrado al cerrar ficha. | Aprobado para este recorrido |
| LOC-REG | Ubicación pendiente sobrevive a inactividad y se limpia al cambiar de línea. Suite UI de 61 pruebas aprobada. | Aprobado automatizado |
