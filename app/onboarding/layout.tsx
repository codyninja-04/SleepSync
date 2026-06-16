import Link from 'next/link';

// Shared chrome for the onboarding steps: brand, a calm container, and the
// reassurance that this is a few quick questions, not a form marathon.
export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col px-6">
      <header className="py-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          SleepSync
        </Link>
      </header>
      <div className="flex flex-1 flex-col justify-center pb-16">{children}</div>
    </main>
  );
}
