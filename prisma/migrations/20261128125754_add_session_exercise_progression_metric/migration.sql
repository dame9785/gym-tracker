-- AlterTable
ALTER TABLE `workoutsessionexercise` ADD COLUMN `progressionMetric` ENUM('WEIGHT', 'REPS', 'TIME') NOT NULL DEFAULT 'WEIGHT';
