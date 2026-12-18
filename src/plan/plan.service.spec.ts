import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Model, model } from 'mongoose';
import { PlanService } from './plan.service';
import { Plan, PlanSchema } from './schemas/plan.schema';

describe('PlanService.put', () => {
  const planModel = model<Plan>('PlanPutTest', PlanSchema);
  const service = new PlanService(planModel as Model<Plan>);

  afterEach(() => jest.restoreAllMocks());

  it('valida y devuelve el estado realmente guardado', async () => {
    const dto = {
      nombre: 'Plan',
      descripcion: 'Plan de acción',
      tipo_plan_id: 'tipo-id',
      aplicativo_id: 'aplicativo-id',
      estado_plan_id: 'estado-nuevo',
      activo: true,
      fecha_creacion: new Date(),
    } as any;
    const guardado = { ...dto, _id: 'plan-id' };
    const update = jest.spyOn(planModel, 'findByIdAndUpdate')
      .mockReturnValue({ exec: jest.fn().mockResolvedValue(guardado) } as any);

    expect(await service.put('plan-id', dto)).toEqual(guardado);
    expect(update).toHaveBeenCalledWith('plan-id', dto, {
      new: true,
      runValidators: true,
    });
  });

  it('rechaza un cuerpo vacío sin actualizar el plan', async () => {
    const update = jest.spyOn(planModel, 'findByIdAndUpdate');

    const resultado = await service.put('plan-id', {} as any);

    expect(resultado).toBeInstanceOf(Error);
    expect((resultado as Error).message).toContain('vacío');
    expect(update).not.toHaveBeenCalled();
  });
});

describe('PlanService.modificar', () => {
  const planModel = model<Plan>('PlanModificarTest', PlanSchema);
  const service = new PlanService(planModel as Model<Plan>);
  const consulta = <T>(valor: T) => ({ exec: jest.fn().mockResolvedValue(valor) }) as any;

  afterEach(() => jest.restoreAllMocks());

  it('con el estado actual, cambia solo los campos permitidos y solo si el plan sigue en ese estado', async () => {
    const modificado = { _id: 'plan-id', estado_plan_id: 'rechazada' };
    const update = jest.spyOn(planModel, 'findOneAndUpdate').mockReturnValue(consulta(modificado));

    const resultado = await service.modificar('plan-id', {
      estado_plan_id_actual: 'en-revision',
      estado_plan_id: 'rechazada',
      motivo_rechazo: 'No cumple.',
      descripcion: 'no se cambia',
    } as any);

    expect(resultado).toBe(modificado);
    expect(update).toHaveBeenCalledWith(
      { _id: 'plan-id', estado_plan_id: 'en-revision' },
      { $set: { estado_plan_id: 'rechazada', motivo_rechazo: 'No cumple.', fecha_modificacion: expect.any(Date) } },
      { new: true, runValidators: true },
    );
  });

  it('sin el estado actual, cambia sin condición', async () => {
    const update = jest.spyOn(planModel, 'findOneAndUpdate').mockReturnValue(consulta({ _id: 'plan-id' }));

    await service.modificar('plan-id', { nombre: 'Nuevo nombre' });

    expect(update.mock.calls[0][0]).toEqual({ _id: 'plan-id' });
    expect(update.mock.calls[0][1]).toEqual({ $set: { nombre: 'Nuevo nombre', fecha_modificacion: expect.any(Date) } });
  });

  it('responde conflicto si el plan ya cambió de estado', async () => {
    jest.spyOn(planModel, 'findOneAndUpdate').mockReturnValue(consulta(null));
    jest.spyOn(planModel, 'exists').mockReturnValue(consulta({ _id: 'plan-id' }));

    await expect(
      service.modificar('plan-id', { estado_plan_id_actual: 'en-revision', estado_plan_id: 'aprobada' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('responde no encontrado si el plan no existe', async () => {
    jest.spyOn(planModel, 'findOneAndUpdate').mockReturnValue(consulta(null));
    jest.spyOn(planModel, 'exists').mockReturnValue(consulta(null));

    await expect(service.modificar('plan-id', { nombre: 'x' })).rejects.toBeInstanceOf(NotFoundException);
  });

  it.each([
    ['sin campos que se puedan modificar', { descripcion: 'x', activo: false }],
    ['con un estado actual vacío', { estado_plan_id_actual: ' ', estado_plan_id: 'aprobada' }],
  ])('rechaza un cuerpo %s', async (_, cuerpo) => {
    const update = jest.spyOn(planModel, 'findOneAndUpdate');

    await expect(service.modificar('plan-id', cuerpo as any)).rejects.toBeInstanceOf(BadRequestException);
    expect(update).not.toHaveBeenCalled();
  });
});
