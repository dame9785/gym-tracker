'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import FormStyles from '@/components/forms/form.module.css';

import type { ExerciseViewModel } from '@/types/exercise-types';
import type { WorkoutViewModel } from '@/types/workout-types';

import WorkoutExerciseFields, { WorkoutExercisePicker } from '@/components/forms/workout/workout-exercise-fields';

import { updateWorkoutSchema, type UpdateWorkoutDto } from '@/schemas/workout-schemas';

import { updateWorkoutAction } from '@/actions/workout-actions';

import Button from '@/components/button/button';
import FormField from '@/components/ui/form-field';
import FormInput from '@/components/ui/form-input';
import FormTextarea from '@/components/ui/form-textarea';

type Props = {
  workout: WorkoutViewModel;
  exericses: ExerciseViewModel[];
};

export default function EditWorkoutForm({ workout, exericses }: Props) {
  const router = useRouter();

  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState<UpdateWorkoutDto>({
    name: workout.name,
    description: workout.description ?? '',
    workoutExercises: workout.workoutExercises.map((exercise) => ({
      exerciseId: exercise.exerciseId,
      sets: exercise.sets,
      reps: exercise.reps,
      weight: exercise.weight ?? 0,
      seconds: exercise.seconds,
      note: exercise.note ?? '',
    })),
  });

  const updateExercise = (index: number, field: keyof UpdateWorkoutDto['workoutExercises'][number], value: number | string) => {
    setFormData((prev) => {
      const updated = [...prev.workoutExercises];
      const current = updated[index];

      if (!current) return prev;

      updated[index] = { ...current, [field]: value } as UpdateWorkoutDto['workoutExercises'][number];

      return { ...prev, workoutExercises: updated };
    });
  };

  const removeExercise = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      workoutExercises: prev.workoutExercises.filter((_, i) => i !== index),
    }));
  };

  const addExercises = (exerciseIds: number[]) => {
    setFormData((prev) => {
      const existingIds = new Set(prev.workoutExercises.map((exercise) => exercise.exerciseId));
      const newExercises = exerciseIds
        .filter((id) => !existingIds.has(id))
        .map((exerciseId) => ({
          exerciseId,
          sets: 3,
          reps: 10,
          weight: 0,
          seconds: 30,
          note: '',
        }));

      return { ...prev, workoutExercises: [...prev.workoutExercises, ...newExercises] };
    });
  };

  const moveExercise = (index: number, direction: -1 | 1) => {
    setFormData((prev) => {
      const targetIndex = index + direction;

      if (targetIndex < 0 || targetIndex >= prev.workoutExercises.length) return prev;

      const workoutExercises = [...prev.workoutExercises];
      [workoutExercises[index], workoutExercises[targetIndex]] = [workoutExercises[targetIndex]!, workoutExercises[index]!];

      return { ...prev, workoutExercises };
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    setErrors({});

    const validation = updateWorkoutSchema.safeParse(formData);

    if (!validation.success) {
      setErrors(validation.error.flatten().fieldErrors as Record<string, string[]>);
      toast.error('Please check the workout details.');
      setIsSaving(false);
      return;
    }

    try {
      const response = await updateWorkoutAction(workout.id, validation.data);

      if (!response.success) {
        if (response.errors) {
          setErrors(Object.fromEntries(Object.entries(response.errors).filter((entry): entry is [string, string[]] => entry[1] !== undefined)));
        }

        toast.error(response.message);
        return;
      }

      toast.success(response.message);
      router.push('/workout');
    } catch (error) {
      console.error('Failed to update workout:', error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={FormStyles.formContainer}>
      <form onSubmit={handleSubmit} className={`${FormStyles.form} mx-auto`}>
        <div className={FormStyles.formGroup}>
          <FormField htmlFor="name" label="Workout name" required error={errors.name?.[0]}>
            <FormInput
              required
              id="name"
              name="name"
              type="text"
              placeholder="e.g. Push Day"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              disabled={isSaving}
              aria-invalid={!!errors.name?.length}
            />
          </FormField>
        </div>

        <div className={FormStyles.formGroup}>
          <FormField htmlFor="description" label="Description" error={errors.description?.[0]}>
            <FormTextarea
              id="description"
              name="description"
              rows={3}
              placeholder="Focus on shoulders, chest..."
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              disabled={isSaving}
              aria-invalid={!!errors.description?.length}
            />
          </FormField>
        </div>

        <section className={FormStyles.exerciseSection} aria-labelledby="workout-exercises-heading">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 id="workout-exercises-heading" className={FormStyles.sectionTitle + ' !mb-1'}>Exercises</h2>
              <p className="text-sm text-text-muted">Add exercises or adjust the ones already in this workout.</p>
            </div>
            <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
              {formData.workoutExercises.length} selected
            </span>
          </div>

          {formData.workoutExercises.length === 0 ? (
            <div className="mb-4 rounded-xl border border-dashed border-border px-4 py-8 text-center">
              <p className="font-medium text-text">No exercises in this workout</p>
              <p className="mt-1 text-sm text-text-muted">Choose exercises below to build your workout.</p>
            </div>
          ) : (
            <div className="mb-5 space-y-3">
              {formData.workoutExercises.map((exercise, index) => (
                <WorkoutExerciseFields
                  key={exercise.exerciseId}
                  index={index}
                  exercise={exercise}
                  exercises={exericses}
                  onUpdate={updateExercise}
                  onRemove={removeExercise}
                  onMove={moveExercise}
                  canMoveUp={index > 0}
                  canMoveDown={index < formData.workoutExercises.length - 1}
                  disabled={isSaving}
                  labels={{
                    exercise: 'Exercise',
                    selectExercise: 'Select exercise',
                    sets: 'Sets',
                    reps: 'Reps',
                    weight: 'Weight (kg)',
                    seconds: 'Seconds',
                    note: 'Note',
                    remove: 'Remove exercise',
                  }}
                />
              ))}
            </div>
          )}

          <WorkoutExercisePicker
            exercises={exericses}
            selectedExerciseIds={formData.workoutExercises.map((exercise) => exercise.exerciseId)}
            onAdd={addExercises}
            disabled={isSaving}
          />
          {errors.workoutExercises?.[0] && <p className="mt-2 text-sm text-danger">{errors.workoutExercises[0]}</p>}
        </section>

        <Button type="submit" variant="primary" size="md" loading={isSaving} disabled={formData.workoutExercises.length === 0}>
          Update workout
        </Button>
      </form>
    </div>
  );
}
