import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FilterDto } from '../filters/dto/filter.dto';
import { FiltersService } from '../filters/filters.service';
import { PeriodoSeguimientoIniciativasDto } from './dto/periodo-seguimiento-iniciativas.dto';
import { PeriodoSeguimientoIniciativas } from './schemas/periodo-seguimiento-iniciativas.schema';

@Injectable()
export class PeriodoSeguimientoIniciativasService {
  constructor(
    @InjectModel(PeriodoSeguimientoIniciativas.name)
    private readonly periodoSeguimientoModel: Model<PeriodoSeguimientoIniciativas>,
  ) {}

  /** Crea el registro activo, con la fecha de creación y de modificación del servidor. */
  async post(
    periodoSeguimientoDto: PeriodoSeguimientoIniciativasDto,
  ): Promise<PeriodoSeguimientoIniciativas | Error> {
    try {
      const periodoSeguimiento = new this.periodoSeguimientoModel(
        periodoSeguimientoDto,
      );
      periodoSeguimiento.nueva_estructura = true;
      periodoSeguimiento.fecha_creacion = new Date();
      periodoSeguimiento.fecha_modificacion = new Date();
      periodoSeguimiento.activo = true;
      return await periodoSeguimiento.save();
    } catch (error) {
      return error;
    }
  }

  async getAll(filterDto: FilterDto): Promise<PeriodoSeguimientoIniciativas[]> {
    const filtersService = new FiltersService(filterDto);
    return this.periodoSeguimientoModel
      .find(
        filtersService.getQuery(),
        filtersService.getFields(),
        filtersService.getLimitAndOffset(),
      )
      .sort(filtersService.getSortBy())
      .exec();
  }

  /**
   * Reemplaza los campos del registro con los enviados, que deben ser el registro completo: se
   * valida entero. La fecha de modificación es la del servidor.
   */
  async put(
    id: string,
    periodoSeguimientoDto: PeriodoSeguimientoIniciativasDto,
  ): Promise<PeriodoSeguimientoIniciativas | Error> {
    try {
      periodoSeguimientoDto.fecha_modificacion = new Date();
      await this.periodoSeguimientoModel.validate(periodoSeguimientoDto);
      return await this.periodoSeguimientoModel
        .findByIdAndUpdate(id, periodoSeguimientoDto, { new: true })
        .exec();
    } catch (error) {
      return error;
    }
  }
}
