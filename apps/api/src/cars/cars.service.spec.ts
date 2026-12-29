import { NotFoundException } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { Prisma } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { CarsService } from "./cars.service";

type PrismaMock = {
  car: {
    findFirst: jest.Mock;
    findMany: jest.Mock;
    create: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
  };
};

const createPrismaMock = (): PrismaMock => ({
  car: {
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
});

describe("CarsService", () => {
  let service: CarsService;
  let prisma: PrismaMock;
  const mockCar = { id: "car-1", userId: "user-1", name: "Tesla" };
  const updatedCarName = "New car name";

  beforeEach(async () => {
    prisma = createPrismaMock();

    const module = await Test.createTestingModule({
      providers: [CarsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(CarsService);
  });

  it("findOne throw NotFoundException if no car", async () => {
    prisma.car.findFirst.mockResolvedValue(null);

    await expect(
      service.findOne(mockCar.id, mockCar.userId),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prisma.car.findFirst).toHaveBeenCalledWith({
      where: { id: mockCar.id, userId: mockCar.userId },
    });
  });

  it("findOne returns car", async () => {
    prisma.car.findFirst.mockResolvedValue(mockCar);

    await expect(service.findOne(mockCar.id, mockCar.userId)).resolves.toEqual(
      mockCar,
    );
    expect(prisma.car.findFirst).toHaveBeenCalledWith({
      where: { id: mockCar.id, userId: mockCar.userId },
    });
  });

  it("update converts P2025 to NotFound", async () => {
    prisma.car.update.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("Not found", {
        code: "P2025",
        clientVersion: "6.19.3",
      }),
    );

    await expect(
      service.update(mockCar.id, mockCar.userId, { name: updatedCarName }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prisma.car.update).toHaveBeenCalledWith({
      where: { id: mockCar.id, userId: mockCar.userId },
      data: { name: updatedCarName },
    });
  });
});
