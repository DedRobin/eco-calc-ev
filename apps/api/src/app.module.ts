import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { AuthModule } from "./auth/auth.module";
import { CarsModule } from "./cars/cars.module";
import { HealthModule } from "./health/health.module";
import { PrismaModule } from "./prisma/prisma.module";
import { SettingsModule } from "./settings/settings.module";
import { StatsModule } from "./stats/stats.module";
import { TripsModule } from "./trips/trips.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    CarsModule,
    TripsModule,
    StatsModule,
    SettingsModule,
    HealthModule,
  ],
  // TODO: providers — APP_GUARD (JwtAuthGuard), APP_PIPE (ValidationPipe), ThrottlerModule.
})
export class AppModule {}
