import type { Prisma, ProgressionMetric } from '@prisma/client';

import { prisma } from '@/lib/prisma';

import type { AddWorkoutDto, UpdateWorkoutDto } from '@/schemas/workout-schemas';

const workoutExerciseInclude = {
  exercise: {
    include: {
      muscles: {
        include: {
          muscleGroup: true,
        },
      },
    },
  },
} satisfies Prisma.WorkoutExerciseInclude;

const workoutWithExercisesInclude = {
  exercises: {
    where: {
      archivedAt: null,
    },
    include: workoutExerciseInclude,
    orderBy: {
      order: 'asc',
    },
  },
} satisfies Prisma.WorkoutInclude;

type WorkoutWithExercises = Prisma.WorkoutGetPayload<{
  include: typeof workoutWithExercisesInclude;
}>;

type WorkoutWithExistingExercises = Prisma.WorkoutGetPayload<{
  select: {
    id: true;
    exercises: {
      where: {
        archivedAt: null;
      };
      orderBy: {
        order: 'asc';
      };
    };
  };
}>;

export class WorkoutRepository {
  /**
   * Only persist values relevant to the exercise's progression metric.
   */
  private normalizeExerciseValues(
    metric: ProgressionMetric,
    exercise: {
      reps: number;
      weight: number;
      seconds: number;
    },
  ) {
    switch (metric) {
      case 'WEIGHT':
        return {
          reps: exercise.reps,
          weight: exercise.weight,
          seconds: null,
        };

      case 'REPS':
        return {
          reps: exercise.reps,
          weight: null,
          seconds: null,
        };

      case 'TIME':
        return {
          reps: null,
          weight: null,
          seconds: exercise.seconds,
        };
    }
  }

  async create(dto: AddWorkoutDto, userId: number): Promise<WorkoutWithExercises> {
    return prisma.$transaction(async (tx) => {
      const exerciseIds = dto.workoutExercises.map((exercise) => exercise.exerciseId);

      if (new Set(exerciseIds).size !== exerciseIds.length) {
        throw new Error('Duplicate exercises are not allowed.');
      }

      const uniqueExerciseIds = [...new Set(exerciseIds)];

      const ownedExercises = await tx.exercise.findMany({
        where: {
          id: {
            in: uniqueExerciseIds,
          },
          userId,
          archivedAt: null,
        },
        select: {
          id: true,
          progressionMetric: true,
        },
      });

      if (ownedExercises.length !== uniqueExerciseIds.length) {
        throw new Error('One or more exercises are invalid or archived.');
      }

      const exerciseMetricMap = new Map(ownedExercises.map((exercise) => [exercise.id, exercise.progressionMetric]));

      const workout = await tx.workout.create({
        data: {
          userId,
          name: dto.name,
          description: dto.description,
        },
      });

      let order = 1;

      for (const exercise of dto.workoutExercises) {
        const progressionMetric = exerciseMetricMap.get(exercise.exerciseId);

        if (!progressionMetric) {
          throw new Error('Could not find progression metric for exercise.');
        }

        const normalizedValues = this.normalizeExerciseValues(progressionMetric, exercise);

        await tx.workoutExercise.create({
          data: {
            workoutId: workout.id,
            exerciseId: exercise.exerciseId,
            sets: exercise.sets,
            ...normalizedValues,
            note: exercise.note,
            order,
          },
        });

        order++;
      }

      return tx.workout.findUniqueOrThrow({
        where: {
          id: workout.id,
        },
        include: workoutWithExercisesInclude,
      });
    });
  }

  async getAll(userId: number, page: number, pageSize: number): Promise<WorkoutWithExercises[]> {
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

    return prisma.workout.findMany({
      where: {
        userId,
        archivedAt: null,
      },
      include: workoutWithExercisesInclude,
      orderBy: {
        createdAt: 'asc',
      },
      skip,
      take: pageSize,
    });
  }

