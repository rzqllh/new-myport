import type { Metadata } from "next";
import Link from "next/link";
import { getSiteCopy } from "@/lib/content/site-content-server";
import { getPublicWorkResult } from "@/lib/content/public-content";
import { resolveWorkIndexPresentation } from "@/lib/content/published-collection";
import {
  PUBLIC_UI,
  alternateLanguages,
  localeFromValue,
  publicPath,
} from "@/lib/content/public-routes";
import { EditorialReveal } from "@/components/motion/editorial-reveal";
import { WorkPreview } from "@/features/work";

interface Props {
  searchParams: Promise<{ locale?: string }>;
}

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const { locale: rawLocale } = await searchParams;
  const locale = localeFromValue(rawLocale);
  const [copy, presentation] = await Promise.all([getSiteCopy(locale), getWorkIndexPresentation(locale)]);
  const fallback = presentation.contentLocale !== locale;
  const canonical = publicPath(fallback ? "en" : locale, "/work");

  return {
    title: copy["work.index"].title,
    description: copy["work.index"].intro,
    alternates: {
      canonical,
      languages: alternateLanguages("/work", { id: !fallback }),
    },
    ...(fallback ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      locale: locale === "id" ? "id_ID" : "en_US",
      url: canonical,
      title: copy["work.index"].title,
      description: copy["work.index"].intro,
    },
  };
}

async function getWorkIndexPresentation(locale: "en" | "id") {
  return resolveWorkIndexPresentation(await getPublicWorkResult(locale), locale, () => getPublicWorkResult("en"));
}

export default async function ProjectsPage({ searchParams }: Props) {
  const { locale: rawLocale } = await searchParams;
  const locale = localeFromValue(rawLocale);
  const ui = PUBLIC_UI[locale];
  const [copy, presentation] = await Promise.all([
    getSiteCopy(locale),
    getWorkIndexPresentation(locale),
  ]);
  const { collection: result, contentLocale } = presentation;
  const fallback = contentLocale !== locale;
  const work = result.items;
  const featured = work.filter((item) => item.featured);
  const more = work.filter((item) => !item.featured);

  return (
    <div className="editorial-container py-12 md:py-16">
      <EditorialReveal>
        <header className="max-w-3xl">
        <h1 className="font-display text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
          {copy["work.index"].title}
        </h1>
        <p className="mt-4 text-lg leading-8 text-muted-foreground">
          {copy["work.index"].intro}
        </p>
        </header>
      </EditorialReveal>

      {fallback ? (
        <p className="mt-8 text-sm text-muted-foreground">
          Terjemahan karya belum tersedia. Daftar berikut ditampilkan dalam bahasa Inggris.{" "}
          <Link href="/work" hrefLang="en" className="font-medium text-primary hover:underline">
            Buka arsip berbahasa Inggris.
          </Link>
        </p>
      ) : null}

      {work.length ? (
        <EditorialReveal delay={0.04}>
          {featured.length ? (
            <section lang={contentLocale} className="mt-10">
              <h2 className="mb-4 font-display text-lg font-semibold">{PUBLIC_UI[contentLocale].selectedWork}</h2>
              <div className="grid gap-x-10 sm:grid-cols-2">
                {featured.map((item) => <WorkPreview key={item.id} item={item} locale={contentLocale} showTechnologies />)}
              </div>
            </section>
          ) : null}
          {more.length ? (
            <section lang={contentLocale} className="mt-10">
              <h2 className="mb-4 font-display text-lg font-semibold">
                {contentLocale === "id" ? "Proyek lain" : "More projects"}
              </h2>
              <div className="grid gap-x-10 sm:grid-cols-2">
                {more.map((item) => <WorkPreview key={item.id} item={item} locale={contentLocale} showTechnologies />)}
              </div>
            </section>
          ) : null}
        </EditorialReveal>
      ) : (
        <div className="mt-14 border-y border-dashed border-border py-12">
          <p className="text-sm text-muted-foreground">{result.available ? ui.noWork : ui.contentUnavailable}</p>
        </div>
      )}
    </div>
  );
}
