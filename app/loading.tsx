export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[40vh] w-full max-w-6xl items-center justify-center px-4 py-16">
      <div className="flex items-center gap-3 rounded-full border border-sage-200 bg-white/75 px-5 py-3 text-charcoal-700 shadow-sm" role="status" aria-live="polite">
        <span className="size-3 animate-pulse rounded-full bg-sage-600" aria-hidden="true" />
        جاري تحميل الصفحة…
      </div>
    </div>
  );
}
