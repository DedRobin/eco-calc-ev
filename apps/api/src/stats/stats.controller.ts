import { Controller, Get, Param, Query } from "@nestjs/common";

import { StatsService } from "./stats.service";

@Controller("cars/:carId/stats")
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get()
  getStats(
    @Param("carId") _carId: string,
    @Query("from") _from?: string,
    @Query("to") _to?: string,
  ) {
    // TODO: агрегаты за период; без from/to — весь журнал; ответ CarStatsDto.
    throw new Error("TODO: GET /cars/:carId/stats");
  }
}
