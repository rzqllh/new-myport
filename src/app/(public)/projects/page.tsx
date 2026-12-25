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
import { ArrowUpRight, MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import type { PublicWork } from "@/lib/content/public-content";
import type { Locale } from "@/types/content";
import { responsiveImageProps } from "@/lib/content/public-image";
import { CaseStudyArtwork, getCaseStudyEvidence, matchingWork, workIndexFilters } from "@/features/work";
import styles from "./work-index.module.css";

interface Props {
  searchParams: Promise<{ locale?: string; q?: string | string[]; type?: string | string[] }>;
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

const TYPE_LABELS = {
  en: { product: "Products", tool: "Tools", research: "Research" },
  id: { product: "Produk", tool: "Alat", research: "Riset" },
} as const;

function typeLabel(type: string, locale: Locale) {
  const labels = TYPE_LABELS[locale];
  return labels[type as keyof typeof labels] ?? type.replaceAll("-", " ");
}

function archiveHref(locale: Locale, query: string, type: string) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (type !== "all") params.set("type", type);
  const suffix = params.toString();
  return publicPath(locale, "/work") + (suffix ? `?${suffix}` : "");
}

function ExhibitionCard({ item, locale, index, featured }: {
  item: PublicWork; locale: Locale; index: number; featured: boolean;
}) {
  const image = item.cover ? responsiveImageProps(item.cover.url, [640, 960, 1280]) : null;
  const evidence = item.cover ? [] : getCaseStudyEvidence(item.slug, locale);
  const evidenceMedia = evidence[0];
  const portraitPair = evidenceMedia?.role === "editorial-screenshot-portrait" && evidence.length > 1 ? evidence.slice(0, 2) : [];
  const caption = item.cover?.caption ?? (portraitPair.length ? (locale === "id" ? "Tangkapan pengujian preferensi terang dan gelap, bukan layar produksi terkini." : "UI verification captures of light and dark preferences, not the current live screen.") : evidenceMedia?.caption);
  return (
    <article lang={locale} className={styles.project}>
      <div className={styles.projectMedia}>
        {item.cover && image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.src} srcSet={image.srcSet} sizes="(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 100vw" alt={item.cover.alt} loading={featured && index === 0 ? "eager" : "lazy"} decoding="async" />
        ) : portraitPair.length ? (
          <div className={styles.evidencePair}>{portraitPair.map((media) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={media.id} src={media.url} alt={media.alt} loading={featured && index === 0 ? "eager" : "lazy"} decoding="async" />
          ))}</div>
        ) : evidenceMedia ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.evidencePreview} src={evidenceMedia.url} alt={evidenceMedia.alt} loading={featured && index === 0 ? "eager" : "lazy"} decoding="async" />
        ) : <CaseStudyArtwork work={item} locale={locale} compact />}
      </div>
      {caption ? <p className={styles.caption}>{caption}</p> : null}
      <div className={styles.projectMeta}>
        <span>{typeLabel(item.workType, locale)}</span>
        {item.role ? <span>{item.role}</span> : null}
      </div>
      <h3 className={styles.projectTitle}>
        <Link href={publicPath(locale, `/work/${item.slug}`)} hrefLang={locale} className={styles.projectLink}>
          <span>{item.title}</span><ArrowUpRight weight="bold" aria-hidden="true" />
        </Link>
      </h3>
      {item.summary ? <p className={styles.summary}>{item.summary}</p> : null}
      {item.technologies.length ? <p className={styles.technology}>{item.technologies.join(" · ")}</p> : null}
    </article>
  );
}

