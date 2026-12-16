import { ApiPropertyOptional } from '@nestjs/swagger';

/** Cuerpo de PATCH /plan/:id: solo los campos que cambian. */
export class CambiosPlanDto {
  @ApiPropertyOptional({
    description:
      'Si se envía, el plan cambia solo si su estado_plan_id sigue siendo este; si no, responde 409 sin cambiar nada.',
  })
  readonly estado_plan_id_actual?: string;

  @ApiPropertyOptional()
  readonly estado_plan_id?: string;

  @ApiPropertyOptional()
  readonly motivo_rechazo?: string;

  @ApiPropertyOptional()
  readonly nombre?: string;

  @ApiPropertyOptional()
  readonly documento_id?: string;
}

/** Campos que cambia el PATCH; los demás del cuerpo se ignoran. */
export const CAMPOS_MODIFICABLES = [
  'nombre',
  'documento_id',
  'estado_plan_id',
  'motivo_rechazo',
] as const;
