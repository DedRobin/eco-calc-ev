import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { CreateTripDto } from "./dto/create-trip.dto";
import { UpdateTripDto } from "./dto/update-trip.dto";

@Injectable()
export class TripsService {
  // TODO: сортировка журнала по tripDate, новые сверху; пагинация.

  constructor(private readonly prisma: PrismaService) {}

  async findAll(carId: string, userId: string, from?: string, to?: string) {
    const car = await this.prisma.car.findFirst({
      where: { id: carId, userId },
    });

    if (!car) throw new NotFoundException("Car is not found");

    const tripDate = {
      ...(from ? { gte: new Date(from) } : {}),
      ...(to ? { lte: new Date(to) } : {}),
    };

    return await this.prisma.trip.findMany({
      where: {
        carId,
        ...(from || to ? { tripDate } : {}),
      },
      orderBy: { tripDate: "desc" },
    });
  }

  async create(carId: string, userId: string, dto: CreateTripDto) {
    const car = await this.prisma.car.findFirst({
      where: { id: carId, userId },
    });

    if (!car) throw new NotFoundException("Car is not found");

    return await this.prisma.trip.create({
      data: {
        carId,
        tripDate: new Date(dto.tripDate),
        distanceKm: dto.distanceKm,
        consumptionKwhPer100Km: dto.consumptionKwhPer100Km,
      },
    });
  }

  async update(id: string, userId: string, dto: UpdateTripDto) {
    const tripDate = dto.tripDate ? { tripDate: new Date(dto.tripDate) } : {};

    try {
      return await this.prisma.trip.update({
        where: { id, car: { userId } },
        data: {
          ...dto,
          ...tripDate,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new NotFoundException("This trip not found");
      }

      throw error;
    }
  }

  async remove(id: string, userId: string) {
    try {
      return await this.prisma.trip.delete({ where: { id, car: { userId } } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new NotFoundException("This trip not found");
      }

      throw error;
    }
  }
}
