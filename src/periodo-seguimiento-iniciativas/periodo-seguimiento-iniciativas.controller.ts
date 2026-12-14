import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Res,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { FilterDto } from '../filters/dto/filter.dto';
import { PeriodoSeguimientoIniciativasDto } from './dto/periodo-seguimiento-iniciativas.dto';
import { PeriodoSeguimientoIniciativasService } from './periodo-seguimiento-iniciativas.service';

/**
 * Fechas de formulación de las iniciativas para proyectos de inversión en la colección
 * periodo_seguimiento, sin exigir vigencia. Solo las usa el mid (fechas de formulación).
 */
@ApiTags('periodo-seguimiento-iniciativas')
@Controller('periodo-seguimiento-iniciativas')
export class PeriodoSeguimientoIniciativasController {
  constructor(
    private readonly periodoSeguimientoService: PeriodoSeguimientoIniciativasService,
  ) {}

  @Post()
  async post(
    @Res() res,
    @Body() periodoSeguimientoDto: PeriodoSeguimientoIniciativasDto,
  ) {
    const periodoSeguimiento = await this.periodoSeguimientoService.post(
      periodoSeguimientoDto,
    );
    if (periodoSeguimiento instanceof Error) {
      return res.status(HttpStatus.OK).json({
        Data: null,
        Message: periodoSeguimiento.message,
        Status: '400',
        Success: false,
      });
    }
    return res.status(HttpStatus.OK).json({
      Data: periodoSeguimiento,
      Message: 'Registration successfull',
      Status: '201',
      Success: true,
    });
  }

  @Get()
  async getAll(@Res() res, @Query() filterDto: FilterDto) {
    const periodosSeguimiento =
      await this.periodoSeguimientoService.getAll(filterDto);
    return res.status(HttpStatus.OK).json({
      Data: periodosSeguimiento,
      Message: 'Request succesfull',
      Status: '200',
      Success: true,
    });
  }

  @Put('/:id')
  async put(
    @Res() res,
    @Param('id') id: string,
    @Body() periodoSeguimientoDto: PeriodoSeguimientoIniciativasDto,
  ) {
    const periodoSeguimiento = await this.periodoSeguimientoService.put(
      id,
      periodoSeguimientoDto,
    );
    if (periodoSeguimiento instanceof Error) {
      return res.status(HttpStatus.OK).json({
        Data: null,
        Message: periodoSeguimiento.message,
        Status: '400',
        Success: false,
      });
    }
    return res.status(HttpStatus.OK).json({
      Data: periodoSeguimiento,
      Message: 'Update successfull',
      Status: '200',
      Success: true,
    });
  }
}
