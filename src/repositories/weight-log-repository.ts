import type { Prisma } from '@prisma/client';

import { prisma } from '@/lib/prisma';
import type { AddWeightDto, UpdateWeightDto } from '@/schemas/weight-log.schemas';

// --------------------------------------------------
// Prisma result types
// --------------------------------------------------

type WeightLog = Prisma.WeightLogGetPayload<Record<string, never>>;

// --------------------------------------------------
// Repository
// --------------------------------------------------

export class WeightLogRepository {
  async getAll(userId: number, page: number, pageSize: number): Promise<WeightLog[]> {
    if (!Number.isSafeInteger(page) || page < 1) {
      throw new Error('Invalid page number.');
    }

    if (!Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100) {
      throw new Error('Invalid page size.');
    }

    const skip = (page - 1) * pageSize;

    if (!Number.isSafeInteger(skip)) {
      throw new Error('Invalid pagination offset.');
    }

    return prisma.weightLog.findMany({
      where: { userId },
      orderBy: [{ loggedAt: 'desc' }, { id: 'desc' }],
      skip,
      take: pageSize,
    });
  }

  async getTotalNumberOfLogs(userId: number): Promise<number> {
    return prisma.weightLog.count({ where: { userId } });
  }

  async firstLog(userId: number): Promise<WeightLog | null> {
    return prisma.weightLog.findFirst({
      where: { userId },
      orderBy: [{ loggedAt: 'asc' }, { id: 'asc' }],
    });
  }

  async delete(id: number, userId: number): Promise<WeightLog | null> {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.weightLog.findFirst({
        where: { id, userId },
      });

      if (!existing) {
        return null;
      }

      const deleted = await tx.weightLog.delete({
        where: { id: existing.id },
      });

      // Keep the profile's current weight synchronized with the newest remaining log.
      const latestLog = await tx.weightLog.findFirst({
        where: { userId },
        orderBy: [{ loggedAt: 'desc' }, { id: 'desc' }],
        select: { weight: true },
      });

      if (latestLog) {
        await tx.user.update({
          where: { id: userId },
          data: { bodyWeight: latestLog.weight },
        });
      }

      return deleted;
    });
  }

  async lastLog(userId: number): Promise<WeightLog | null> {
    return prisma.weightLog.findFirst({
      where: { userId },
      orderBy: [{ loggedAt: 'desc' }, { id: 'desc' }],
    });
  }

  async create(dto: AddWeightDto, userId: number): Promise<WeightLog> {
    return prisma.$transaction(async (tx) => {
      const createdLog = await tx.weightLog.create({
        data: {
          userId,
          weight: dto.weight,
          note: dto.note,
        },
      });

      await tx.user.update({
        where: { id: userId },
        data: { bodyWeight: dto.weight },
      });

      return createdLog;
    });
  }

  async update(logWeightId: number, userId: number, dto: UpdateWeightDto): Promise<WeightLog | null> {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.weightLog.findFirst({
        where: { id: logWeightId, userId },
      });

      if (!existing) {
        return null;
      }

      const updatedLog = await tx.weightLog.update({
        where: { id: existing.id },
        data: {
          weight: dto.weight,
          note: dto.note,
        },
      });

      // Only the newest log determines the current profile weight.
      const latestLog = await tx.weightLog.findFirst({
        where: { userId },
        orderBy: [{ loggedAt: 'desc' }, { id: 'desc' }],
        select: { weight: true },
      });

      if (latestLog) {
        await tx.user.update({
          where: { id: userId },
          data: { bodyWeight: latestLog.weight },
        });
      }

      return updatedLog;
    });
  }

  async getById(id: number, userId: number): Promise<WeightLog | null> {
    return prisma.weightLog.findFirst({
      where: { id, userId },
    });
  }
}
