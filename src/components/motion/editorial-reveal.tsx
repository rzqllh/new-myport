import type { ReactNode } from "react";

// Editorial copy should be readable on arrival, not reanimated as the reader scrolls.
export function EditorialReveal({ children, className }: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return <div className={className}>{children}</div>;
}
