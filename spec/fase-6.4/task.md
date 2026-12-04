# Tareas · Fase 6.4

## Preparación documental

- [x] Crear y activar la rama desde `develop` actualizado en `c427353`.
- [x] Revisar el alcance de distribución en `contexto.md` y consultar T107 y sus tres dependencias en GitHub.
- [x] Documentar alcance, criterios de aceptación, orden de ejecución y evidencia esperada.

## Preparación técnica

- [x] Contrastar T063, T065 y T103 con evidencia de implementación y pruebas. Registrar discrepancias y comprobaciones pendientes.
- [x] Configurar identidad de la primera entrega: pe.gotacna.movil, Go Tacna, versión 1.0.0, código 2 y proyecto EAS vinculado.
- [x] Verificar certificado de firma y carga de Google Maps en el APK código 2 instalado en el Samsung.
- [ ] Probar API y tiempo real fuera de la LAN, revisar HTTPS y verificar el estado del correo de recuperación.
- [x] Ejecutar y registrar TypeScript, lint, pruebas de interfaz y humo sobre la revisión candidata.
- [x] Recorrer bienvenida, acceso de conductor, catálogo, mapa y ficha con señal reciente en Expo Go sobre Samsung físico.

## Distribución e instalación

- [x] Preparar el perfil de producción para APK y validar la configuración del plugin Android de mapas con una clave de prueba.
- [x] Registrar la solicitud del usuario de generar un APK de prueba, seguida de su instalación en el Samsung.
- [x] Generar el APK firmado código 2 en EAS (06dcc727-b577-4e0b-8af0-54852089a73b). Registrar revisión de partida, cambios de configuración, versión, certificado y SHA-256 en el informe.
- [x] Instalar y abrir el APK código 2 en Samsung Galaxy A55. Verificar arranque autónomo, catálogo y mapa, acceso, persistencia y cierre de sesión. Repetir catálogo y acceso mediante datos móviles.
- [x] Documentar la limitación pública: falta route:joined y la cuenta de conductor carece de unidad asignada. La aceptación del seguimiento en el APK sigue pendiente de resolver esas dependencias.
- [x] Consolidar el informe de cierre parcial con resultados, evidencia y pendientes trasladados a 6.5 por acuerdo del usuario.

### Registro de ejecución y evidencias

- [x] Samsung Galaxy A55 con Expo Go. Seleccionar la línea, abrir Micro 16 y centrar su última posición en tres pulsaciones. Se documentaron los desplazamientos adicionales y el estado de señal antigua.
- [x] Regresar a bienvenida y abrir el formulario de inicio de sesión.
- [x] Inspeccionar el manifiesto Android resuelto y comprobar la entrada de Google Maps con un valor temporal. Confirmar disponibilidad local de apksigner.
- [x] Iniciar sesión con una cuenta de conductor de desarrollo en el Samsung y verificar unidad, ruta y estado inicial.
- [x] Verificar en desarrollo la recepción de posiciones sintéticas del micro 19 en el Samsung y la liberación de la unidad tras finalizar.
- [x] Consultar referencias remotas del backend e inspeccionar la novedad de importación de recorridos y simulación en su rama específica.
- [x] Crear y vincular el proyecto EAS en alexhb. ID a0cc9741-467c-4d1a-9b4f-84066501c4b6.
- [x] Generar Android Keystore en EAS para el perfil production. Confirmación aportada por el usuario. Huellas públicas registradas y contrastadas con el APK.
- [x] Registrar alias y huellas públicas SHA-1 y SHA-256 del certificado production consultado por el propietario.
- [x] Guardar EXPO_PUBLIC_MAPS_API_KEY como String con visibilidad sensitive en el entorno production de EAS. Confirmación de creación aportada por el propietario.
- [ ] Resolver en el despliegue público la ausencia de route:joined tras route:join. Revisar versión del proceso realtime, proxy y registros. Repetir la prueba pública.
- [x] Configurar las URL públicas en EAS production e iniciar la compilación del APK de prueba. Primera compilación ea212a63-d81d-4d59-9157-3b771e75f533 completada; corregir su fallo nativo y sustituirla por el código 2.
- [x] Comprobar arranque tras cierre completo, bienvenida, catálogo público y carga de Google Maps en el APK código 2 del Samsung. Acceso y catálogo externo comprobados en las pruebas siguientes.
- [x] APK código 2 en Samsung con servidor público: ingresar como conductor, restaurar sesión tras cierre del proceso y cerrar sesión con regreso a bienvenida.
- [x] APK código 2 en Samsung con Wi-Fi desactivada: confirmar red móvil LTE como predeterminada y actualizar el catálogo público. Restaurar Wi-Fi.
- [x] Verificar firma del APK código 2 con apksigner y coincidencia de certificado con EAS. Calcular SHA-256 del archivo.
- [x] Probar inicio y cierre de sesión de conductor en el APK sobre datos móviles y restaurar Wi-Fi.
