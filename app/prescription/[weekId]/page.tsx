import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppNav } from '@/components/AppNav';
import { PrescriptionSummary } from '@/components/prescription/PrescriptionSummary';
import { PrescriptionDayCard } from '@/components/prescription/PrescriptionDayCard';
import { getProfile, getPrescriptionByWeek } from '@/lib/data';

export const dynamic = 'force-dynamic';

// Full weekly prescription. Lead with the summary, then a stacked card per day.
// weekId is the Monday date (YYYY-MM-DD) the prescription is keyed on.
export default async function PrescriptionPage({ params }: { params: { weekId: string } }) {
  const profile = await getProfile();
  const prescription = await getPrescriptionByWeek(params.weekId);

  if (!prescription) notFound();

  return (
    <>
      <AppNav name={profile?.display_name} />
      <main className="mx-auto max-w-3xl px-6 py-8">
        <Link href="/dashboard" className="text-sm text-neutral-400 transition hover:text-neutral-200">
          ← Back to today
        </Link>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight">Your weekly prescription</h1>

        <div className="mt-6">
          <PrescriptionSummary
            summary={prescription.prescription.week_summary}
            weekStart={prescription.week_start}
            weekEnd={prescription.week_end}
          />
        </div>

        <div className="mt-6 space-y-4">
          {prescription.prescription.days.map((day) => (
            <PrescriptionDayCard key={day.date} day={day} />
          ))}
        </div>

        <p className="mt-8 text-xs leading-relaxed text-neutral-500">
          This plan is practical guidance built from a simplified model of your body clock. It
          improves the more you log, but it isn&apos;t a clinical tool — for a persistent sleep
          problem, talk to a doctor.
        </p>
      </main>
    </>
  );
}
