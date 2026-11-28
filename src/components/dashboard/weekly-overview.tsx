'use client';

import { useState, useSyncExternalStore } from 'react';
import { Dumbbell, Moon } from 'lucide-react';
import { getISOWeek } from 'date-fns';

import type { WeeklyWorkoutViewModel } from '@/types/workout-types';

import { WORKOUT_STATUS_CONFIG } from '@/components/shared/workout-status';
import Button from '@/components/button/button';
import SelectedWorkout from './selected-workout';
import Modal from '@/components/modal/modal';
import WorkoutDayCard from './workout-day-card';

interface WeeklyOverviewProps {
  workouts: WeeklyWorkoutViewModel[];
}

const week = [
  { name: 'Måndag', short: 'Mån', mobile: 'M' },
  { name: 'Tisdag', short: 'Tis', mobile: 'T' },
  { name: 'Onsdag', short: 'Ons', mobile: 'O' },
  { name: 'Torsdag', short: 'Tor', mobile: 'T' },
  { name: 'Fredag', short: 'Fre', mobile: 'F' },
  { name: 'Lördag', short: 'Lör', mobile: 'L' },
  { name: 'Söndag', short: 'Sön', mobile: 'S' },
];

const plannedStatus = {
  label: 'Planned',
  badgeClassName: 'bg-info/10 text-info',
  icon: <Dumbbell className="text-info h-3.5 w-3.5" />,
};

function getTodayIndex() {
  const day = new Date().getDay();
  return day === 0 ? 6 : day - 1;
}

const subscribe = () => () => {};

const getServerTodayIndex = () => null;

