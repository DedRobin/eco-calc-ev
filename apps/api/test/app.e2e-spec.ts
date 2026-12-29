import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { Server } from "http";
import request from "supertest";

import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

describe("App e2e", () => {
  let app: INestApplication<Server>;

  beforeAll(async () => {
    const prismaMock = { $queryRaw: jest.fn().mockResolvedValue([]) };
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = module.createNestApplication();
    app.setGlobalPrefix("api", { exclude: ["health/*splat"] });
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /health/live - should return 200", () => {
    const healthLiveUrl = "/health/live";

    return request(app.getHttpServer())
      .get(healthLiveUrl)
      .expect(200)
      .expect({ status: "ok" });
  });

  it("GET /health/ready - should return 200", () => {
    const healthReadyUrl = "/health/ready";

    return request(app.getHttpServer())
      .get(healthReadyUrl)
      .expect(200)
      .expect({ status: "ok" });
  });

  it("GET /api/cars - no JWT, should return 401", () => {
    const carsUrl = "/api/cars";

    return request(app.getHttpServer()).get(carsUrl).expect(401);
  });

  it("GET /api/cars - no '/api' prefix, return 404", () => {
    const carsUrl = "/cars";

    return request(app.getHttpServer()).get(carsUrl).expect(404);
  });

  it("POST /api/auth/login - invalid field in requestbody, validation pipe sould reject request and return 400", async () => {
    const loginUrl = "/api/auth/login";
    const invalidField = "email";
    const body = { [invalidField]: "a@b.c", password: "x" };

    const res = await request(app.getHttpServer())
      .post(loginUrl)
      .send(body)
      .expect(400);

    expect(res.text).toContain(`property ${invalidField} should not exist`);
  });
});
