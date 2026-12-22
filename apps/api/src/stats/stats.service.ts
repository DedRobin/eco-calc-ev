import { Injectable } from "@nestjs/common";

@Injectable()
export class StatsService {
  // TODO: SQL-агрегации через PrismaService.$queryRaw с фильтром по автомобилю и периоду.
  // TODO: формулы — ARCHITECTURE.md, раздел 8; средний расход взвешенный по расстоянию:
  //       SUM(distance * consumption) / SUM(distance), не среднее арифметическое.
  // TODO: пустой период — нулевые агрегаты и пустой ряд.
  // TODO: ответ собирать в CarStatsDto: realRange, consumption, cost, summary.
}
