'use client';

import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Dumbbell, Repeat2, TrendingUp, Weight, Trophy } from 'lucide-react';

import Button from '@/components/button/button';
import FormField from '@/components/ui/form-field';
import FormSelect from '@/components/ui/form-select';
import type { ExerciseProgress as ExerciseProgressType } from '@/types/progress-type';

import ExerciseChart from './progress-exercise-chart';

type ChartMetric = 'weight' | 'reps' | 'seconds';

type Props = {
  exerciseProgress: ExerciseProgressType[];
  metric: ChartMetric;
};

export default function ExerciseProgress({ exerciseProgress, metric }: Props) {
  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(exerciseProgress[0]?.exerciseId ?? null);
  const [chartMetric, setChartMetric] = useState<ChartMetric>(metric);

  const selectedExercise = exerciseProgress.find((exercise) => exercise.exerciseId === selectedExerciseId);

  const progressionMetric = selectedExercise?.progressionMetric;

  const isWeightExercise = progressionMetric === 'WEIGHT';
  const isRepsExercise = progressionMetric === 'REPS';
  const isTimeExercise = progressionMetric === 'TIME';

  const activeChartMetric: ChartMetric = isTimeExercise ? 'seconds' : isRepsExercise ? 'reps' : chartMetric;

  const history = useMemo(() => [...(selectedExercise?.history ?? [])].sort((a, b) => new Date(a.loggedAt).getTime() - new Date(b.loggedAt).getTime()), [selectedExercise]);

  const current = history.at(-1);

  // Separate history by progression metric.
  const weightHistory = history.filter((entry) => entry.weight !== null);
  const repsHistory = history.filter((entry) => entry.reps !== null);
  const secondsHistory = history.filter((entry) => entry.seconds !== null);

  // Weight statistics.
  const firstWeight = weightHistory[0]?.weight ?? null;
  const currentWeight = weightHistory.at(-1)?.weight ?? null;

  const weightChange = firstWeight !== null && currentWeight !== null ? currentWeight - firstWeight : null;

  const bestWeight = Math.max(0, ...weightHistory.map((entry) => entry.weight!));

  // Repetition statistics.
  const firstReps = repsHistory[0]?.reps ?? null;
  const currentReps = repsHistory.at(-1)?.reps ?? null;

  const repsChange = firstReps !== null && currentReps !== null ? currentReps - firstReps : null;

  const bestReps = Math.max(0, ...repsHistory.map((entry) => entry.reps!));

  // Time statistics.
  const firstSeconds = secondsHistory[0]?.seconds ?? null;
  const currentSeconds = secondsHistory.at(-1)?.seconds ?? null;

  const secondsChange = firstSeconds !== null && currentSeconds !== null ? currentSeconds - firstSeconds : null;

  const bestSeconds = Math.max(0, ...secondsHistory.map((entry) => entry.seconds!));

  const trainingDays = new Set(history.map((entry) => new Date(entry.loggedAt).toLocaleDateString('en-US'))).size;

  const bestWeightEntry = weightHistory.find((entry) => entry.weight === bestWeight);
  const bestRepsEntry = repsHistory.find((entry) => entry.reps === bestReps);
  const bestSecondsEntry = secondsHistory.find((entry) => entry.seconds === bestSeconds);

  // Track new personal records.
  const { newWeightRecords, newRepsRecords, newSecondsRecords } = history.reduce(
    (records, entry) => {
      if (entry.weight !== null && records.highestWeight !== null && entry.weight > records.highestWeight) {
        records.newWeightRecords.add(entry);
      }

      if (entry.reps !== null && records.highestReps !== null && entry.reps > records.highestReps) {
        records.newRepsRecords.add(entry);
      }

      if (entry.seconds !== null && records.highestSeconds !== null && entry.seconds > records.highestSeconds) {
        records.newSecondsRecords.add(entry);
      }

      if (entry.weight !== null) {
        records.highestWeight = records.highestWeight === null ? entry.weight : Math.max(records.highestWeight, entry.weight);
      }

      if (entry.reps !== null) {
        records.highestReps = records.highestReps === null ? entry.reps : Math.max(records.highestReps, entry.reps);
      }

      if (entry.seconds !== null) {
        records.highestSeconds = records.highestSeconds === null ? entry.seconds : Math.max(records.highestSeconds, entry.seconds);
      }

      return records;
    },
    {
      highestWeight: null as number | null,
      highestReps: null as number | null,
      highestSeconds: null as number | null,
      newWeightRecords: new Set<(typeof history)[number]>(),
      newRepsRecords: new Set<(typeof history)[number]>(),
      newSecondsRecords: new Set<(typeof history)[number]>(),
    },
  );

  // Select the relevant progression values.
  const firstValue = isWeightExercise ? firstWeight : isRepsExercise ? firstReps : firstSeconds;
  const currentValue = isWeightExercise ? currentWeight : isRepsExercise ? currentReps : currentSeconds;

  const progressionChange = isWeightExercise ? weightChange : isRepsExercise ? repsChange : secondsChange;

  const progressionUnit = isWeightExercise ? 'kg' : isRepsExercise ? 'reps' : 'seconds';

  const progressionLabel = isWeightExercise ? 'Weight Progress' : isRepsExercise ? 'Repetition Progress' : 'Time Progress';

  const progressionPercent = firstValue !== null && firstValue > 0 && progressionChange !== null ? (progressionChange / firstValue) * 100 : null;

  return (
    <section className="border-border from-surface to-background mb-8 rounded-2xl border bg-linear-to-br p-4 sm:mb-10 sm:p-6">
      <header className="flex items-start gap-3 sm:items-center">
        <div className="bg-primary/10 text-primary flex h-11 w-11 items-center justify-center rounded-xl">
          <Dumbbell className="h-5 w-5" />
        </div>

        <div>
          <h2 className="text-text text-lg font-semibold sm:text-xl">Training Progress</h2>
          <p className="text-text-muted mt-1 text-sm leading-5">Track your performance and see how it improves over time.</p>
        </div>
      </header>

      {exerciseProgress.length > 0 ? (
        <>
          <div className="mt-5 sm:mt-6 sm:max-w-md">
            <FormField htmlFor="progress-exercise" label="Select Exercise">
              <FormSelect
                id="progress-exercise"
                value={selectedExerciseId ?? ''}
                onChange={(event) => {
                  const nextId = Number(event.target.value);
                  const nextExercise = exerciseProgress.find((exercise) => exercise.exerciseId === nextId);

                  setSelectedExerciseId(nextId);

                  if (nextExercise?.progressionMetric === 'TIME') {
                    setChartMetric('seconds');
                  } else if (nextExercise?.progressionMetric === 'REPS') {
                    setChartMetric('reps');
                  } else {
                    setChartMetric('weight');
                  }
                }}
              >
                {exerciseProgress.map((exercise) => (
                  <option key={exercise.exerciseId} value={exercise.exerciseId}>
                    {exercise.exerciseName}
                  </option>
                ))}
              </FormSelect>
            </FormField>
          </div>

          {selectedExercise && (
            <>
              {history.length > 0 ? (
                <>
                  {/* Statistics */}
                  <div className="mt-4 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:mt-5 sm:grid-cols-3 sm:gap-4">
                    {isWeightExercise && (
                      <>
                        <StatCard label="Latest Weight" value={`${currentWeight ?? '—'} kg`} detail={current?.reps !== null && current?.reps !== undefined ? `${current.reps} reps` : 'No reps recorded'} icon={<Weight className="h-4 w-4" />} />

                        <StatCard label="Best Weight" value={`${bestWeight > 0 ? bestWeight : '—'} kg`} detail={bestWeightEntry ? `Achieved ${new Date(bestWeightEntry.loggedAt).toLocaleDateString('en-US')}` : 'No record yet'} icon={<Trophy className="h-4 w-4" />} />

                        <StatCard label="Most Reps" value={bestReps > 0 ? String(bestReps) : '—'} detail={bestRepsEntry ? `Achieved ${new Date(bestRepsEntry.loggedAt).toLocaleDateString('en-US')}` : 'No record yet'} icon={<Repeat2 className="h-4 w-4" />} />
                      </>
                    )}

                    {isRepsExercise && (
                      <>
                        <StatCard label="Latest Reps" value={currentReps !== null ? String(currentReps) : '—'} detail="Most recently recorded repetitions" icon={<Repeat2 className="h-4 w-4" />} />

                        <StatCard label="Personal Rep Record" value={bestReps > 0 ? String(bestReps) : '—'} detail={bestRepsEntry ? `Achieved ${new Date(bestRepsEntry.loggedAt).toLocaleDateString('en-US')}` : 'No record yet'} icon={<Trophy className="h-4 w-4" />} />

                        <StatCard label="Training Days" value={String(trainingDays)} detail="Days with recorded training" icon={<Dumbbell className="h-4 w-4" />} />
                      </>
                    )}

                    {isTimeExercise && (
                      <>
                        <StatCard label="Latest Time" value={`${currentSeconds ?? '—'} sec`} detail="Most recently recorded time" icon={<Weight className="h-4 w-4" />} />

                        <StatCard label="Personal Time Record" value={`${bestSeconds > 0 ? bestSeconds : '—'} sec`} detail={bestSecondsEntry ? `Achieved ${new Date(bestSecondsEntry.loggedAt).toLocaleDateString('en-US')}` : 'No record yet'} icon={<Trophy className="h-4 w-4" />} />

                        <StatCard label="Training Days" value={String(trainingDays)} detail="Days with recorded training" icon={<Dumbbell className="h-4 w-4" />} />
                      </>
                    )}
                  </div>

                  {/* Progress since first entry */}
                  {firstValue !== null && currentValue !== null && progressionChange !== null && (
                    <div className="border-border bg-surface/50 mt-4 rounded-xl border p-3 sm:p-4">
                      <div className="text-text-secondary flex items-center gap-2">
                        {progressionChange > 0 ? <ArrowUpRight className="text-success h-4 w-4" /> : progressionChange < 0 ? <ArrowDownRight className="text-danger h-4 w-4" /> : <TrendingUp className="text-text-muted h-4 w-4" />}

                        <h3 className="text-sm leading-5 font-medium">{progressionLabel} Since First Entry</h3>
                      </div>

                      <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <p className={`text-2xl font-bold ${progressionChange > 0 ? 'text-success' : progressionChange < 0 ? 'text-danger' : 'text-text'}`}>
                          {progressionChange > 0 ? '+' : ''}
                          {progressionChange.toLocaleString('en-US')} {progressionUnit}
                        </p>

                        {progressionPercent !== null && (
                          <p className="text-text-secondary text-sm leading-5">
                            ({progressionPercent > 0 ? '+' : ''}
                            {progressionPercent.toLocaleString('en-US', { maximumFractionDigits: 1 })}%)
                          </p>
                        )}
                      </div>

                      <p className="text-text-muted mt-2 text-xs">
                        First: {firstValue} {progressionUnit} · Latest: {currentValue} {progressionUnit}
                      </p>
                    </div>
                  )}

                  {/* Chart */}
                  <div className="mt-6 min-w-0 sm:mt-8">
                    <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
                      <div>
                        <h3 className="text-text text-lg font-semibold">Progress Over Time</h3>
                        <p className="text-text-muted mt-1 text-sm leading-5">{isTimeExercise ? 'Track your duration over time.' : isRepsExercise ? 'Track your repetitions over time.' : 'Choose which metric you want to track in the chart.'}</p>
                      </div>

                      <div className="border-border bg-background flex w-full rounded-xl border p-1 sm:w-fit" role="group" aria-label="Select chart metric">
                        {isTimeExercise ? (
                          <span className="bg-info/15 text-info rounded-lg px-4 py-2 text-sm">Time (seconds)</span>
                        ) : isRepsExercise ? (
                          <span className="bg-info/15 text-info rounded-lg px-4 py-2 text-sm">Reps</span>
                        ) : (
                          <>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setChartMetric('weight')}
                              ariaPressed={activeChartMetric === 'weight'}
                              className={`min-w-0 flex-1 rounded-lg px-2 py-2 text-sm transition sm:flex-none sm:px-4 ${activeChartMetric === 'weight' ? 'bg-info/15 text-info' : 'text-text-secondary hover:text-text'}`}
                            >
                              Weight (kg)
                            </Button>

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setChartMetric('reps')}
                              ariaPressed={activeChartMetric === 'reps'}
                              className={`min-w-0 flex-1 rounded-lg px-2 py-2 text-sm transition sm:flex-none sm:px-4 ${activeChartMetric === 'reps' ? 'bg-info/15 text-info' : 'text-text-secondary hover:text-text'}`}
                            >
                              Reps
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    <ExerciseChart history={history} metric={activeChartMetric} />
                  </div>

                  {/* Training history */}
                  <div className="mt-7 min-w-0 sm:mt-8">
                    <div className="mb-4 sm:mb-5">
                      <h3 className="text-text text-lg font-semibold">Training History</h3>
                      <p className="text-text-muted mt-1 text-sm leading-5">Your results and sets for each training day.</p>
                    </div>

                    <div className="mb-4 grid grid-cols-2 gap-2 sm:mb-5 sm:gap-3">
                      <div className="border-border bg-surface/50 min-w-0 rounded-xl border p-3 sm:p-4">
                        <p className="text-text-secondary text-xs sm:text-sm">Training Days</p>
                        <p className="text-text mt-2 text-xl font-bold tabular-nums sm:text-2xl">{trainingDays}</p>
                      </div>

                      <div className="border-border bg-surface/50 min-w-0 rounded-xl border p-3 sm:p-4">
                        <p className="text-text-secondary text-xs sm:text-sm">Total Sets</p>
                        <p className="text-primary mt-2 text-xl font-bold tabular-nums sm:text-2xl">{history.length}</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {Array.from(
                        history.reduce((groups, entry) => {
                          const dateKey = new Date(entry.loggedAt).toLocaleDateString('en-CA');

                          const existing = groups.get(dateKey) ?? [];
                          existing.push(entry);
                          groups.set(dateKey, existing);

                          return groups;
                        }, new Map<string, typeof history>()),
                      )
                        .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
                        .map(([dateKey, entries]) => (
                          <div key={dateKey} className="border-border hover:border-border-hover overflow-hidden rounded-2xl border transition-colors">
                            <div className="border-border bg-surface/70 flex flex-col items-start gap-3 border-b px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
                              <div>
                                <h4 className="text-text text-sm leading-5 font-semibold sm:text-base">
                                  {new Date(`${dateKey}T12:00:00`).toLocaleDateString('en-US', {
                                    weekday: 'short',
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                  })}
                                </h4>

                                <p className="text-text-muted mt-1 text-xs">
                                  {entries.length} {entries.length === 1 ? 'set recorded' : 'sets recorded'}
                                </p>
                              </div>

                              <span className="border-primary/20 bg-primary/10 text-primary inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold sm:text-sm">
                                <Repeat2 className="h-4 w-4" />
                                {entries.length} sets
                              </span>
                            </div>

                            <div className="divide-border/70 divide-y">
                              {entries.map((entry, index) => {
                                const isWeightRecord = newWeightRecords.has(entry);
                                const isRepsRecord = newRepsRecords.has(entry);
                                const isSecondsRecord = newSecondsRecords.has(entry);

                                const result = isWeightExercise ? `${entry.weight ?? '—'} kg × ${entry.reps ?? '—'} reps` : isRepsExercise ? `${entry.reps ?? '—'} reps` : `${entry.seconds ?? '—'} seconds`;

                                return (
                                  <div key={`${entry.loggedAt}-${index}`} className="hover:bg-surface-hover/20 flex flex-col gap-2 px-3 py-3 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-5 sm:py-4">
                                    <div className="flex min-w-0 items-center gap-3">
                                      <div className="border-border bg-surface-secondary/80 text-text-secondary flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-sm font-semibold">{index + 1}</div>

                                      <div className="min-w-0">
                                        <p className="text-text text-sm leading-5 font-semibold sm:text-base">{result}</p>
                                        <p className="text-text-muted mt-1 text-xs">Set {index + 1}</p>
                                      </div>
                                    </div>

                                    <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                                      {isTimeExercise && isSecondsRecord && <RecordBadge label="Time Record" />}
                                      {isWeightExercise && isWeightRecord && <RecordBadge label="Weight Record" />}
                                      {(isWeightExercise || isRepsExercise) && isRepsRecord && <RecordBadge label="Reps Record" variant="green" />}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </>
              ) : (
                <p className="border-border bg-surface/50 text-text-secondary mt-5 rounded-xl border p-4 text-sm">No results have been recorded for this exercise yet.</p>
              )}
            </>
          )}
        </>
      ) : (
        <p className="border-border bg-surface/50 text-text-secondary mt-6 rounded-xl border p-4 text-sm">No training history available yet. Complete a workout and record your results to start tracking your progress.</p>
      )}
    </section>
  );
}

function RecordBadge({ label, variant = 'purple' }: { label: string; variant?: 'purple' | 'green' }) {
  const colors = variant === 'green' ? 'bg-success/10 text-success' : 'bg-info/10 text-info';

  return (
    <span className={`rounded-md px-2 py-1 text-xs font-medium ${colors}`}>
      <Trophy className="mr-1 inline h-3 w-3" />
      {label}
    </span>
  );
}

function StatCard({ label, value, detail, icon }: { label: string; value: string; detail: string; icon: React.ReactNode }) {
  return (
    <div className="border-border bg-surface/50 min-w-0 rounded-xl border p-3 sm:p-4">
      <div className="text-text-muted flex min-w-0 items-start gap-2">
        {icon}
        <p className="min-w-0 text-xs leading-4 font-medium tracking-wide uppercase">{label}</p>
      </div>

      <p className="text-text mt-2 text-xl font-bold tabular-nums sm:mt-3 sm:text-2xl">{value}</p>
      <p className="text-text-muted mt-1 text-xs leading-5">{detail}</p>
    </div>
  );
}
