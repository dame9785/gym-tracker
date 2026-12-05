'use client';

import { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Dumbbell, Plus, Search, X } from 'lucide-react';

import FormStyles from '@/components/forms/form.module.css';
import Button from '@/components/button/button';
import FormField from '@/components/ui/form-field';
import FormInput from '@/components/ui/form-input';
import FormSelect from '@/components/ui/form-select';
import FormTextarea from '@/components/ui/form-textarea';

import type { ExerciseViewModel } from '@/types/exercise-types';
import type { UpdateWorkoutExerciseDto } from '@/schemas/workout-schemas';

type Props = {
  index: number;
  exercise: UpdateWorkoutExerciseDto;
  exercises: ExerciseViewModel[];
  onUpdate: (index: number, field: keyof UpdateWorkoutExerciseDto, value: number | string) => void;
  onRemove: (index: number) => void;
  onMove?: (index: number, direction: -1 | 1) => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  disabled?: boolean;
  labels: {
    exercise: string;
    selectExercise: string;
    sets: string;
    reps: string;
    weight: string;
    seconds: string;
    note: string;
    remove: string;
  };
};

export default function WorkoutExerciseFields({
  index,
  exercise,
  exercises,
  onUpdate,
  onRemove,
  onMove,
  canMoveUp = false,
  canMoveDown = false,
  disabled = false,
  labels,
}: Props) {
  const selectedExercise = exercises.find((item) => item.id === exercise.exerciseId);
  const progressionMetric = selectedExercise?.progressionMetric;

  return (
    <div className={FormStyles.exerciseCard}>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
            {index + 1}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-text">{selectedExercise?.name ?? labels.selectExercise}</p>
            <p className="text-xs text-text-muted">
              {progressionMetric === 'TIME' ? 'Time-based exercise' : progressionMetric === 'REPS' ? 'Repetition-based exercise' : progressionMetric === 'WEIGHT' ? 'Weight-based exercise' : 'Choose an exercise'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {onMove && (
            <>
              <Button type="button" variant="ghost" size="sm" disabled={disabled || !canMoveUp} ariaLabel="Move exercise up" onClick={() => onMove(index, -1)} className="!px-2">
                <ChevronUp className="h-4 w-4" />
              </Button>
              <Button type="button" variant="ghost" size="sm" disabled={disabled || !canMoveDown} ariaLabel="Move exercise down" onClick={() => onMove(index, 1)} className="!px-2">
                <ChevronDown className="h-4 w-4" />
              </Button>
            </>
          )}
          <Button type="button" variant="ghost" size="sm" disabled={disabled} ariaLabel={labels.remove} onClick={() => onRemove(index)} className="!px-2 !text-danger">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField htmlFor={`exercise-${index}`} label={labels.exercise} required>
          <FormSelect id={`exercise-${index}`} value={exercise.exerciseId} onChange={(e) => onUpdate(index, 'exerciseId', Number(e.target.value))} disabled={disabled}>
            <option value={0} disabled>{labels.selectExercise}</option>
            {exercises.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </FormSelect>
        </FormField>

        <FormField htmlFor={`sets-${index}`} label={labels.sets}>
          <FormInput id={`sets-${index}`} type="number" min={0} value={exercise.sets} onChange={(e) => onUpdate(index, 'sets', Number(e.target.value))} disabled={disabled} />
        </FormField>

        {progressionMetric === 'WEIGHT' && (
          <>
            <FormField htmlFor={`reps-${index}`} label={labels.reps}>
              <FormInput id={`reps-${index}`} type="number" min={0} value={exercise.reps} onChange={(e) => onUpdate(index, 'reps', Number(e.target.value))} disabled={disabled} />
            </FormField>
            <FormField htmlFor={`weight-${index}`} label={labels.weight}>
              <FormInput id={`weight-${index}`} type="number" min={0} step="0.5" value={exercise.weight} onChange={(e) => onUpdate(index, 'weight', Number(e.target.value))} disabled={disabled} />
            </FormField>
          </>
        )}

        {progressionMetric === 'REPS' && (
          <FormField htmlFor={`reps-${index}`} label={labels.reps}>
            <FormInput id={`reps-${index}`} type="number" min={0} value={exercise.reps} onChange={(e) => onUpdate(index, 'reps', Number(e.target.value))} disabled={disabled} />
          </FormField>
        )}

        {progressionMetric === 'TIME' && (
          <FormField htmlFor={`seconds-${index}`} label={labels.seconds}>
            <FormInput id={`seconds-${index}`} type="number" min={0} value={exercise.seconds} onChange={(e) => onUpdate(index, 'seconds', Number(e.target.value))} disabled={disabled} />
          </FormField>
        )}
      </div>

      <div className="mt-4">
        <FormField htmlFor={`note-${index}`} label={labels.note}>
          <FormTextarea id={`note-${index}`} rows={2} value={exercise.note} onChange={(e) => onUpdate(index, 'note', e.target.value)} disabled={disabled} placeholder="Optional instructions or reminders..." />
        </FormField>
      </div>
    </div>
  );
}

type ExercisePickerProps = {
  exercises: ExerciseViewModel[];
  selectedExerciseIds: number[];
  onAdd: (exerciseIds: number[]) => void;
  disabled?: boolean;
};

export function WorkoutExercisePicker({ exercises, selectedExerciseIds, onAdd, disabled = false }: ExercisePickerProps) {
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const availableExercises = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return exercises.filter((exercise) => !selectedExerciseIds.includes(exercise.id) && (!query || [exercise.name, exercise.primaryMuscle, exercise.equipment ?? ''].some((value) => value.toLocaleLowerCase().includes(query))));
  }, [exercises, search, selectedExerciseIds]);

  const selectedExercises = exercises.filter((exercise) => selectedIds.includes(exercise.id));

  const toggleExercise = (id: number) => {
    setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  };

  const addSelected = () => {
    if (selectedIds.length === 0) return;
    onAdd(selectedIds);
    setSelectedIds([]);
    setSearch('');
    setIsOpen(false);
  };

  return (
    <div className="rounded-2xl border border-border bg-background/40 p-4 sm:p-5">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Dumbbell className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-text">Add exercises</h3>
          <p className="mt-1 text-sm text-text-muted">Search and select several exercises, then add them all at once.</p>
        </div>
        <span className="shrink-0 rounded-full bg-surface-secondary px-2.5 py-1 text-xs text-text-muted">{selectedExerciseIds.length} added</span>
      </div>

      {!isOpen ? (
        <Button type="button" variant="secondary" size="md" disabled={disabled || availableExercises.length === 0} onClick={() => setIsOpen(true)} className="w-full">
          <Plus className="h-4 w-4" /> Choose exercises
        </Button>
      ) : (
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <FormInput autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by exercise or muscle group..." className="!pl-10" disabled={disabled} />
          </div>

          <div className="max-h-72 space-y-1 overflow-y-auto rounded-xl border border-border p-2" role="group" aria-label="Available exercises">
            {availableExercises.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-text-muted">{exercises.length === selectedExerciseIds.length ? 'All exercises have been added.' : 'No exercises match your search.'}</p>
            ) : availableExercises.map((exercise) => {
              const selected = selectedIds.includes(exercise.id);
              return (
                <button
                  key={exercise.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => toggleExercise(exercise.id)}
                  aria-pressed={selected}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition ${selected ? 'bg-primary/10 text-primary' : 'text-text hover:bg-surface-hover'}`}
                >
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${selected ? 'border-primary bg-primary text-white' : 'border-border'}`}>
                    {selected && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{exercise.name}</span>
                    <span className="block truncate text-xs text-text-muted">{exercise.primaryMuscle}{exercise.equipment ? ` · ${exercise.equipment}` : ''}</span>
                  </span>
                  <span className="shrink-0 text-[11px] text-text-muted">{exercise.progressionMetric === 'TIME' ? 'Time' : exercise.progressionMetric === 'REPS' ? 'Reps' : 'Weight'}</span>
                </button>
              );
            })}
          </div>

          {selectedExercises.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedExercises.map((exercise) => (
                <button key={exercise.id} type="button" onClick={() => toggleExercise(exercise.id)} className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
                  {exercise.name}<X className="h-3 w-3" />
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" size="md" onClick={() => { setIsOpen(false); setSelectedIds([]); setSearch(''); }} disabled={disabled}>Cancel</Button>
            <Button type="button" variant="primary" size="md" onClick={addSelected} disabled={disabled || selectedIds.length === 0}>
              <Plus className="h-4 w-4" /> Add {selectedIds.length > 0 ? selectedIds.length : ''} {selectedIds.length === 1 ? 'exercise' : 'exercises'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
