import { MuscleRole } from '@prisma/client';
import type { Prisma } from '@prisma/client';

import { prisma } from '@/lib/prisma';

import type { RegisterExericseDto, UpdateExericseDto } from '@/schemas/exercise-schema';

const exerciseWithMusclesInclude = {
  muscles: {
    include: {
      muscleGroup: true,
    },
  },
} as const;

type ExerciseWithMuscles = Prisma.ExerciseGetPayload<{
  include: typeof exerciseWithMusclesInclude;
}>;

type MuscleInput = {
  primaryMuscle: string;
  secondaryMuscles: string[];
};

type MuscleRelation = {
  name: string;
  role: MuscleRole;
};

export class ExerciseRepository {
  async getAllExersise(userId: number): Promise<ExerciseWithMuscles[]> {
    return prisma.exercise.findMany({
      where: {
        userId,
        archivedAt: null,
      },
      include: exerciseWithMusclesInclude,
      orderBy: {
        id: 'desc',
      },
    });
  }

  async register(dto: RegisterExericseDto, userId: number, slug: string): Promise<ExerciseWithMuscles> {
    const muscleRelations = this.buildMuscleRelations({
      primaryMuscle: dto.primaryMuscle,
      secondaryMuscles: dto.secondaryMuscles,
    });

    return prisma.exercise.create({
      data: {
        slug,
        name: dto.name,
        equipment: dto.equipment || null,
        progressionMetric: dto.progressionMetric,
        imagePath: dto.imagePath ?? null,
        description: dto.description,
        instructions: dto.instructions,
        techniqueTips: dto.techniqueTips || null,
        userId,
        muscles: {
          create: muscleRelations.map(({ name, role }) => ({
            role,
            muscleGroup: {
              connectOrCreate: {
                where: {
                  name,
                },
                create: {
                  name,
                },
              },
            },
          })),
        },
      },
      include: exerciseWithMusclesInclude,
    });
  }

  async delete(id: number, userId: number): Promise<void> {
    await prisma.$transaction(async (tx): Promise<void> => {
      const archivedAt = new Date();

      const result = await tx.exercise.updateMany({
        where: {
          id,
          userId,
          archivedAt: null,
        },
        data: {
          archivedAt,
        },
      });

      if (result.count === 0) {
        throw new Error('Exercise not found or already archived.');
      }

      await tx.workoutExercise.updateMany({
        where: {
          exerciseId: id,
          archivedAt: null,
          workout: {
            userId,
          },
        },
        data: {
          archivedAt,
        },
      });
    });
  }

  async update(id: number, dto: UpdateExericseDto, userId: number, slug?: string): Promise<void> {
    await prisma.$transaction(async (tx): Promise<void> => {
      const existing = await tx.exercise.findFirst({
        where: {
          id,
          userId,
          archivedAt: null,
        },
        include: exerciseWithMusclesInclude,
      });

      if (!existing) {
        throw new Error('Exercise not found or unauthorized.');
      }

      const musclesChanged = dto.primaryMuscle !== undefined || dto.secondaryMuscles !== undefined;

      const data: Prisma.ExerciseUpdateInput = {
        ...(slug !== undefined && { slug }),
        ...(dto.name !== undefined && {
          name: dto.name,
        }),
        ...(dto.equipment !== undefined && {
          equipment: dto.equipment || null,
        }),
        ...(dto.progressionMetric !== undefined && {
          progressionMetric: dto.progressionMetric,
        }),
        ...(dto.imagePath !== undefined && {
          imagePath: dto.imagePath,
        }),
        ...(dto.description !== undefined && {
          description: dto.description,
        }),
        ...(dto.instructions !== undefined && {
          instructions: dto.instructions,
        }),
        ...(dto.techniqueTips !== undefined && {
          techniqueTips: dto.techniqueTips || null,
        }),
      };

      await tx.exercise.update({
        where: {
          id,
          userId,
          archivedAt: null,
        },
        data,
      });

      if (musclesChanged) {
        const primaryMuscle = dto.primaryMuscle ?? existing.muscles.find((muscle) => muscle.role === MuscleRole.PRIMARY)?.muscleGroup.name;

        if (!primaryMuscle) {
          throw new Error('A primary muscle group is required.');
        }

        const secondaryMuscles = dto.secondaryMuscles ?? existing.muscles.filter((muscle) => muscle.role === MuscleRole.SECONDARY).map((muscle) => muscle.muscleGroup.name);

        const relations = this.buildMuscleRelations({
          primaryMuscle,
          secondaryMuscles,
        });

        await tx.exerciseMuscle.deleteMany({
          where: {
            exerciseId: id,
          },
        });

        for (const relation of relations) {
          const muscleGroup = await tx.muscleGroup.upsert({
            where: {
              name: relation.name,
            },
            create: {
              name: relation.name,
            },
            update: {},
          });

          await tx.exerciseMuscle.create({
            data: {
              exerciseId: id,
              muscleGroupId: muscleGroup.id,
              role: relation.role,
            },
          });
        }
      }
    });
  }

  async getById(id: number, userId: number): Promise<ExerciseWithMuscles | null> {
    return prisma.exercise.findFirst({
      where: {
        id,
        userId,
        archivedAt: null,
      },
      include: exerciseWithMusclesInclude,
    });
  }

  async isSlugTaken(slug: string, excludeId?: number): Promise<boolean> {
    const existing = await prisma.exercise.findFirst({
      where: {
        slug,
        ...(excludeId !== undefined && { id: { not: excludeId } }),
      },
      select: { id: true },
    });

    return existing !== null;
  }

  async getBySlug(slug: string, userId: number): Promise<ExerciseWithMuscles | null> {
    return prisma.exercise.findFirst({
      where: {
        slug,
        userId,
        archivedAt: null,
      },
      include: exerciseWithMusclesInclude,
    });
  }

  private buildMuscleRelations(input: MuscleInput): MuscleRelation[] {
    const primaryMuscle = input.primaryMuscle.trim();

    if (!primaryMuscle) {
      throw new Error('A primary muscle group is required.');
    }

    const normalizedSecondary = input.secondaryMuscles.map((name) => name.trim());

    if (normalizedSecondary.some((name) => !name)) {
      throw new Error('Muscle group names cannot be empty.');
    }

    const uniqueSecondary = [...new Map(normalizedSecondary.map((name) => [name.toLowerCase(), name])).values()].filter((name) => name.toLowerCase() !== primaryMuscle.toLowerCase());

    return [
      {
        name: primaryMuscle,
        role: MuscleRole.PRIMARY,
      },
      ...uniqueSecondary.map((name) => ({
        name,
        role: MuscleRole.SECONDARY,
      })),
    ];
  }
}
