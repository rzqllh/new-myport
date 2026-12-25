import { optionalPublishedItem, readLocalizedWorkDetail } from "@/lib/content/published-collection";
import { getSiteUrl } from "@/config/env";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import {
  getContentRedirect,
  getPublicInsightDetail,
  getPublicInsights,
  getPublicWork,
} from "@/lib/content/public-content";
import {
  PUBLIC_UI,
  alternateLanguages,
  localeFromValue,
  publicPath,
} from "@/lib/content/public-routes";
import type { Locale } from "@/types/content";
import styles from "./article.module.css";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ locale?: string }>;
}

function readInsightForLocale(slug: string, locale: Locale) {
  return readLocalizedWorkDetail(locale, () => getPublicInsightDetail(slug, locale), () => getPublicInsightDetail(slug, "en"));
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
    readInsightForLocale(slug, locale),
    optionalPublishedItem(() => getPublicInsightDetail(slug, locale === "en" ? "id" : "en")),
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
          canonical: `/insights/${slug}`,
          languages: alternateLanguages(`/insights/${slug}`, {
            en: true,
            id: false,
          }),
        },
      };
    }
    return { title: PUBLIC_UI[locale].allInsights };
  }

  const title = requested.seoTitle || requested.title;
  const description =
    requested.seoDescription || requested.excerpt || undefined;
  const canonical = publicPath(locale, `/insights/${requested.slug}`);

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: alternateLanguages(`/insights/${requested.slug}`, {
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
      publishedTime: requested.publishedAt ?? undefined,
    },
  };
}

function TranslationUnavailable({ slug }: { slug: string }) {
  const ui = PUBLIC_UI.id;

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
          href={`/insights/${slug}`}
          className="mt-6 inline-block text-sm font-medium text-primary hover:underline"
        >
          {ui.viewEnglishVersion}
        </Link>
      </div>
    </div>
  );
}

export default async function BlogPostPage({
  params,
  searchParams,
}: Props) {
  const [{ slug }, { locale: rawLocale }] = await Promise.all([
    params,
    searchParams,
  ]);
  const locale = localeFromValue(rawLocale);
  const ui = PUBLIC_UI[locale];

  const [insight, work, insights] = await Promise.all([
    readInsightForLocale(slug, locale),
    getPublicWork(locale),
    getPublicInsights(locale),
  ]);

  if (!insight) {
    const redirectTarget = await getContentRedirect("insight", slug, locale);
    if (redirectTarget) {
      permanentRedirect(publicPath(locale, `/insights/${redirectTarget}`));
    }

    if (locale === "id") {
      const english = await optionalPublishedItem(() => getPublicInsightDetail(slug, "en"));
      if (english) return <TranslationUnavailable slug={slug} />;
    }

    notFound();
  }

  const relatedWork = insight.relatedWorkId
    ? work.find((item) => item.id === insight.relatedWorkId) ?? null
    : null;

  const moreInsights = insights.filter((item) => item.id !== insight.id).slice(0, 2);

  const baseUrl = (
    getSiteUrl("https://rzqllh-port.vercel.app")
  ).replace(/\/$/, "");
  const canonicalPath = publicPath(locale, `/insights/${insight.slug}`);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    inLanguage: locale,
    headline: insight.title,
    description: insight.excerpt || undefined,
    datePublished: insight.publishedAt || undefined,
    dateModified: insight.updatedAt || undefined,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${baseUrl}${canonicalPath}`,
    },
  };

  const allInsights = locale === "id" ? "Semua insight" : "All insights";
  const date = insight.publishedAt ? new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date(insight.publishedAt)) : null;
  return (
    <article className={styles.article}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replaceAll("<", "\\u003c") }} />
      <header className={styles.opening}>
        <div className="editorial-container">
          <Link href={publicPath(locale, "/insights")} className={styles.backLink}><ArrowLeft aria-hidden="true" />{ui.allInsights}</Link>
          <div className={styles.openingGrid}>
            <div className={styles.titleBlock}>
              <h1>{insight.title}</h1>
              {insight.excerpt ? <p className={styles.excerpt}>{insight.excerpt}</p> : null}
            </div>
            {date || insight.tags.length ? <div className={styles.openingMeta}>
              {date && insight.publishedAt ? <div><span>{ui.published}</span><time dateTime={insight.publishedAt}>{date}</time></div> : null}
              {insight.tags.length ? <ul aria-label={locale === "id" ? "Topik" : "Topics"}>{insight.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul> : null}
            </div> : null}
          </div>
        </div>
      </header>
      <div className="editorial-container">
        <div className={styles.reading}>
          {insight.bodyHtml ? (
            <div className={`prose prose-lg prose-neutral max-w-none dark:prose-invert prose-headings:font-display prose-headings:font-semibold prose-headings:tracking-tight prose-a:text-primary prose-a:underline prose-a:underline-offset-4 prose-pre:overflow-x-auto prose-table:block prose-table:overflow-x-auto ${styles.body}`} dangerouslySetInnerHTML={{ __html: insight.bodyHtml }} />
          ) : <p className={styles.pending}>{ui.articleBodyPending}</p>}
          {relatedWork ? <aside className={styles.related}>
            <p>{ui.relatedWork}</p>
            <h2><Link href={publicPath(locale, `/work/${relatedWork.slug}`)}>{relatedWork.title}<ArrowUpRight aria-hidden="true" /></Link></h2>
            {relatedWork.summary ? <p>{relatedWork.summary}</p> : null}
          </aside> : null}
        </div>
        <nav aria-label={locale === "id" ? "Lanjut membaca" : "Continue reading"} className={styles.closing}>
          <div className={styles.closingHeader}>
            {moreInsights.length ? <h2>{locale === "id" ? "Catatan lain" : "More insights"}</h2> : null}
            <Link href={publicPath(locale, "/insights")}><ArrowLeft aria-hidden="true" />{allInsights}</Link>
          </div>
          {moreInsights.length ? <ul className={styles.more}>{moreInsights.map((item) => <li key={item.id}>
            <Link href={publicPath(locale, `/insights/${item.slug}`)}>{item.title}<ArrowUpRight aria-hidden="true" /></Link>
            {item.excerpt ? <p>{item.excerpt}</p> : null}
          </li>)}</ul> : null}
        </nav>
      </div>
    </article>
  );
}