export default async function ProjectsPage({ searchParams }: Props) {
  const params = await searchParams;
  const locale = localeFromValue(params.locale);
  const ui = PUBLIC_UI[locale];
  const [copy, presentation] = await Promise.all([
    getSiteCopy(locale),
    getWorkIndexPresentation(locale),
  ]);
  const { collection: result, contentLocale } = presentation;
  const fallback = contentLocale !== locale;
  const work = result.items;
  const filters = workIndexFilters(params, work);
  const filtered = matchingWork(work, filters);
  const featured = filtered.filter((item) => item.featured);
  const more = filtered.filter((item) => !item.featured);
  const types = Array.from(new Set(work.map((item) => item.workType)));
  const activeFilters = filters.query !== "" || filters.type !== "all";
  const t = locale === "id" ? {
    archive: "Arsip proyek", all: "Semua", search: "Cari proyek", submit: "Cari", clear: "Hapus filter",
    count: `${filtered.length} dari ${work.length} karya`, empty: "Tidak ada proyek yang cocok dengan filter ini.", categories: "Kategori proyek",
  } : {
    archive: "Project archive", all: "All work", search: "Search projects", submit: "Search work", clear: "Clear filters",
    count: `${filtered.length} of ${work.length} ${work.length === 1 ? "project" : "projects"}`, empty: "No projects match these filters.", categories: "Project categories",
  };

  return (
    <div className={`editorial-container ${styles.archive}`}>
      <EditorialReveal>
        <header className={styles.header}>
          <p className={styles.kicker}>{t.archive}</p>
          <div className={styles.masthead}>
            <h1>{copy["work.index"].title}<span aria-hidden="true">.</span></h1>
            <p>{copy["work.index"].intro}</p>
          </div>
          {work.length ? <div className={styles.edition}><span>{locale === "id" ? "Karya terbit" : "Published work"}</span><strong aria-hidden="true">{String(work.length).padStart(2, "0")}</strong><span className="sr-only">{work.length}</span></div> : null}
        </header>
      </EditorialReveal>

      {fallback ? (
        <p className={styles.localeNotice}>
          Terjemahan karya belum tersedia. Daftar berikut ditampilkan dalam bahasa Inggris.{" "}
          <Link href="/work" hrefLang="en" className="font-medium text-primary hover:underline">Buka arsip berbahasa Inggris.</Link>
        </p>
      ) : null}

      {work.length ? (
        <>
          <div className={styles.discovery}>
            <nav aria-label={t.categories} className={styles.filters}>
              {/* The public rewrite caches query-only client transitions; native GET keeps archive URL and results aligned. */}
              {["all", ...types].map((type) => (
                <a key={type} href={archiveHref(locale, filters.query, type)} aria-current={filters.type === type ? "true" : undefined}>
                  {type === "all" ? t.all : typeLabel(type, locale)} <sup>{type === "all" ? work.length : work.filter((item) => item.workType === type).length}</sup>
                </a>
              ))}
            </nav>
            <form action={publicPath(locale, "/work")} className={styles.search} role="search" aria-label={t.search}>
              {filters.type !== "all" ? <input type="hidden" name="type" value={filters.type} /> : null}
              <label className="sr-only" htmlFor="work-query">{t.search}</label>
              <input id="work-query" key={filters.query} type="search" name="q" defaultValue={filters.query} placeholder={t.search} maxLength={120} />
              <button type="submit" aria-label={t.submit} title={t.submit}><MagnifyingGlass weight="bold" aria-hidden="true" /></button>
            </form>
          </div>
          <div className={styles.resultLine}><p>{t.count}</p>{activeFilters ? <a href={publicPath(locale, "/work")}>{t.clear}</a> : null}</div>
          {filtered.length ? (
            <EditorialReveal delay={0.025}>
              {featured.length ? (
                <section lang={contentLocale} className={styles.section}>
                  <h2 className={styles.sectionTitle}>{PUBLIC_UI[contentLocale].selectedWork}</h2>
                  <div className={styles.exhibition}>{featured.map((item, index) => <ExhibitionCard key={item.id} item={item} locale={contentLocale} index={index} featured />)}</div>
                </section>
              ) : null}
              {more.length ? (
                <section lang={contentLocale} className={styles.section}>
                  <h2 className={styles.sectionTitle}>{contentLocale === "id" ? "Proyek lain" : "More projects"}</h2>
                  <div className={styles.secondaryGrid}>{more.map((item, index) => <ExhibitionCard key={item.id} item={item} locale={contentLocale} index={index} featured={false} />)}</div>
                </section>
              ) : null}
            </EditorialReveal>
          ) : <div className={styles.empty}><p>{t.empty}</p></div>}
        </>
      ) : <div className={styles.empty}><p>{result.available ? ui.noWork : ui.contentUnavailable}</p></div>}
    </div>
  );
}
