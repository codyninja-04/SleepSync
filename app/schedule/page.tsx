import { redirect } from 'next/navigation';
import { AppNav } from '@/components/AppNav';
import { ShiftCalendar } from '@/components/schedule/ShiftCalendar';
import { AddShiftForm } from '@/components/schedule/AddShiftForm';
import { ShiftBulkEntry } from '@/components/schedule/ShiftBulkEntry';
import { GeneratePrescriptionButton } from '@/components/dashboard/GeneratePrescriptionButton';
import { getProfile, getShifts } from '@/lib/data';

export const dynamic = 'force-dynamic';

// Full schedule view: see what's coming, add a one-off, or drop in a whole new
// rotation. Regenerate the plan once the week looks right.
export default async function SchedulePage() {
  const profile = await getProfile();
  if (!profile) redirect('/onboarding');

  // Look a little further ahead here than the dashboard does.
  const to = new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString();
  const from = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString();
  const shifts = await getShifts(from, to);

  return (
    <>
      <AppNav name={profile.display_name} />
      <main className="mx-auto max-w-3xl px-6 py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Your schedule</h1>
          <GeneratePrescriptionButton label="Regenerate plan" regenerate />
        </div>
        <p className="mt-1 text-sm text-neutral-400">
          Keep this current and your prescription keeps up with you.
        </p>

        <section className="mt-8">
          <h2 className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-neutral-400">
            Upcoming shifts
          </h2>
          <ShiftCalendar shifts={shifts} timezone={profile.timezone} />
        </section>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-sm font-medium uppercase tracking-[0.18em] text-neutral-400">
              Add a single shift
            </h2>
            <div className="mt-4">
              <AddShiftForm />
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-sm font-medium uppercase tracking-[0.18em] text-neutral-400">
              Enter a full week
            </h2>
            <p className="mt-1 text-xs text-neutral-500">Starting today, going forward seven days.</p>
            <div className="mt-4">
              <ShiftBulkEntry />
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
