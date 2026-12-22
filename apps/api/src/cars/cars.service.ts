import { Injectable } from "@nestjs/common";

@Injectable()
export class CarsService {
  // TODO: CRUD профилей через PrismaService.
  // TODO: каждый запрос фильтруется по userId из JWT — проверка владения в service,
  //       не в controller (ARCHITECTURE.md, разделы 4 и 11).
  // TODO: удаление автомобиля каскадно удаляет поездки.
}
