-- AlterTable
ALTER TABLE `exercise` ADD COLUMN `progressionMetric` ENUM('WEIGHT', 'REPS', 'TIME') NOT NULL DEFAULT 'WEIGHT';
