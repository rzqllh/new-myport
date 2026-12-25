"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "@phosphor-icons/react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/types/content";

export function ThemeToggle({ locale = "en" }: { locale?: Locale }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="size-11" aria-label={locale === "id" ? "Ganti tema" : "Toggle theme"} disabled>
        <span className="size-[18px]" />
      </Button>
    );
  }

  const dark = resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-11"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={locale === "id" ? (dark ? "Pilih tema terang" : "Pilih tema gelap") : (dark ? "Switch to light mode" : "Switch to dark mode")}
    >
      {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </Button>
  );
}
