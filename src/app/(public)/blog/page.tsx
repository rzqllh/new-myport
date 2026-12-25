import type { Metadata } from "next";
import Link from "next/link";
import { getSiteCopy } from "@/lib/content/site-content-server";
import { getPublicInsightsResult } from "@/lib/content/public-content";
import {
  PUBLIC_UI,
  alternateLanguages,
  localeFromValue,
  publicPath,
} from "@/lib/content/public-routes";
import { EditorialReveal } from "@/components/motion/editorial-reveal";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { PublicInsight } from "@/lib/content/public-content";
import type { Locale } from "@/types/content";
import styles from "./insights.module.css";

interface Props {
  searchParams: Promise<{ locale?: string }>;
}

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const { locale: rawLocale } = await searchParams;
  const locale = localeFromValue(rawLocale);
  const copy = await getSiteCopy(locale);
  const canonical = publicPath(locale, "/insights");

  return {
    title: copy["insights.index"].title,
    description: copy["insights.index"].intro,
    alternates: {
      canonical,
      languages: alternateLanguages("/insights"),
    },
    openGraph: {
      locale: locale === "id" ? "id_ID" : "en_US",
      url: canonical,
      title: copy["insights.index"].title,
      description: copy["insights.index"].intro,
    },
  };
}

function InsightDate({ insight, locale }: { insight: PublicInsight; locale: Locale }) {
  return insight.publishedAt ? (
    <time dateTime={insight.publishedAt}>{new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date(insight.publishedAt))}</time>
  ) : <span>{PUBLIC_UI[locale].published}</span>;
}

function InsightLink({ insight, locale }: { insight: PublicInsight; locale: Locale }) {
  return <Link href={publicPath(locale, `/insights/${insight.slug}`)} className={styles.titleLink}><span>{insight.title}</span><ArrowUpRight weight="bold" aria-hidden="true" /></Link>;
}

export default async function BlogPage({ searchParams }: Props) {
  const { locale: rawLocale } = await searchParams;
  const locale = localeFromValue(rawLocale);
  const ui = PUBLIC_UI[locale];
  const [copy, result] = await Promise.all([getSiteCopy(locale), getPublicInsightsResult(locale)]);
  const [lead, ...more] = result.items;

  return (
    <div className={`editorial-container ${styles.index}`}>
      <EditorialReveal><header className={styles.header}>
        <h1>{copy["insights.index"].title}<span aria-hidden="true">.</span></h1>
        <p>{copy["insights.index"].intro}</p>
      </header></EditorialReveal>
      {lead ? (
        <EditorialReveal delay={0.025} className={styles.collection}>
          <article className={styles.lead}>
            <div className={styles.leadRail}>
              <span className={styles.overline}>{locale === "id" ? "Catatan terbaru" : "Latest note"}</span>
              {lead.publishedAt ? <strong aria-hidden="true">{new Date(lead.publishedAt).getUTCFullYear()}</strong> : null}
              <InsightDate insight={lead} locale={locale} />
            </div>
            <div className={styles.leadBody}>
              <h2><InsightLink insight={lead} locale={locale} /></h2>
              {lead.excerpt ? <p>{lead.excerpt}</p> : null}
              {lead.tags.length ? <ul className={styles.tagList}>{lead.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul> : null}
            </div>
          </article>
          {more.length ? <>
            <h2 className={styles.count}>{locale === "id" ? "Arsip catatan" : "From the archive"}</h2>
            <div className={styles.rows}>{more.map((insight) => <article key={insight.id} className={styles.row}>
              <div className={styles.rowMeta}>
                <InsightDate insight={insight} locale={locale} />
                {insight.tags.length ? <span>{insight.tags.join(" · ")}</span> : null}
              </div>
              <div>
                <h3><InsightLink insight={insight} locale={locale} /></h3>
                {insight.excerpt ? <p>{insight.excerpt}</p> : null}
              </div>
            </article>)}</div>
          </> : null}
        </EditorialReveal>
      ) : <div className={styles.empty}><p>{result.available ? ui.noInsights : ui.contentUnavailable} {locale === "id" ? <Link href="/insights" hrefLang="en" className="font-medium text-primary hover:underline">{ui.viewEnglishVersion}</Link> : null}</p></div>}
    </div>
  );
}
