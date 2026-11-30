'use client';

import { useState, useSyncExternalStore } from 'react';
import { Dumbbell, Moon } from 'lucide-react';
import { getISOWeek } from 'date-fns';

import type { WeeklyWorkoutViewModel } from '@/types/workout-types';

import { WORKOUT_STATUS_CONFIG } from '@/components/shared/workout-status';
import SelectedWorkout from './selected-workout';
import Modal from '@/components/modal/modal';
import WorkoutDayCard from './workout-day-card';

import styles from '@/app/styles/weekly-overview.module.css';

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

  const selectPreviousDay = () => {
    setManualSelectedDayIndex((current) => ((current ?? todayIndex ?? 0) + 6) % 7);
  };

  const selectNextDay = () => {
    setManualSelectedDayIndex((current) => ((current ?? todayIndex ?? 0) + 1) % 7);
  };

  return (
    <section className="min-w-0">
      <h3 className="mb-4 px-1 text-xl font-semibold sm:mb-6 sm:px-2.5 sm:text-2xl">
        Overview of the week number <span className="text-primary">({weekNumber})</span>
      </h3>

      {/* Mobile and tablet view */}
      <div className="mt-5 lg:hidden">
        {/* Week selector */}
        <div className={styles.weekSelector}>
          {week.map((day, index) => {
            const workout = getWorkoutForDay(day.name);
            const isSelected = selectedDayIndex === index;
            const isToday = todayIndex === index;

            return (
              <button key={day.name} type="button" onClick={() => setManualSelectedDayIndex(index)} aria-label={`${day.name}${isToday ? ', today' : ''}`} aria-pressed={isSelected} className={`${styles.dayButton} ${isSelected ? styles.dayButtonSelected : ''}`}>
                <span className={`${styles.dayName} ${styles.dayNameShort}`}>{day.mobile}</span>

                <span className={`${styles.dayName} ${styles.dayNameFull}`}>{day.short}</span>

                <span className={styles.dayIndicator}>{getDayIndicator(workout)}</span>

                {isToday ? (
                  <>
                    <span className={styles.todayIndicator} aria-hidden="true" />

                    <span className={styles.todayLabel}>IDAG</span>
                  </>
                ) : (
                  <span className={styles.emptyIndicator} />
                )}
              </button>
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
        <div className={styles.navigation}>
          <button type="button" className={styles.navigationButton} onClick={selectPreviousDay}>
            ← Föregående
          </button>

          <button type="button" className={styles.navigationButton} onClick={selectNextDay}>
            Nästa →
          </button>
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
