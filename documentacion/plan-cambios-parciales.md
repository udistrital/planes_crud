# Cambios parciales de un plan (`PATCH /plan/:id`)

`PUT /plan/:id` reemplaza el plan con el documento completo que se envía: si otra solicitud cambió el plan después de leerlo, ese cambio se pierde. `PATCH /plan/:id` cambia solo los campos enviados y, si se pide, solo si el plan sigue en el estado esperado. Lo usa el mid para las iniciativas para proyectos de inversión (cambios de estado, nombre y reporte).

**Cuerpo:**

| Campo | Descripción |
|---|---|
| `estado_plan_id_actual` | Opcional. Si se envía, el plan cambia solo si su `estado_plan_id` sigue siendo este |
| `estado_plan_id`, `motivo_rechazo`, `nombre`, `documento_id` | Los campos que se pueden cambiar. Los demás del cuerpo se ignoran |

**Comportamiento:**
- La condición y el cambio van en una sola operación atómica (`findOneAndUpdate` con `$set`), con `fecha_modificacion` del servidor.
- Si el plan ya no está en `estado_plan_id_actual`, responde **409** sin cambiar nada. Así, de dos cambios de estado simultáneos sobre el mismo plan, el segundo no pisa al primero.
- Si el plan no existe responde 404, y si no llega ningún campo que se pueda cambiar, 400.
- Responde el código HTTP real con el sobre `{ Success, Status, Message, Data }` (`src/comun/respuesta-excepcion.filter.ts`), y en `Data` el plan ya cambiado.

**Pruebas:** `npx jest plan.service`
