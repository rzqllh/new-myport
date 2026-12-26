"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { List, MagnifyingGlass, X } from "@phosphor-icons/react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import {
  GlobalSearchDialog,
  type PublicSearchItem,
} from "@/features/search";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetClose,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  PUBLIC_UI,
  localeFromPathname,
  publicPath,
  switchLocalePath,
} from "@/lib/content/public-routes";
import type { Locale } from "@/types/content";
import { cn } from "@/lib/utils";

interface NavigationLabels {
  work: string;
  about: string;
  insights: string;
  contact: string;
  resume: string;
}

interface NavbarProps {
  siteName: string;
  labelsByLocale: Record<Locale, NavigationLabels>;
  searchItemsByLocale: Record<Locale, PublicSearchItem[]>;
  availability?: string;
  location?: string;
}

const routes = [
  { key: "work", path: "/work" },
  { key: "about", path: "/about" },
  { key: "insights", path: "/insights" },
  { key: "contact", path: "/contact" },
] as const;

export function Navbar({
  siteName,
  labelsByLocale,
  searchItemsByLocale,
  availability,
  location,
}: NavbarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchReady, setSearchReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const locale = localeFromPathname(pathname);
  const labels = labelsByLocale[locale];
  const ui = PUBLIC_UI[locale];
  const homeHref = publicPath(locale, "/");
  const resumeHref = publicPath(locale, "/resume");
  const localeHref = switchLocalePath(pathname, searchParams);
  const monogram = siteName.trim().split(/\s+/).map((part) => part.at(0)).filter(Boolean).slice(0, 3).join("").toUpperCase();

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener("keydown", handleShortcut);
    // The control is ready only after its global shortcut is registered.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearchReady(true);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <header
      data-print-hidden
      className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/90"
    >
      <nav
        className="editorial-container flex h-16 items-center justify-between gap-2 lg:gap-6"
        aria-label={ui.navigation}
      >
        <Link
          href={homeHref}
          className="flex min-w-0 items-center gap-2.5 font-display text-sm font-semibold tracking-tight text-foreground"
          aria-current={pathname === homeHref ? "page" : undefined}
          aria-label={siteName}
        >
          <span aria-hidden="true" className="h-7 w-1 shrink-0 bg-primary" />
          <span aria-hidden="true" className="min-[460px]:hidden text-base tracking-tight">{monogram || siteName}</span>
          <span aria-hidden="true" className="hidden min-w-0 truncate min-[460px]:inline">{siteName}</span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {routes.map((item) => {
            const href = publicPath(locale, item.path);
            const active =
              pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={item.key}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-md px-3 py-2 text-sm transition-colors duration-150",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {labels[item.key]}
                {active ? (
                  prefersReducedMotion ? (
                    <span className="absolute inset-x-3 bottom-1 h-px bg-primary" />
                  ) : (
                    <motion.span
                      layoutId="public-nav-active"
                      className="absolute inset-x-3 bottom-1 h-px bg-primary"
                      transition={{
                        duration: 0.18,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    />
                  )
                ) : null}
              </Link>
            );
          })}

          <span className="mx-2 h-4 w-px bg-border" />
          <Button
            variant="ghost"
            size="sm"
            className="min-h-11"
            onClick={() => setSearchOpen(true)}
            disabled={!searchReady}
            aria-keyshortcuts="Control+K Meta+K"
            aria-label={ui.searchOpen}
          >
            <MagnifyingGlass className="size-4" />
            {ui.searchOpen}
          </Button>
          <a
            href={localeHref}
            hrefLang={locale === "en" ? "id" : "en"}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
            aria-label={ui.switchLanguage}
          >
            {locale === "en" ? "ID" : "EN"}
          </a>
          <ThemeToggle locale={locale} />
          <Button
            variant="outline"
            size="sm"
            className="min-h-11 px-3"
            aria-current={pathname === resumeHref ? "page" : undefined}
            render={<Link href={resumeHref} />}
            nativeButton={false}
          >
            {labels.resume}
          </Button>
        </div>

        <div className="flex items-center gap-0 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            className="size-11"
            onClick={() => setSearchOpen(true)}
            disabled={!searchReady}
            aria-keyshortcuts="Control+K Meta+K"
            aria-label={ui.searchOpen}
          >
            <MagnifyingGlass className="size-5" />
          </Button>
          <a
            href={localeHref}
            hrefLang={locale === "en" ? "id" : "en"}
            className="flex min-h-11 min-w-11 items-center justify-center text-xs font-medium text-muted-foreground"
            aria-label={ui.switchLanguage}
          >
            {locale === "en" ? "ID" : "EN"}
          </a>
          <ThemeToggle locale={locale} />
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="size-11" aria-label={ui.navigation} />
              }
            >
              <List className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              showCloseButton={false}
              className="w-[min(92vw,360px)] overflow-y-auto p-0 duration-[220ms] ease-[cubic-bezier(.22,1,.36,1)]"
            >
              <SheetHeader className="relative border-b border-border px-5 py-5 pr-16 text-left">
                <SheetTitle className="font-display text-xl leading-tight">{siteName}</SheetTitle>
                <SheetClose render={<Button variant="ghost" size="icon" className="absolute right-3 top-3 size-11" aria-label={locale === "id" ? "Tutup navigasi" : "Close navigation"} />}><X className="size-5" /></SheetClose>
              </SheetHeader>

              <div className="space-y-8 p-5">
                <nav aria-label={ui.navigation}>
                  <ul className="divide-y divide-border">
                    {routes.map((item) => {
                      const href = publicPath(locale, item.path);
                      const active =
                        pathname === href || pathname.startsWith(`${href}/`);
                      return (
                        <li key={item.key}>
                          <Link
                            href={href}
                            onClick={() => setMobileOpen(false)}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "flex min-h-14 items-center border-l-2 px-3 font-display text-xl font-medium transition-colors duration-150",
                              active
                                ? "border-primary text-foreground"
                                : "border-transparent text-foreground hover:border-border"
                            )}
                          >
                            {labels[item.key]}
                          </Link>
                        </li>
                      );
                    })}
                    <li>
                      <Link
                        href={resumeHref}
                        onClick={() => setMobileOpen(false)}
                        aria-current={pathname === resumeHref ? "page" : undefined}
                        className={cn("flex min-h-14 items-center border-l-2 px-3 font-display text-xl font-medium text-foreground", pathname === resumeHref ? "border-primary" : "border-transparent hover:border-border")}
                      >
                        {labels.resume}
                      </Link>
                    </li>
                  </ul>
                </nav>

                {availability || location ? (
                  <div className="space-y-1 border-t border-border pt-5 text-sm text-muted-foreground">
                    {availability ? <p>{availability}</p> : null}
                    {location ? <p>{location}</p> : null}
                  </div>
                ) : null}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>

      <GlobalSearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        locale={locale}
        items={searchItemsByLocale[locale]}
      />
    </header>
  );
}
