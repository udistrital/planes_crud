import {
    BadRequestException,
    ConflictException,
    ConsoleLogger,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { FilterQuery, Model } from "mongoose";
import { InjectModel } from "@nestjs/mongoose";

import { Plan } from "./schemas/plan.schema";
import { PlanDto } from "./dto/plan.dto";
import { CAMPOS_MODIFICABLES, CambiosPlanDto } from './dto/cambios-plan.dto';

import { soloCampos } from '../comun/campos';
import { FilterDto } from '../filters/dto/filter.dto';
import { FiltersService } from '../filters/filters.service';

@Injectable()
export class PlanService {

    constructor(@InjectModel(Plan.name) private readonly planModel: Model<Plan>) {

    }

    async post(planDto: PlanDto): Promise<Plan> {
        try {
            const plan = new this.planModel(planDto);
            plan.fecha_creacion = new Date();
            plan.fecha_modificacion = new Date();
            plan.activo = true;
            await this.planModel.validate(plan);
            return plan.save();
        } catch (error) {
            return error;
        }
    }

    async getAll(filterDto: FilterDto): Promise<Plan[]> {
        const filtersService = new FiltersService(filterDto);
        return await this.planModel.find(filtersService.getQuery(), filtersService.getFields(), filtersService.getLimitAndOffset())
            .sort(filtersService.getSortBy())
            .exec();
    }

    async getById(id: string): Promise<Plan> {
        try {
            return await this.planModel.findById(id).exec();
        } catch (error) {
            return null;
        };

    }

    async put(id: string, planDto: PlanDto): Promise<Plan | Error> {
        try {
            if (!planDto || Object.keys(planDto).length === 0) {
                throw new Error('El cuerpo del plan está vacío');
            }
            planDto.fecha_modificacion = new Date();
            const plan = new this.planModel(planDto);
            await plan.validate();
            return await this.planModel.findByIdAndUpdate(id, planDto, {
                new: true,
                runValidators: true,
            }).exec();
        } catch (error) {
            return error;
        }

    }

    /**
     * Cambia solo los campos enviados (CAMPOS_MODIFICABLES) en una sola operación atómica, sin
     * reenviar el plan completo. Con estado_plan_id_actual, cambia solo si el plan sigue en ese
     * estado: dos cambios de estado simultáneos no se pisan, el segundo responde 409.
     */
    async modificar(id: string, dto: CambiosPlanDto): Promise<Plan> {
        const cambios = soloCampos(dto, CAMPOS_MODIFICABLES);
        if (Object.keys(cambios).length === 0) {
            throw new BadRequestException('No se envió ningún campo para modificar.');
        }
        const condicion: FilterQuery<Plan> = { _id: id };
        const estadoActual = dto?.estado_plan_id_actual;
        if (estadoActual !== undefined) {
            if (typeof estadoActual !== 'string' || estadoActual.trim() === '') {
                throw new BadRequestException('estado_plan_id_actual debe ser el id de un estado.');
            }
            condicion.estado_plan_id = estadoActual;
        }

        const modificado = await this.planModel
            .findOneAndUpdate(
                condicion,
                { $set: { ...cambios, fecha_modificacion: new Date() } },
                { new: true, runValidators: true },
            )
            .exec();
        if (modificado) {
            return modificado;
        }
        if (!(await this.planModel.exists({ _id: id }).exec())) {
            throw new NotFoundException(`No existe el plan ${id}.`);
        }
        throw new ConflictException('El estado del plan cambió desde que se consultó.');
    }

    async delete(id: string): Promise<any> {
        try {
            return await this.planModel.findByIdAndDelete(id).exec();
        } catch (error) {
            return null;
        }

    }
}
