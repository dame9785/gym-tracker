import { ProgressRepository } from '@/repositories/progress-repository';

import type { ExerciseProgress, ProgressApiResponse } from '@/types/progress-type';

export default class ProgressService {
  private readonly progressRepository = new ProgressRepository();

  async getProgress(userId: number): Promise<ProgressApiResponse> {
    const [weightProgress, exerciseSessions] = await Promise.all([this.progressRepository.getWeightProgress(userId), this.progressRepository.getExerciseProgress(userId)]);

    const exerciseMap = new Map<number, ExerciseProgress>();

    for (const session of exerciseSessions) {
      if (session.finishedAt === null) {
        continue;
      }

      const loggedAt = session.finishedAt.toISOString();

      for (const sessionExercise of session.exercises) {
        const exerciseId = sessionExercise.workoutExercise.exerciseId;

        let exerciseProgress = exerciseMap.get(exerciseId);

        if (!exerciseProgress) {
          exerciseProgress = {
            exerciseId,
            exerciseName: sessionExercise.exerciseName,
            equipment: sessionExercise.exerciseEquipment,
            progressionMetric: sessionExercise.progressionMetric,
            history: [],
          };

          exerciseMap.set(exerciseId, exerciseProgress);
        }

        for (const set of sessionExercise.sets) {
          switch (sessionExercise.progressionMetric) {
            case 'WEIGHT':
              if (set.actualWeight !== null && set.actualReps !== null) {
                exerciseProgress.history.push({
                  weight: set.actualWeight,
                  reps: set.actualReps,
                  seconds: null,
                  loggedAt,
                });
              }
              break;

            case 'REPS':
              if (set.actualReps !== null) {
                exerciseProgress.history.push({
                  weight: null,
                  reps: set.actualReps,
                  seconds: null,
                  loggedAt,
                });
              }
              break;

            case 'TIME':
              if (set.actualSeconds !== null) {
                exerciseProgress.history.push({
                  weight: null,
                  reps: null,
                  seconds: set.actualSeconds,
                  loggedAt,
                });
              }
              break;
          }
        }
      }
    }

    return {
      weightProgress,
      exerciseProgress: Array.from(exerciseMap.values()),
    };
  }
}
