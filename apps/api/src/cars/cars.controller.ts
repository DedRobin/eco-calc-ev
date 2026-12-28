import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common";

import { CarsService } from "./cars.service";
import { CreateCarDto } from "./dto/create-car.dto";
import { UpdateCarDto } from "./dto/update-car.dto";

@Controller("cars")
export class CarsController {
  constructor(private readonly carsService: CarsService) {}

  @Get()
  findAll() {
    // TODO: список профилей текущего пользователя (userId из JWT).
    throw new Error("TODO: GET /cars");
  }

  @Post()
  create(@Body() _dto: CreateCarDto) {
    // TODO: создать профиль для текущего пользователя.
    throw new Error("TODO: POST /cars");
  }

  @Get(":id")
  findOne(@Param("id") _id: string) {
    // TODO: профиль с проверкой владения.
    throw new Error("TODO: GET /cars/:id");
  }

  @Patch(":id")
  update(@Param("id") _id: string, @Body() _dto: UpdateCarDto) {
    // TODO: редактирование с проверкой владения.
    throw new Error("TODO: PATCH /cars/:id");
  }

  @Delete(":id")
  remove(@Param("id") _id: string) {
    // TODO: удаление профиля и его поездок, с проверкой владения.
    throw new Error("TODO: DELETE /cars/:id");
  }
}