export default function WeeklyOverview({ workouts }: WeeklyOverviewProps) {
  const [selectedWorkout, setSelectedWorkout] = useState<WeeklyWorkoutViewModel>();

  const todayIndex = useSyncExternalStore(subscribe, getTodayIndex, getServerTodayIndex);

  const [manualSelectedDayIndex, setManualSelectedDayIndex] = useState<number | null>(null);

  const selectedDayIndex = manualSelectedDayIndex ?? todayIndex ?? 0;

  const weekNumber = getISOWeek(new Date());

  const getWorkoutForDay = (day: string) => {
    return workouts.find(
      (workout) =>
        new Date(workout.date).toLocaleDateString('sv-SE', {
          weekday: 'long',
        }) === day.toLowerCase(),
    );
  };

  const getDayIndicator = (workout?: WeeklyWorkoutViewModel) => {
    if (!workout) {
      return <Moon className="text-text-muted h-3.5 w-3.5" />;
    }

    if (!workout.status) {
      return plannedStatus.icon;
    }

    return WORKOUT_STATUS_CONFIG[workout.status].icon;
  };

  const getWorkoutStatus = (workout: WeeklyWorkoutViewModel) => {
    return workout.status ? WORKOUT_STATUS_CONFIG[workout.status] : plannedStatus;
  };

  const selectedDay = week[selectedDayIndex];
  const selectedDayWorkout = getWorkoutForDay(selectedDay.name);

  return (
    <section className="min-w-0">
      <h3 className="mb-4 px-1 text-xl font-semibold sm:mb-6 sm:px-2.5 sm:text-2xl">
        Overview of the week number <span className="text-primary">({weekNumber})</span>
      </h3>

      {/* Mobile and tablet view */}
      <div className="mt-5 lg:hidden">
        {/* Week selector */}
        <div className="mb-4 grid min-w-0 grid-cols-7 gap-1 min-[360px]:gap-1.5 sm:gap-2">
          {week.map((day, index) => {
            const workout = getWorkoutForDay(day.name);
            const isSelected = selectedDayIndex === index;
            const isToday = todayIndex === index;

            return (
              <Button
                key={day.name}
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setManualSelectedDayIndex(index)}
                ariaLabel={`${day.name}${isToday ? ', today' : ''}`}
                ariaPressed={isSelected}
                className={`!flex !w-full !min-w-0 !flex-col !items-center !justify-center !gap-1 !rounded-lg !border !px-0 !py-2 transition-all duration-200 min-[360px]:!rounded-xl min-[360px]:!py-3 ${
                  isSelected ? '!border-primary !bg-primary/15 !text-primary !shadow-lg !shadow-black/20' : '!border-border !bg-background/80 !text-text-secondary hover:!border-border-hover'
                }`}
                contentClassName="!flex !w-full !flex-col !items-center !justify-center !gap-1"
              >
                <span className="text-xs font-semibold min-[360px]:hidden">{day.mobile}</span>

                <span className="hidden text-xs font-semibold min-[360px]:inline sm:text-sm">{day.short}</span>

                <span className="flex h-4 w-4 items-center justify-center min-[360px]:h-5 min-[360px]:w-5">{getDayIndicator(workout)}</span>

                {isToday ? (
                  <>
                    <span className="bg-primary h-1.5 w-1.5 rounded-full min-[360px]:hidden" aria-hidden="true" />

                    <span className="text-primary hidden text-[10px] font-bold min-[360px]:inline sm:text-xs">IDAG</span>
                  </>
                ) : (
                  <span className="h-1.5 min-[360px]:h-3" />
                )}
              </Button>
            );
          })}
        </div>

        {/* Selected day heading */}
        <div className="mb-3 flex min-w-0 items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <h3 className="text-text text-lg font-semibold">{selectedDay.name}</h3>

            <p className="text-text-muted mt-1 text-sm leading-5">{selectedDayWorkout ? 'Träningspass planerat eller registrerat' : 'Ingen träning planerad'}</p>
          </div>

          {selectedDayWorkout && (
            <span className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${getWorkoutStatus(selectedDayWorkout).badgeClassName}`}>
              {getWorkoutStatus(selectedDayWorkout).icon}
              {getWorkoutStatus(selectedDayWorkout).label}
            </span>
          )}
        </div>

        {/* Selected day card */}
        <WorkoutDayCard
          day={selectedDay.name}
          workout={selectedDayWorkout}
          onClick={() => {
            if (selectedDayWorkout) {
              setSelectedWorkout(selectedDayWorkout);
            }
          }}
        />

        {/* Previous / next day */}
        <div className="mt-3 flex items-center justify-between">
          <Button type="button" variant="ghost" size="sm" onClick={() => setManualSelectedDayIndex((current) => ((current ?? todayIndex ?? 0) + 6) % 7)} className="!text-text-secondary hover:!bg-surface-hover hover:!text-text !px-3 !py-2 !text-sm !font-medium">
            ← Föregående
          </Button>

          <Button type="button" variant="ghost" size="sm" onClick={() => setManualSelectedDayIndex((current) => ((current ?? todayIndex ?? 0) + 1) % 7)} className="!text-text-secondary hover:!bg-surface-hover hover:!text-text !px-3 !py-2 !text-sm !font-medium">
            Nästa →
          </Button>
        </div>
      </div>

      {/* Desktop view */}
      <div className="mt-5 hidden min-w-0 auto-rows-fr grid-cols-2 gap-3 lg:grid lg:grid-cols-4 lg:gap-4 xl:grid-cols-7">
        {week.map((day) => {
          const workout = getWorkoutForDay(day.name);

          return (
            <div key={day.name} className="h-full min-w-0">
              <WorkoutDayCard
                day={day.name}
                workout={workout}
                onClick={() => {
                  if (workout) {
                    setSelectedWorkout(workout);
                  }
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Workout details modal */}
      <Modal isOpen={!!selectedWorkout} onClose={() => setSelectedWorkout(undefined)} title={selectedWorkout?.workoutName}>
        {selectedWorkout && <SelectedWorkout workout={selectedWorkout} />}
      </Modal>
    </section>
  );
}
