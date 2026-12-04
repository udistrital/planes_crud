import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

/**
 * Registro de periodo_seguimiento visto desde las iniciativas: igual al de periodo-seguimiento,
 * pero periodo_id (la vigencia) es opcional, porque las fechas de formulación de iniciativas no
 * tienen vigencia.
 */
@Schema({ collection: 'periodo_seguimiento' })
export class PeriodoSeguimientoIniciativas {
  _id: string;

  @Prop({ required: true })
  fecha_inicio: Date;

  @Prop({ required: true })
  fecha_fin: Date;

  @Prop({ required: false })
  periodo_id: string;

  @Prop({ required: true })
  tipo_seguimiento_id: string;

  @Prop({ required: true })
  activo: boolean;

  @Prop({ required: true })
  unidades_interes: string;

  @Prop({ required: true })
  planes_interes: string;

  @Prop({ required: false })
  nueva_estructura: boolean;

  @Prop({ required: false })
  usuario_modificacion: string;

  @Prop({ required: true })
  fecha_creacion: Date;

  @Prop({ required: true })
  fecha_modificacion: Date;
}

export const PeriodoSeguimientoSchema = SchemaFactory.createForClass(
  PeriodoSeguimientoIniciativas,
);
