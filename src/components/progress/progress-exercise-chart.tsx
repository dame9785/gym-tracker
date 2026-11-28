'use client';

import { useMemo } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import type { ExerciseProgressEntry } from '@/types/progress-type';

type ChartMetric = 'weight' | 'reps' | 'seconds';

type Props = {
  history: ExerciseProgressEntry[];
  metric: ChartMetric;
};

type ChartPoint = {
  sessionKey: string;
  dateLabel: string;
  value: number;
  setCount: number;
};

function formatDateLabel(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleString('en-US', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatValue(value: number): string {
  return value.toLocaleString('en-US', {
    maximumFractionDigits: 2,
  });
}

export default function ExerciseChart({ history, metric }: Props) {
  const data = useMemo<ChartPoint[]>(() => {
    const grouped = new Map<string, ExerciseProgressEntry[]>();

    // Group sets by workout session finish time.
    for (const entry of history) {
      const date = new Date(entry.loggedAt);

      if (Number.isNaN(date.getTime())) {
        continue;
      }

      const sessionKey = date.toISOString();
      const sessionEntries = grouped.get(sessionKey) ?? [];

      sessionEntries.push(entry);
      grouped.set(sessionKey, sessionEntries);
    }

    return Array.from(grouped.entries())
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .flatMap(([sessionKey, entries]) => {
        const values = entries.map((entry) => entry[metric]).filter((value): value is number => value !== null && Number.isFinite(value));

        if (values.length === 0) {
          return [];
        }

        return [
          {
            sessionKey,
            dateLabel: formatDateLabel(sessionKey),
            value: Math.max(...values),
            setCount: values.length,
          },
        ];
      });
  }, [history, metric]);

  const metricLabel = metric === 'weight' ? 'Weight' : metric === 'reps' ? 'Reps' : 'Time';

  const unit = metric === 'weight' ? 'kg' : metric === 'reps' ? 'reps' : 'sec';

  const maxValue = data.reduce((max, point) => Math.max(max, point.value), 0);

  if (data.length === 0) {
    return <div className="border-border bg-background/50 text-text-muted flex h-64 items-center justify-center rounded-xl border px-4 text-center text-sm">No training history available yet. Record a workout result to start tracking your progress.</div>;
  }

  return (
    <div className="border-border bg-background/50 mt-4 min-w-0 rounded-xl border p-3 sm:p-5">
      <div className="mb-3 flex flex-col items-start gap-2 min-[420px]:flex-row min-[420px]:items-start min-[420px]:justify-between sm:mb-4">
        <div>
          <p className="text-text text-sm font-medium">{metricLabel} per Workout Session</p>

          <p className="text-text-muted mt-1 text-xs">Each point shows the highest recorded value for that workout session.</p>
        </div>

        <div className="text-left min-[420px]:text-right">
          <p className="text-info text-lg font-bold">
            {formatValue(maxValue)} {unit}
          </p>

          <p className="text-text-muted text-xs">Best Session Result</p>
        </div>
      </div>

      <div className="h-56 w-full min-w-0 min-[420px]:h-60 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 4 }}>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />

            <XAxis dataKey="sessionKey" type="category" tickFormatter={(value: string) => formatDateLabel(value)} tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }} tickLine={false} axisLine={{ stroke: 'var(--color-border-hover)' }} minTickGap={14} interval="preserveStartEnd" />

            <YAxis domain={[0, (dataMax: number) => Math.max(dataMax, 1) * 1.15]} allowDecimals={metric === 'weight'} tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }} tickLine={false} axisLine={false} width={40} tickFormatter={(value: number) => formatValue(value)} />

            <Tooltip
              shared={false}
              cursor={{
                stroke: 'var(--color-text-muted)',
                strokeDasharray: '4 4',
              }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) {
                  return null;
                }

                const point = payload[0]?.payload as ChartPoint | undefined;

                if (!point) {
                  return null;
                }

                return (
                  <div className="border-border-hover bg-surface rounded-lg border px-4 py-3 shadow-xl">
                    <p className="text-text-muted text-xs">
                      {new Date(point.sessionKey).toLocaleString('en-US', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>

                    <p className="text-text mt-2 text-lg font-bold">
                      {formatValue(point.value)} {unit}
                    </p>

                    <p className="text-text-muted mt-1 text-xs">
                      {point.setCount} {point.setCount === 1 ? 'set recorded' : 'sets recorded'}
                    </p>
                  </div>
                );
              }}
            />

            <Line
              type="monotone"
              dataKey="value"
              name={metricLabel}
              stroke="var(--color-info)"
              strokeWidth={2.5}
              dot={{
                r: 7,
                fill: 'var(--color-info)',
                stroke: 'var(--color-surface)',
                strokeWidth: 2,
              }}
              activeDot={{
                r: 10,
                fill: 'var(--color-info)',
                stroke: 'var(--color-surface)',
                strokeWidth: 2,
              }}
              connectNulls
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="text-text-muted mt-3 text-xs leading-5">{data.length === 1 ? 'You have one recorded workout session. As you complete more workouts, your progress over time will appear here.' : `${data.length} workout sessions displayed from oldest to newest.`}</p>
    </div>
  );
}
