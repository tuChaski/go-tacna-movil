# Preparación de carga de rutas

Se validó el archivo local rutas-tacna.json. Contiene 33 entradas, 32 rutas únicas y 25399 puntos. La entrada duplicada tiene el mismo nombre y geometría y se importará una sola vez.

El archivo describe recorridos y etiquetas, sin empresas operadoras ni vehículos o conductores reales. Los registros complementarios serán datos de prueba identificados en la bitácora de carga.

El administrador general permite altas y bajas mediante la API. El backend bloquea eliminar micros con historial de asignaciones o viajes, y empresas con relaciones existentes. Un vaciado completo requiere resolver esas relaciones por los mecanismos autorizados del servidor. Antes de aplicar el cambio público se probará en local y se registrarán respaldo, inventario anterior, alcance de conservación de cuentas y resultado de la carga.
