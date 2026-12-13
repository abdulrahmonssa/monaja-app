export const adminInputClasses = "w-full rounded-2xl border border-sage-200 bg-white/85 px-4 py-3 text-charcoal-900 shadow-sm transition placeholder:text-charcoal-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-500 disabled:cursor-not-allowed disabled:opacity-60";

export const adminLabelClasses = "block text-sm font-semibold text-charcoal-800";

interface FieldErrorsProps {
  errors?: string[];
}

export function FieldErrors({ errors }: FieldErrorsProps) {
  if (!errors?.length) return null;

  return (
    <div className="space-y-1 text-sm font-semibold leading-6 text-red-700">
      {errors.map((error) => <p key={error}>{error}</p>)}
    </div>
  );
}
