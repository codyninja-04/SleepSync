// Small four-dot progress indicator shared across onboarding steps.
export function StepProgress({ step }: { step: 1 | 2 | 3 | 4 }) {
  return (
    <div className="mb-8 flex items-center gap-2">
      {[1, 2, 3, 4].map((n) => (
        <span
          key={n}
          className={`h-1.5 flex-1 rounded-full transition ${
            n <= step ? 'bg-indigo-400' : 'bg-white/10'
          }`}
        />
      ))}
    </div>
  );
}
