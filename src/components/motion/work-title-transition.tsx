"use client";

import { ViewTransition, type ReactNode } from "react";

/** A title identifies the same project in the archive and the case study. */
export function WorkTitleTransition({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={`folio-work-${slug}`} default="none" share="folio-project-title">
      {children}
    </ViewTransition>
  );
}
