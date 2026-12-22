import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { CarsModule } from "./cars/cars.module";
import { TripsModule } from "./trips/trips.module";
import { StatsModule } from "./stats/stats.module";
import { SettingsModule } from "./settings/settings.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    CarsModule,
    TripsModule,
    StatsModule,
    SettingsModule,
  ],
  // TODO: providers — APP_GUARD (JwtAuthGuard), APP_PIPE (ValidationPipe), ThrottlerModule.
})
export class AppModule {}
