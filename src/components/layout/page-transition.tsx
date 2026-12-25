"use client";

import { motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      key={pathname}
      initial={{ y: 0 }}
      animate={{ y: prefersReducedMotion ? 0 : [3, 0] }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.16, ease: [0.22, 1, 0.36, 1] }
      }
    >
      {children}
    </motion.div>
  );
}
