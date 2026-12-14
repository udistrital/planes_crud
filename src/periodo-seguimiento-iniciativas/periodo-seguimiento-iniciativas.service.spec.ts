import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { PeriodoSeguimientoIniciativasService } from './periodo-seguimiento-iniciativas.service';
import { PeriodoSeguimientoIniciativas } from './schemas/periodo-seguimiento-iniciativas.schema';

describe('PeriodoSeguimientoIniciativasService', () => {
  let service: PeriodoSeguimientoIniciativasService;
  let find: jest.Mock;
  let sort: jest.Mock;
  let validate: jest.Mock;
  let findByIdAndUpdate: jest.Mock;

  beforeEach(async () => {
    sort = jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue([]) });
    find = jest.fn().mockReturnValue({ sort });
    validate = jest.fn().mockResolvedValue(undefined);
    findByIdAndUpdate = jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: 'p1', activo: false }),
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PeriodoSeguimientoIniciativasService,
        {
          provide: getModelToken(PeriodoSeguimientoIniciativas.name),
          useValue: { find, validate, findByIdAndUpdate },
        },
      ],
    }).compile();

    service = module.get<PeriodoSeguimientoIniciativasService>(
      PeriodoSeguimientoIniciativasService,
    );
  });

  it('lista con los filtros genéricos, como los pide el mid', async () => {
    await service.getAll({
      query: 'tipo_seguimiento_id:6b08ffbe542b3dbdf40538cd,activo:true',
      sortby: 'fecha_modificacion',
      order: 'desc',
    } as any);

    expect(find).toHaveBeenCalledWith(
      { tipo_seguimiento_id: '6b08ffbe542b3dbdf40538cd', activo: 'true' },
      {},
      { skip: 0 },
    );
    expect(sort).toHaveBeenCalledWith([['fecha_modificacion', -1]]);
  });

  it('actualiza el registro completo con la fecha de modificación del servidor', async () => {
    const registro = {
      _id: 'p1',
      activo: false,
      unidades_interes: '[]',
    } as any;

    const actualizado = await service.put('p1', registro);

    expect(registro.fecha_modificacion).toBeInstanceOf(Date);
    expect(validate).toHaveBeenCalledWith(registro);
    expect(findByIdAndUpdate).toHaveBeenCalledWith('p1', registro, {
      new: true,
    });
    expect(actualizado).toEqual({ _id: 'p1', activo: false });
  });

  it('responde el error si el registro no pasa la validación', async () => {
    validate.mockRejectedValue(new Error('unidades_interes es obligatorio'));

    const respuesta = await service.put('p1', { _id: 'p1' } as any);

    expect(respuesta).toBeInstanceOf(Error);
    expect(findByIdAndUpdate).not.toHaveBeenCalled();
  });
});
