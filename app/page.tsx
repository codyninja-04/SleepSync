import Link from 'next/link';

// Landing page. The pitch is simple and a little defiant: every other sleep app
// assumes a 9-to-5 life. This one doesn't.
export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6">
      <header className="flex items-center justify-between py-6">
        <span className="text-lg font-semibold tracking-tight">SleepSync</span>
        <Link
          href="/login"
          className="rounded-full border border-white/15 px-4 py-1.5 text-sm text-neutral-200 transition hover:border-white/40 hover:text-white"
        >
          Sign in
        </Link>
      </header>

      <section className="flex flex-1 flex-col justify-center py-16">
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-indigo-300/80">
          For nurses, crew, guards, and everyone the 9-to-5 forgot
        </p>
        <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
          Your shifts rotate. Your sleep app should too.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-neutral-300">
          SleepSync reads your real schedule, estimates where your body clock
          actually is, and writes you a weekly plan: when to sleep, when to chase
          light, when to eat, and when a nap will save you. Built around rotating
          shifts — not the assumption that you go to bed at 11 every night.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/login"
            className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
          >
            Get your first prescription
          </Link>
          <span className="text-sm text-neutral-400">
            Free to start · no card · works without a wearable
          </span>
        </div>
      </section>

      <section className="grid gap-6 border-t border-white/10 py-14 sm:grid-cols-3">
        {[
          {
            title: 'Reads your rotation',
            body: 'Enter a week of shifts — days, nights, splits, the lot. SleepSync maps your sleep windows around them.',
          },
          {
            title: 'Knows where your clock is',
            body: 'A circadian model estimates your body-temperature low point so advice lands on the right hours, not generic ones.',
          },
          {
            title: 'Tells you what to do now',
            body: 'Sleep, get light, avoid light, eat, nap. One clear next action at any moment — even at 3am.',
          },
        ].map((card) => (
          <div key={card.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h3 className="text-base font-semibold text-white">{card.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400">{card.body}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-white/10 py-8 text-xs text-neutral-500">
        SleepSync gives practical, science-informed guidance. It is not a medical
        device and does not replace advice from a clinician.
      </footer>
    </main>
  );
}
