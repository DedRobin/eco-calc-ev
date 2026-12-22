import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(_context: ExecutionContext): boolean {
    // TODO: маршруты с @Public пропускать без проверки.
    // TODO: извлечь Bearer access-токен из Authorization, проверить подпись и срок (@nestjs/jwt).
    // TODO: положить userId из payload в request; при отсутствии/невалидном токене — 401.
    throw new Error("TODO: JwtAuthGuard");
  }
}
