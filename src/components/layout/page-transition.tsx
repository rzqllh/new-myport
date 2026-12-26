"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const workPath = /^\/(?:id\/)?work\//;

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prior = previous.current;
    previous.current = pathname;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (prior === pathname || !content.current || preference.matches || typeof content.current.animate !== "function") return;
    // The native named title transition owns project navigation; other route changes
    // get one small compositor-only arrival, without remounting the reading surface.
    if (typeof document.startViewTransition === "function" && (workPath.test(prior) || workPath.test(pathname))) return;
    const animation = content.current.animate(
      [{ opacity: .96, transform: "translateY(4px)" }, { opacity: 1, transform: "translateY(0)" }],
      { duration: 180, easing: "cubic-bezier(.22,1,.36,1)" },
    );
    const cancelForPreference = () => { if (preference.matches) animation.cancel(); };
    preference.addEventListener("change", cancelForPreference);
    return () => {
      preference.removeEventListener("change", cancelForPreference);
      animation.cancel();
    };
  }, [pathname]);

  return <div ref={content} data-public-route>{children}</div>;
}
