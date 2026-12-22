/** Centered spinner + label — used while auth/data resolves (§10 loading states). */
export function Loader({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16" role="status">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-orange-600 border-t-transparent" />
      <span className="text-sm text-zinc-500">{label}</span>
    </div>
  );
}
