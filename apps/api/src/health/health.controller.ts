import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";

import { Public } from "../auth/decorators/public.decorator";
import { PrismaService } from "../prisma/prisma.service";

@Public()
@Controller("health")
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("live")
  getHealthLive() {
    return { status: "ok" };
  }

  @Get("ready")
  async getHealthReady() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: "ok" };
    } catch {
      throw new ServiceUnavailableException();
    }
  }
}
