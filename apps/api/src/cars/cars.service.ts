import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { CreateCarDto } from "./dto/create-car.dto";
import { UpdateCarDto } from "./dto/update-car.dto";

@Injectable()
export class CarsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string) {
    return await this.prisma.car.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string, userId: string) {
    const car = await this.prisma.car.findFirst({ where: { id, userId } });

    if (!car) throw new NotFoundException("Car not found");

    return car;
  }

  async create(userId: string, dto: CreateCarDto) {
    return await this.prisma.car.create({ data: { ...dto, userId } });
  }

  async update(id: string, userId: string, dto: UpdateCarDto) {
    try {
      return await this.prisma.car.update({
        where: { id, userId },
        data: { ...dto },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new NotFoundException("This car not found");
      }

      throw error;
    }
  }

  async remove(id: string, userId: string) {
    try {
      return await this.prisma.car.delete({ where: { id, userId } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new NotFoundException("This car not found");
      }

      throw error;
    }
  }
}
