import type { Metadata, Viewport } from 'next';
import { Roboto } from 'next/font/google';
import './globals.css';

import { Analytics } from '@vercel/analytics/next';
import { Toaster } from 'sonner';

const roboto = Roboto({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const siteUrl = process.env.APP_URL ?? 'https://gym-tracker-djanar97.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'GymTracker – Workout, Fitness Progress & Nutrition Tracking',
    template: '%s | GymTracker',
  },
  description:
    'Plan workouts, track training sessions, monitor fitness progress and manage daily nutrition with GymTracker, your personal fitness tracking platform.',
  applicationName: 'GymTracker',
  keywords: [
    'workout tracker',
    'fitness tracker',
    'workout planner',
    'exercise tracking',
    'training progress',
    'weight tracking',
    'nutrition tracker',
    'meal tracking',
    'fitness goals',
  ],
  openGraph: {
    type: 'website',
    siteName: 'GymTracker',
    title: 'GymTracker – Workout, Fitness Progress & Nutrition Tracking',
    description:
      'Plan workouts, track training sessions, monitor fitness progress and manage daily nutrition with GymTracker.',
    url: '/',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GymTracker – Workout, Fitness Progress & Nutrition Tracking',
    description:
      'Plan workouts, track training sessions, monitor fitness progress and manage daily nutrition with GymTracker.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0b0f14',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${roboto.variable} min-h-full antialiased`}>
      <body className="min-h-dvh min-h-screen w-full">
        {children}
        <Analytics />
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
