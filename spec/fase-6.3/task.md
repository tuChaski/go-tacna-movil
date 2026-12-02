# Tareas · Fase 6.3

## Preparación

- [x] Revisar contexto.md y el cierre parcial de 6.2.
- [x] Confirmar PR #16 integrado y crear feature/movil-fase-6-3-calidad-correcciones desde origin/develop actualizado.
- [x] Redactar spec.md y plan.md con alcance, criterios y orden de trabajo.
- [ ] Confirmar criterios y estado remoto de T106. La consulta web inicial falló.

## Auditoría y correcciones

- [x] Inventariar resultados de 6.1 y 6.2 y enlazar sus fuentes y versiones en inventario.md.
- [x] Contrastar el CSV: 21 muestras, elapsed final 1206 s, batería 75→73 %, sin carga y 21 en primer plano. Corregir documentos que omitían la última fila.
- [x] Revisar el registrador y comprobar cierre .stop en emulador: Completed y timeout 2147483647 restaurado.
- [x] Reproducir Q63-01 con dos pruebas fallidas de restauración y documentar causa e impacto.
- [x] Corregir la redirección al restaurar sesión y verificar regresiones de ambos roles y revalidación.
- [x] Contrastar backend local y remoto: develop 6e8ea166. Registrar despliegue externo, HTTPS y correo pendientes.

## Aceptación heredada

- [ ] Confirmar percepción del tono ampliado de tres pulsos.
- [ ] Revisar lectura TalkBack y foco al cerrar ficha con un observador.
- [ ] Registrar usabilidad pendiente con participantes y texto ampliado en las vistas restantes.
- [x] Conservar como pendiente el rumbo visible en recorrido físico hasta obtener evidencia; inventario.md mantiene esa condición.
- [x] Mantener identificados el ensayo de una hora y el consumo de datos pendientes de 6.2 en inventario e informe. Su ejecución sigue pendiente.

## Validación y entrega

- [x] Ejecutar typecheck, lint, 32 smoke y 65 UI sobre los cambios: aprobados.
- [x] Verificar bienvenida, login de pasajero y reapertura con sesión persistida en Pixel_10a mediante npx expo start, puerto 8111.
- [x] Repetir acceso y restauración nativa de conductor en Pixel_10a: Modo conductor, Unidad disponible e Iniciar recorrido sin reenviar credenciales. No se inició un recorrido.
- [x] Redactar informe.md detallando desarrollo, resultados y soporte pendiente del backend.
- [x] Preparar inventario visual inicial por flujo para especificar 6.3.1. La revisión de Figma y capturas de esa entrega permanece pendiente.
- [x] Registrar condiciones técnicas y de aceptación para 6.4 en inventario.md.
- [x] Actualizar contexto.md y corregir referencias originales del CSV en 6.2 con los resultados verificados.

Las casillas abiertas conservan su condición hasta ejecutar el escenario. La ocupación actual permanece pospuesta por acuerdo del usuario.
