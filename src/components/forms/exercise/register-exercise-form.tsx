'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Activity, ArrowLeft, Check, Dumbbell, FileText, Image as ImageIcon, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';

import Button from '@/components/button/button';
import ImageUpload from '@/components/ui/image-upload';

import { registerExerciseAction } from '@/actions/exercise-actions';
import { registerExerciseSchema, type RegisterExericseDto } from '@/schemas/exercise-schema';
import { ErrorsHelper } from '@/helpers/error-helper';

// Forms Components
import FormField from '@/components/ui/form-field';
import FormInput from '@/components/ui/form-input';
import FormTextarea from '@/components/ui/form-textarea';
import MuscleGroupSelector from '@/components/forms/exercise/muscle-group-selector';

import Link from 'next/link';

const sectionClass = 'min-w-0 w-full rounded-2xl border border-border bg-surface p-4 sm:p-7';

export default function RegisterForm() {
  const router = useRouter();

  const [isSaving, setIsSaving] = useState(false);
  const [selectImage, setSelectedImage] = useState<File | null>(null);

  const [errors, setErrors] = useState<Partial<Record<keyof RegisterExericseDto, string>>>({});

  const [formData, setFormData] = useState<RegisterExericseDto>({
    name: '',
    primaryMuscle: '',
    secondaryMuscles: [],
    equipment: '',
    progressionMetric: 'WEIGHT',
    description: '',
    instructions: '',
    techniqueTips: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'primaryMuscle' && {
        secondaryMuscles: (prev.secondaryMuscles ?? []).filter((muscle) => muscle !== value),
      }),
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
      ...(name === 'primaryMuscle' && { secondaryMuscles: undefined }),
    }));
  };

  const toggleSecondaryMuscle = (muscle: string) => {
    setFormData((prev) => {
      const current = prev.secondaryMuscles ?? [];
      const secondaryMuscles = current.includes(muscle) ? current.filter((item) => item !== muscle) : [...current, muscle];

      return { ...prev, secondaryMuscles };
    });

    setErrors((prev) => ({
      ...prev,
      secondaryMuscles: undefined,
    }));
  };

  const handlePrimaryMuscleChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      primaryMuscle: value,
      secondaryMuscles: (prev.secondaryMuscles ?? []).filter((muscle) => muscle !== value),
    }));

    setErrors((prev) => ({
      ...prev,
      primaryMuscle: undefined,
      secondaryMuscles: undefined,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validation = registerExerciseSchema.safeParse(formData);

    if (!validation.success) {
      setErrors(ErrorsHelper.getFormErrors<RegisterExericseDto>(validation.error.issues));
      toast.error('Please check the highlighted fields.');
      return;
    }

    setIsSaving(true);
    setErrors({});

    try {
      const submission = new FormData();

      submission.set('name', validation.data.name);
      submission.set('primaryMuscle', validation.data.primaryMuscle);
      submission.set('secondaryMuscles', JSON.stringify(validation.data.secondaryMuscles));
      submission.set('equipment', validation.data.equipment ?? '');
      submission.set('progressionMetric', validation.data.progressionMetric);
      submission.set('description', validation.data.description);
      submission.set('instructions', validation.data.instructions);
      submission.set('techniqueTips', validation.data.techniqueTips ?? '');

      if (selectImage) {
        submission.set('image', selectImage);
      }

      const response = await registerExerciseAction(submission);

      if (!response.success) {
        if ('errors' in response && response.errors) {
          const definedErrors = Object.fromEntries(Object.entries(response.errors).filter((entry): entry is [string, string[]] => Array.isArray(entry[1])));

          setErrors(ErrorsHelper.getFormErrorsFromApi<RegisterExericseDto>(definedErrors));
        }

        toast.error(response.message);
        return;
      }

      toast.success(response.message);
      router.push('/exercises');
    } catch (error) {
      console.error('Failed to create exercise:', error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl min-w-0 px-3 pt-5 pb-8 sm:px-6 sm:pt-8 sm:pb-12 lg:pt-10">
      {/* Progress / info strip */}
      <div className="border-primary/20 bg-primary/[0.06] mb-6 flex items-center gap-3 rounded-xl border px-4 py-3">
        <div className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
          <Activity className="h-5 w-5" />
        </div>
        <div>
          <p className="text-text text-sm font-medium">Build your exercise</p>
          <p className="text-text-muted mt-0.5 text-xs">Fields marked as required must be completed.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="min-w-0 space-y-4 sm:space-y-5">
        {/* Basic information */}
        <section className={sectionClass}>
          <div className="mb-6 flex items-center gap-3">
            <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-xl">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-text font-semibold">Basic information</h2>
              <p className="text-text-muted mt-1 text-xs">Name and equipment</p>
            </div>
          </div>

          <div className="space-y-5">
            <FormField htmlFor="name" label="Exercise name" required error={errors.name} hint="Choose a clear, recognizable name." footer={`${formData.name.length}/50`}>
              <FormInput id="name" name="name" type="text" placeholder="e.g. Goblet squat" value={formData.name} onChange={handleChange} required maxLength={50} disabled={isSaving} aria-invalid={!!errors.name} />
            </FormField>

            <FormField
              htmlFor="equipment"
              label={
                <>
                  Equipment <span className="text-text-muted font-normal">(optional)</span>
                </>
              }
              error={errors.equipment}
            >
              <FormInput id="equipment" name="equipment" type="text" placeholder="e.g. Kettlebell, dumbbells or none" value={formData.equipment ?? ''} onChange={handleChange} maxLength={50} disabled={isSaving} aria-invalid={!!errors.equipment} />
            </FormField>

            <FormField htmlFor="progressionMetric" label="Progression metric" required error={errors.progressionMetric} hint="Choose what you want to track for this exercise.">
              <select
                id="progressionMetric"
                name="progressionMetric"
                value={formData.progressionMetric}
                onChange={handleChange}
                disabled={isSaving}
                className="border-border bg-surface text-text focus:border-primary focus:ring-primary/20 min-h-12 w-full rounded-xl border px-4 text-sm transition outline-none focus:ring-2"
              >
                <option value="WEIGHT">Weight (kg)</option>
                <option value="REPS">Repetitions</option>
                <option value="TIME">Time (seconds)</option>
              </select>
            </FormField>
          </div>
        </section>

        {/* Muscle groups */}
        <section className={sectionClass}>
          <div className="mb-6 flex items-center gap-3">
            <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-xl">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-text font-semibold">Muscle groups</h2>
              <p className="text-text-muted mt-1 text-xs">Select the main muscle and any assisting muscles.</p>
            </div>
          </div>

          <MuscleGroupSelector
            primaryMuscle={formData.primaryMuscle}
            secondaryMuscles={formData.secondaryMuscles ?? []}
            onPrimaryMuscleChange={handlePrimaryMuscleChange}
            onToggleSecondaryMuscle={toggleSecondaryMuscle}
            primaryError={errors.primaryMuscle}
            secondaryError={errors.secondaryMuscles}
            disabled={isSaving}
          />
        </section>

        {/* Exercise details */}
        <section className={sectionClass}>
          <div className="mb-6 flex items-center gap-3">
            <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-xl">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-text font-semibold">Exercise details</h2>
              <p className="text-text-muted mt-1 text-xs">Explain the exercise and how to perform it.</p>
            </div>
          </div>

          <div className="space-y-5">
            <FormField htmlFor="description" label="Description" required error={errors.description} hint="Describe the purpose and benefits." footer={`${formData.description.length}/2000`}>
              <FormTextarea id="description" name="description" placeholder="Explain what the exercise trains and its benefits..." value={formData.description} onChange={handleChange} required rows={4} maxLength={2000} disabled={isSaving} aria-invalid={!!errors.description} className="min-h-32" />
            </FormField>

            <FormField htmlFor="instructions" label="Instructions" required error={errors.instructions} hint="Explain the movement step by step." footer={`${formData.instructions.length}/4000`}>
              <FormTextarea
                id="instructions"
                name="instructions"
                placeholder={'1. Set up your starting position.\n2. Perform the movement with control.\n3. Return to the starting position.'}
                value={formData.instructions}
                onChange={handleChange}
                required
                rows={5}
                maxLength={4000}
                disabled={isSaving}
                aria-invalid={!!errors.instructions}
                className="min-h-40"
              />
            </FormField>

            <FormField
              htmlFor="techniqueTips"
              label={
                <>
                  Technique tips <span className="text-text-muted font-normal">(optional)</span>
                </>
              }
              error={errors.techniqueTips}
              hint="Help users perform the exercise safely and effectively."
              footer={`${(formData.techniqueTips ?? '').length}/2000`}
            >
              <FormTextarea
                id="techniqueTips"
                name="techniqueTips"
                placeholder="Posture, breathing, common mistakes and useful tips..."
                value={formData.techniqueTips ?? ''}
                onChange={handleChange}
                rows={4}
                maxLength={2000}
                disabled={isSaving}
                aria-invalid={!!errors.techniqueTips}
                className="min-h-28"
              />
            </FormField>
          </div>
        </section>

        {/* Image upload */}
        <section className={sectionClass}>
          <div className="mb-5 flex items-center gap-3">
            <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-xl">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-text font-semibold">Exercise image</h2>
              <p className="text-text-muted mt-1 text-xs">Add a visual reference for your exercise.</p>
            </div>
          </div>

          <ImageUpload file={selectImage} onFileChange={setSelectedImage} disabled={isSaving} />

          <p className="text-text-muted mt-3 text-xs leading-5">Optional. JPG, PNG or WebP, maximum 5 MB.</p>
        </section>

        {/* Form actions */}
        <div className="border-border bg-background/95 flex flex-col-reverse gap-3 rounded-2xl border p-3 shadow-xl sm:sticky sm:bottom-3 sm:z-10 sm:flex-row sm:justify-end sm:backdrop-blur-xl">
          <Link href="/exercises" className="w-full sm:w-auto">
            <span className="border-border-hover text-text-secondary hover:border-border-hover hover:bg-surface-hover flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border px-5 text-sm font-medium transition">
              <ArrowLeft className="h-4 w-4" />
              Cancel
            </span>
          </Link>

          <Button type="submit" variant="primary" disabled={isSaving}>
            <span className="inline-flex items-center justify-center gap-2 whitespace-nowrap">
              {isSaving ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Creating exercise...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  Create exercise
                </>
              )}
            </span>
          </Button>
        </div>
      </form>
    </div>
  );
}
