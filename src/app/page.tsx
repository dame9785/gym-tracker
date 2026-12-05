import Link from 'next/link';

const features = [
  {
    number: '01',
    title: 'Plan your workouts',
    description: 'Build reusable workout plans, organize exercises, and configure sets, repetitions, weights, and duration.',
  },
  {
    number: '02',
    title: 'Track every session',
    description: 'Record completed workouts and actual performance so your training history reflects what you really did.',
  },
  {
    number: '03',
    title: 'See your progress',
    description: 'Follow body-weight trends, exercise performance, goals, and training activity over time.',
  },
  {
    number: '04',
    title: 'Understand your nutrition',
    description: 'Calculate personal nutrition targets and log meals, calories, protein, carbohydrates, and fat.',
  },
];

export default function Home() {
  return (
    <main className="min-h-dvh overflow-hidden">
      <header className="border-b border-border/70">
        <nav aria-label="Main navigation" className="container flex items-center justify-between py-5">
          <Link href="/" className="text-xl font-bold tracking-tight">
            Gym<span className="text-primary">Tracker</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/account/login" className="rounded-button px-4 py-2 text-sm font-medium text-text-secondary transition hover:text-text">
              Log in
            </Link>
            <Link href="/account/register" className="rounded-button bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover">
              Get started
            </Link>
          </div>
        </nav>
      </header>

      <section className="container grid min-h-[620px] items-center gap-12 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
        <div className="max-w-2xl">
          <p className="mb-5 inline-flex rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
            Training, progress and nutrition in one place
          </p>
          <h1 className="max-w-2xl text-4xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Make every workout count.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-text-secondary">
            GymTracker helps you plan workouts, track training sessions, monitor your progress and manage daily nutrition — all from one personal fitness dashboard.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href="/account/register" className="rounded-button bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/10 transition hover:bg-primary-hover">
              Create your account
            </Link>
            <Link href="/account/login" className="rounded-button border border-border px-6 py-3 font-semibold text-text transition hover:border-border-hover hover:bg-surface">
              Sign in
            </Link>
          </div>
          <p className="mt-5 text-sm text-text-muted">A personal space for consistent training and measurable progress.</p>
        </div>

        <div aria-label="GymTracker feature overview" className="relative mx-auto w-full max-w-xl">
          <div className="absolute -inset-8 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative rounded-2xl border border-border bg-surface p-5 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between border-b border-border pb-5">
              <div>
                <p className="text-sm text-text-muted">Your training overview</p>
                <p className="mt-1 text-xl font-semibold">Progress at a glance</p>
              </div>
              <span className="rounded-lg bg-primary/10 px-3 py-2 text-sm font-semibold text-primary">Dashboard</span>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-background p-4">
                <p className="text-sm text-text-muted">Workout plans</p>
                <p className="mt-2 text-2xl font-bold">Organized</p>
                <p className="mt-1 text-xs text-text-muted">Build your routine</p>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <p className="text-sm text-text-muted">Progress</p>
                <p className="mt-2 text-2xl font-bold">Trackable</p>
                <p className="mt-1 text-xs text-text-muted">Review your history</p>
              </div>
              <div className="col-span-2 rounded-xl border border-border bg-background p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">Your fitness journey</p>
                  <span className="text-xs text-text-muted">Training · Weight · Nutrition</span>
                </div>
                <div className="mt-5 flex h-24 items-end gap-2" aria-hidden="true">
                  {[32, 48, 40, 62, 54, 76, 88, 70, 96, 82, 100, 91].map((height, index) => (
                    <div key={index} className="flex-1 rounded-t-sm bg-primary/80" style={{ height: `${height}%` }} />
                  ))}
                </div>
                <p className="mt-3 text-xs text-text-muted">A clear view of the information that helps you stay consistent.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface/50">
        <div className="container py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold tracking-widest text-primary uppercase">Everything connected</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Tools to support your fitness routine</h2>
            <p className="mt-4 leading-7 text-text-secondary">
              Keep the details of your training and nutrition together, so you can spend less time managing information and more time focusing on your goals.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <article key={feature.number} className="rounded-xl border border-border bg-background p-6">
                <p className="text-sm font-bold text-primary">{feature.number}</p>
                <h3 className="mt-5 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-text-secondary">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-20 text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Build a routine you can measure.</h2>
        <p className="mx-auto mt-4 max-w-2xl leading-7 text-text-secondary">
          Start organizing your workouts, recording your sessions and understanding your progress with GymTracker.
        </p>
        <Link href="/account/register" className="mt-8 inline-flex rounded-button bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-hover">
          Get started with GymTracker
        </Link>
      </section>

      <footer className="border-t border-border">
        <div className="container flex flex-col gap-3 py-7 text-sm text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} GymTracker. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/account/login" className="transition hover:text-text">Log in</Link>
            <Link href="/account/register" className="transition hover:text-text">Create account</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
