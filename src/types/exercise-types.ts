import type { ProgressionMetric } from '@prisma/client';

export interface ExerciseViewModel {
  id: number;
  name: string;
  slug: string | null;
  primaryMuscle: string;
  secondaryMuscles: string[];
  equipment: string | null;
  imagePath: string | null;
  description: string;
  instructions: string;
  techniqueTips: string | null;
  progressionMetric: ProgressionMetric;
}

export interface WorkoutExerciseViewModel {
  exerciseId: number;
  name: string;
  sets: number;
  reps: number;
  order: number;
  weight: number | null;
  seconds: number;
  progressionMetric: ProgressionMetric;
}

export interface WorkoutSessionExerciseViewModel {
  id: number;
  exerciseId: number;
  workoutExerciseId: number;
  name: string;
  primaryMuscle: string;
  secondaryMuscles: string[];
  equipment: string | null;
  description: string;
  instructions: string;
  techniqueTips: string | null;
  order: number;
  note: string | null;
  sets: WorkoutSessionSetViewModel[];
}

export interface WorkoutSessionSetViewModel {
  id: number;
  setNumber: number;
  targetReps: number;
  targetWeight: number | null;
  actualReps: number | null;
  actualWeight: number | null;
  actualSeconds: number | null;
  targetSeconds: number | null;
  completed: boolean;
}
