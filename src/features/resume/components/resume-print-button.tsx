"use client";

export function ResumePrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-11 items-center rounded-md bg-foreground px-4 text-sm font-medium text-background hover:opacity-90"
    >
      {label}
    </button>
  );
}
