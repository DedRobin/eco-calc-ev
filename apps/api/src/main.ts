import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { NestExpressApplication } from "@nestjs/platform-express";
import { ValidationPipe } from "@nestjs/common";

const bootstrap = async () => {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // TODO: cookie-parser для refresh-cookie.
  // TODO: CORS — origin из WEB_ORIGIN, credentials: true.
  // TODO: глобальный ValidationPipe (whitelist, forbidNonWhitelisted, transform).
  // TODO: глобальный JwtAuthGuard через APP_GUARD (публичные маршруты — @Public).
  // TODO: rate limiting на /auth/* (@nestjs/throttler).

  app.setGlobalPrefix("api", {
    exclude: ["health/*splat"],
  });
  app.enableShutdownHooks();
  app.disable("x-powered-by");

  app.enableCors({
    origin: process.env.WEB_ORIGIN,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(process.env.PORT ?? 3001);
};

void bootstrap();
