"use client";

import { useState } from "react";
import { EnvelopeSimple, Check, Copy } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types/content";

interface CopyEmailButtonProps {
  email: string;
  locale?: Locale;
  className?: string;
  variant?: "button" | "badge" | "icon";
}

export function CopyEmailButton({
  email,
  locale = "en",
  className,
  variant = "button",
}: CopyEmailButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const copied = status === "copied";
  const labels = locale === "id" ? { copy: "Salin email", copied: "Email disalin", failed: "Tidak dapat menyalin. Salin alamat email secara manual." } : { copy: "Copy email", copied: "Email copied", failed: "Could not copy. Copy the email address manually." };

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
      setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("failed");
    }
  };

  if (variant === "icon") {
    return (
      <button
        onClick={handleCopy}
        type="button"
        title={status === "failed" ? labels.failed : copied ? labels.copied : labels.copy}
        aria-label={status === "failed" ? labels.failed : copied ? labels.copied : labels.copy}
        className={cn(
          "size-11 flex items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted transition-colors relative",
          copied && "border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
          className
        )}
      >
        {copied ? (
          <Check weight="bold" size={18} className="text-emerald-500" />
        ) : (
          <EnvelopeSimple weight="fill" size={20} />
        )}
      </button>
    );
  }

  return (
    <button
      onClick={handleCopy}
      type="button"
      className={cn(
        "inline-flex min-h-11 items-center gap-2 px-3 rounded-lg border border-border bg-card hover:bg-muted/70 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors",
        copied && "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        className
      )}
    >
      {copied ? (
        <>
          <Check weight="bold" className="size-3.5 text-emerald-500" />
          <span role="status">{labels.copied}</span>
        </>
      ) : (
        <>
          <Copy weight="bold" className="size-3.5" />
          <span role={status === "failed" ? "status" : undefined}>{status === "failed" ? labels.failed : labels.copy}</span>
        </>
      )}
    </button>
  );
}
