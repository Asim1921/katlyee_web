export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <span
        className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--gold-light)] border-t-transparent"
        role="status"
        aria-label="Loading"
      />
      {label ? <p className="text-sm text-white/50">{label}</p> : null}
    </div>
  );
}