  async update(id: number, dto: UpdateWorkoutDto, userId: number): Promise<WorkoutWithExercises | null> {
    return prisma.$transaction(async (tx) => {
      const exerciseIds = dto.workoutExercises.map((exercise) => exercise.exerciseId);

      if (new Set(exerciseIds).size !== exerciseIds.length) {
        throw new Error('Duplicate exercises are not allowed.');
      }

      const workout: WorkoutWithExistingExercises | null = await tx.workout.findFirst({
        where: {
          id,
          userId,
          archivedAt: null,
        },
        select: {
          id: true,
          exercises: {
            where: {
              archivedAt: null,
            },
            orderBy: {
              order: 'asc',
            },
          },
        },
      });

      if (!workout) {
        return null;
      }

      const existingExercises = workout.exercises;
      const existingExerciseIds = new Set(existingExercises.map((exercise) => exercise.exerciseId));

      const uniqueExerciseIds = [...new Set(exerciseIds)];

      // Fetch all requested exercises.
      // Existing exercises may be archived, but must still belong to the user.
      const ownedExercises = await tx.exercise.findMany({
        where: {
          id: {
            in: uniqueExerciseIds,
          },
          userId,
        },
        select: {
          id: true,
          progressionMetric: true,
          archivedAt: true,
        },
      });

      if (ownedExercises.length !== uniqueExerciseIds.length) {
        throw new Error('One or more exercises are invalid.');
      }

      const exerciseMetricMap = new Map(ownedExercises.map((exercise) => [exercise.id, exercise.progressionMetric]));

      // Newly added exercises must be active.
      // Existing exercises can remain even if they have been archived.
      const unavailableNewExercises = ownedExercises.filter((exercise) => !existingExerciseIds.has(exercise.id) && exercise.archivedAt !== null);

      if (unavailableNewExercises.length > 0) {
        throw new Error('One or more exercises are invalid or archived.');
      }

      await tx.workout.update({
        where: {
          id,
          userId,
          archivedAt: null,
        },
        data: {
          name: dto.name,
          description: dto.description,
        },
      });

      const retainedIds = new Set<number>();

      let order = 1;

      for (const exercise of dto.workoutExercises) {
        const progressionMetric = exerciseMetricMap.get(exercise.exerciseId);

        if (!progressionMetric) {
          throw new Error('Could not find progression metric for exercise.');
        }

        const normalizedValues = this.normalizeExerciseValues(progressionMetric, exercise);

        const existing = existingExercises.find((item) => item.exerciseId === exercise.exerciseId);

        if (existing) {
          retainedIds.add(existing.id);

          await tx.workoutExercise.update({
            where: {
              id: existing.id,
              workoutId: id,
            },
            data: {
              sets: exercise.sets,
              ...normalizedValues,
              note: exercise.note,
              order,
            },
          });
        } else {
          await tx.workoutExercise.create({
            data: {
              workoutId: id,
              exerciseId: exercise.exerciseId,
              sets: exercise.sets,
              ...normalizedValues,
              note: exercise.note,
              order,
            },
          });
        }

        order++;
      }

      // Archive exercises that were removed from the workout.
      const removedExerciseIds = existingExercises.filter((exercise) => !retainedIds.has(exercise.id)).map((exercise) => exercise.id);

      if (removedExerciseIds.length > 0) {
        await tx.workoutExercise.updateMany({
          where: {
            id: {
              in: removedExerciseIds,
            },
            workoutId: id,
            archivedAt: null,
          },
          data: {
            archivedAt: new Date(),
          },
        });
      }

      return tx.workout.findFirst({
        where: {
          id,
          userId,
          archivedAt: null,
        },
        include: workoutWithExercisesInclude,
      });
    });
  }

  async getById(id: number, userId: number): Promise<WorkoutWithExercises | null> {
    return prisma.workout.findFirst({
      where: {
        id,
        userId,
        archivedAt: null,
      },
      include: workoutWithExercisesInclude,
    });
  }

  async delete(id: number, userId: number): Promise<void> {
    await prisma.workout.updateMany({
      where: {
        id,
        userId,
        archivedAt: null,
      },
      data: {
        archivedAt: new Date(),
      },
    });
  }

  async getTotalNumberOfWorkouts(userId: number): Promise<number> {
    return prisma.workout.count({
      where: {
        userId,
        archivedAt: null,
      },
    });
  }
}
