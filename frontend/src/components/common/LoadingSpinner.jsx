export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-500">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-teal-200 border-t-teal-600" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
