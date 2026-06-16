import Link from 'next/link';

// Reusable empty state. A short title, a sentence of context, and an optional
// action so a blank screen still tells the user what to do next.
export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
      <h3 className="text-base font-semibold text-neutral-100">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-neutral-400">{description}</p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-5 inline-block rounded-full bg-white px-5 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
