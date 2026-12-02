/** Skeleton shown while a game or page loads: a soft pulsing card shaped like a game board, with the spinner on top. Motion stops under reduced motion (see globals.css). */
export function LoadingSpinner({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="relative flex min-h-[50dvh] w-full flex-col items-center justify-center gap-4 p-6">
      <div className="flex w-full max-w-md animate-pulse flex-col gap-3" aria-hidden>
        <div className="mx-auto h-8 w-2/3 rounded-full bg-foreground/10" />
        <div className="aspect-square w-full rounded-3xl bg-foreground/10" />
        <div className="flex justify-center gap-3">
          <div className="h-14 w-24 rounded-3xl bg-foreground/10" />
          <div className="h-14 w-24 rounded-3xl bg-foreground/10" />
        </div>
      </div>
      <div className="absolute inset-0 m-auto h-12 w-12 animate-spin rounded-full border-8 border-kid-blue border-t-transparent" aria-hidden />
    </div>
  );
}
