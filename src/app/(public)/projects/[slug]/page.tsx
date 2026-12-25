import { optionalPublishedItem, readLocalizedWorkDetail } from "@/lib/content/published-collection";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  getContentRedirect,
  getPublicWork,
  getPublicWorkDetail,
} from "@/lib/content/public-content";
import {
  PUBLIC_UI,
  alternateLanguages,
  localeFromValue,
  publicPath,
} from "@/lib/content/public-routes";
import type { Locale } from "@/types/content";
import { CaseStudyDetail } from "@/features/work";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ locale?: string }>;
}

function TranslationUnavailable({
  slug,
  locale,
}: {
  slug: string;
  locale: Locale;
}) {
  const ui = PUBLIC_UI[locale];

  return (
    <div className="editorial-container py-20 md:py-28">
      <div className="max-w-2xl border-y border-border py-10">
        <p className="text-sm text-muted-foreground">{ui.translationUnavailable}</p>
        <h1 className="mt-3 font-display text-4xl font-semibold">
          {ui.translationUnavailable}
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          {ui.translationUnavailableBody}
        </p>
        <Link
          href={`/work/${slug}`}
          className="mt-6 inline-block text-sm font-medium text-primary hover:underline"
        >
          {ui.viewEnglishVersion}
        </Link>
      </div>
    </div>
  );
}

function readWorkForLocale(slug: string, locale: Locale) {
  return readLocalizedWorkDetail(locale, () => getPublicWorkDetail(slug, locale), () => getPublicWorkDetail(slug, "en"));
}

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const [{ slug }, { locale: rawLocale }] = await Promise.all([
    params,
    searchParams,
  ]);
  const locale = localeFromValue(rawLocale);

  const [requested, alternate] = await Promise.all([
    readWorkForLocale(slug, locale),
    optionalPublishedItem(() => getPublicWorkDetail(slug, locale === "en" ? "id" : "en")),
  ]);
  const english = locale === "en" ? requested : alternate;
  const indonesian = locale === "id" ? requested : alternate;

  if (!requested) {
    if (locale === "id" && english) {
      return {
        title: PUBLIC_UI.id.translationUnavailable,
        description: PUBLIC_UI.id.translationUnavailableBody,
        robots: { index: false, follow: true },
        alternates: {
          canonical: `/work/${slug}`,
          languages: alternateLanguages(`/work/${slug}`, {
            en: true,
            id: false,
          }),
        },
      };
    }
    return { title: PUBLIC_UI[locale].allWork };
  }

  const canonical = publicPath(locale, `/work/${requested.slug}`);
  const title = requested.seoTitle || requested.title;
  const description =
    requested.seoDescription || requested.summary || undefined;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: alternateLanguages(`/work/${requested.slug}`, {
        en: Boolean(english),
        id: Boolean(indonesian),
      }),
    },
    openGraph: {
      type: "article",
      locale: locale === "id" ? "id_ID" : "en_US",
      title,
      description,
      url: canonical,
      ...(requested.cover
        ? { images: [{ url: requested.cover.url }] }
        : {}),
    },
  };
}

export default async function ProjectDetailPage({
  params,
  searchParams,
}: Props) {
  const [{ slug }, { locale: rawLocale }] = await Promise.all([
    params,
    searchParams,
  ]);
  const locale = localeFromValue(rawLocale);
  const [work, collection] = await Promise.all([
    readWorkForLocale(slug, locale),
    getPublicWork(locale),
  ]);

  if (!work) {
    const redirectTarget = await getContentRedirect("work", slug, locale);
    if (redirectTarget) {
      permanentRedirect(publicPath(locale, `/work/${redirectTarget}`));
    }

    if (locale === "id") {
      const english = await getPublicWorkDetail(slug, "en");
      if (english) {
        return <TranslationUnavailable slug={slug} locale={locale} />;
      }
    }

    notFound();
  }

  return <CaseStudyDetail work={work} collection={collection} locale={locale} />;
}
