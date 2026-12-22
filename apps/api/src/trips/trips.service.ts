import { Injectable } from "@nestjs/common";

@Injectable()
export class TripsService {
  // TODO: CRUD поездок через PrismaService.
  // TODO: доступ к поездке проверяется через владение автомобилем (userId из JWT).
  // TODO: сортировка журнала по tripDate, новые сверху; пагинация.
}
