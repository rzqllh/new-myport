"use client";

import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";
import styles from "./footer.module.css";
import { usePathname } from "next/navigation";
import {
  PUBLIC_UI,
  localeFromPathname,
  publicPath,
} from "@/lib/content/public-routes";
import type { Locale } from "@/types/content";

interface NavigationLabels {
  work: string;
  about: string;
  insights: string;
  contact: string;
  resume: string;
}

interface FooterCopy {
  heading?: string;
  body?: string;
  contact_cta?: string;
  resume_cta?: string;
}

interface FooterProps {
  siteName: string;
  tagline?: string;
  labelsByLocale: Record<Locale, NavigationLabels>;
  copyByLocale: Record<Locale, FooterCopy>;
  social: Record<string, string>;
}

const routes = [
  { key: "work", path: "/work" },
  { key: "about", path: "/about" },
  { key: "insights", path: "/insights" },
  { key: "contact", path: "/contact" },
] as const;

export function Footer({
  siteName,
  tagline,
  labelsByLocale,
  copyByLocale,
  social,
}: FooterProps) {
  const pathname = usePathname();
  const locale = localeFromPathname(pathname);
  const labels = labelsByLocale[locale];
  const copy = copyByLocale[locale];
  const ui = PUBLIC_UI[locale];
  const year = new Date().getFullYear();

  const profiles = [
    ["GitHub", social.github],
    ["LinkedIn", social.linkedin],
    ["Instagram", social.instagram],
  ].filter((item): item is [string, string] => Boolean(item[1]));

  return (
    <footer data-print-hidden className={styles.footer}>
      <div className="editorial-container py-14 md:py-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,.55fr)_minmax(0,.55fr)] lg:gap-16">
          <div className="col-span-2 min-w-0 max-w-xl lg:col-span-1">
            <p className={styles.title + " font-display font-semibold"}>
              {copy.heading}
            </p>
            {copy.body ? (
              <p className={styles.muted + " mt-4 max-w-md text-base leading-7"}>
                {copy.body}
              </p>
            ) : null}
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <Link
                href={publicPath(locale, "/contact")}
                className={styles.action}
              >
                {copy.contact_cta || labels.contact}<ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href={publicPath(locale, "/resume")}
                className={styles.muted + " inline-flex min-h-11 items-center"}
              >
                {copy.resume_cta || labels.resume}
              </Link>
            </div>
          </div>

          <nav aria-label={ui.navigation}>
            <p className={styles.muted + " mb-2 text-xs font-medium"}>
              {ui.navigation}
            </p>
            <ul className="space-y-0">
              {routes.map((item) => (
                <li key={item.key}>
                  <Link
                    href={publicPath(locale, item.path)}
                    className="inline-flex min-h-11 items-center text-sm"
                  >
                    {labels[item.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className={styles.muted + " mb-2 text-xs font-medium"}>
              {ui.profiles}
            </p>
            <div className="space-y-0">
              {profiles.map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center text-sm"
                >
                  {label}
                </a>
              ))}
              {social.email ? (
                <a
                  href={
                    social.email.startsWith("mailto:")
                      ? social.email
                      : `mailto:${social.email}`
                  }
                  className="flex min-h-11 items-center text-sm"
                >
                  {ui.email}
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className={styles.rule + " " + styles.muted + " mt-12 flex flex-col gap-2 border-t pt-5 text-xs sm:flex-row sm:items-center sm:justify-between"}>
          <span>{siteName}</span>
          {tagline ? <span>{tagline}</span> : null}
          <span>© {year}</span>
        </div>
      </div>
    </footer>
  );
}
