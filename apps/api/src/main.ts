import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

const bootstrap = async () => {
  const app = await NestFactory.create(AppModule);

  // TODO: cookie-parser для refresh-cookie.
  // TODO: CORS — origin из WEB_ORIGIN, credentials: true.
  // TODO: глобальный ValidationPipe (whitelist, forbidNonWhitelisted, transform).
  // TODO: глобальный JwtAuthGuard через APP_GUARD (публичные маршруты — @Public).
  // TODO: rate limiting на /auth/* (@nestjs/throttler).

  await app.listen(process.env.PORT ?? 3001);
};

void bootstrap();
