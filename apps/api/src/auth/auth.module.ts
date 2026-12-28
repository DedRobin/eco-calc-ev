import { Module } from "@nestjs/common";

import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";

// TODO: JwtModule.registerAsync — secret из ConfigService, TTL access-токена.
@Module({
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
