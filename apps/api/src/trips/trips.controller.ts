import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";

import { CreateTripDto } from "./dto/create-trip.dto";
import { UpdateTripDto } from "./dto/update-trip.dto";
import { TripsService } from "./trips.service";

@Controller()
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  @Get("cars/:carId/trips")
  findAll(
    @Param("carId") _carId: string,
    @Query("from") _from?: string,
    @Query("to") _to?: string,
  ) {
    // TODO: журнал поездок автомобиля с пагинацией и фильтром по датам.
    throw new Error("TODO: GET /cars/:carId/trips");
  }

  @Post("cars/:carId/trips")
  create(@Param("carId") _carId: string, @Body() _dto: CreateTripDto) {
    // TODO: добавить поездку к автомобилю текущего пользователя.
    throw new Error("TODO: POST /cars/:carId/trips");
  }

  @Patch("trips/:id")
  update(@Param("id") _id: string, @Body() _dto: UpdateTripDto) {
    // TODO: редактирование поездки с проверкой владения через автомобиль.
    throw new Error("TODO: PATCH /trips/:id");
  }

  @Delete("trips/:id")
  remove(@Param("id") _id: string) {
    // TODO: удаление поездки с проверкой владения через автомобиль.
    throw new Error("TODO: DELETE /trips/:id");
  }
}
