/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowDownRight, ArrowLeft, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { PublicEvidence, PublicWork } from "@/lib/content/public-content";
import { responsiveImageProps } from "@/lib/content/public-image";
import { PUBLIC_UI, publicPath } from "@/lib/content/public-routes";
import type { Locale } from "@/types/content";
import { CaseStudyArtwork } from "./case-study-artwork";
import { CaseStudyGallery } from "./case-study-gallery";
import { selectCaseStudyMedia } from "../lib/case-study-model";
import { getCaseStudyEvidence } from "../lib/case-study-evidence";
import styles from "./case-study-detail.module.css";

const labels = {
  en: { inThisProject: "In this project", gallery: "Project gallery", projectScope: "Project scope", explore: "Keep exploring", all: "All projects" },
  id: { inThisProject: "Dalam proyek ini", gallery: "Galeri proyek", projectScope: "Lingkup proyek", explore: "Jelajahi karya lainnya", all: "Semua proyek" },
};

const categoryLabels: Record<Locale, Record<string, string>> = {
  en: {
    "project-management": "Project management", product: "Product", engineering: "Engineering",
    "research-design": "Research & design", "case-study": "Case study", tool: "Tool", research: "Research", system: "System",
  },
  id: {
    "project-management": "Manajemen proyek", product: "Produk", engineering: "Rekayasa perangkat lunak",
    "research-design": "Riset & desain", "case-study": "Studi kasus", tool: "Alat", research: "Riset", system: "Sistem",
  },
};
function category(value: string, locale: Locale) {
  return categoryLabels[locale][value] ?? value.replaceAll("-", " ");
}
function formatPeriod(start: string | null, end: string | null, locale: Locale) {
  if (!start) return null;
  const formatter = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", { month: "short", year: "numeric" });
  return `${formatter.format(new Date(start))} – ${end ? formatter.format(new Date(end)) : PUBLIC_UI[locale].present}`;
}
const num = (index: number) => String(index + 1).padStart(2, "0");

function EditorialTitle({ title }: { title: string }) {
  const separator = title.indexOf(" · ");
  if (separator < 0) return title;
  return <><span>{title.slice(0, separator)}</span><span className={styles.titleSubtitle}><span className="sr-only"> · </span>{title.slice(separator + 3)}</span></>;
}

function EvidenceFigure({ evidence, locale, title }: { evidence: PublicEvidence; locale: Locale; title: string }) {
  const ui = PUBLIC_UI[locale];
  return (
    <div className={styles.evidenceItem}>
      <div className={styles.evidenceText}>
        <p className={styles.kicker}>{evidence.type.replaceAll("-", " ")}</p>
        <h3>{evidence.title}</h3>
        {evidence.description ? <p className={styles.prose}>{evidence.description}</p> : null}
        {evidence.sourceDate || evidence.sourceUrl ? (
          <div className={styles.evidenceSource}>
            {evidence.sourceDate ? <span>{ui.sourceDate}: {evidence.sourceDate}</span> : null}
            {evidence.sourceUrl ? (
              <a href={evidence.sourceUrl} target="_blank" rel="noopener noreferrer">{ui.source}<ArrowUpRight aria-hidden="true" size={14} /></a>
            ) : null}
          </div>
        ) : null}
      </div>
      {evidence.media ? <CaseStudyGallery media={[evidence.media]} locale={locale} projectTitle={title} /> : null}
    </div>
  );
}

function WorkTeaser({ item, locale }: { item: PublicWork; locale: Locale }) {
  const image = item.cover ? responsiveImageProps(item.cover.url, [480, 640, 960]) : null;
  return (
    <article className={styles.teaser}>
      <Link className={styles.teaserLink} href={publicPath(locale, `/work/${item.slug}`)} aria-label={item.title}>
        <div className={styles.teaserMedia} aria-hidden="true">
          {image && item.cover ? (
            <img src={image.src} srcSet={image.srcSet} sizes="(min-width: 1024px) 400px, 90vw" alt="" loading="lazy" decoding="async" />
          ) : (
            <CaseStudyArtwork work={item} locale={locale} compact />
          )}
        </div>
        <div className={styles.teaserText}>
          <div>
            <p className={styles.kicker}>{category(item.workType, locale)}</p>
            <h3>{item.title}</h3>
          </div>
          <ArrowUpRight aria-hidden="true" size={23} />
        </div>
      </Link>
    </article>
  );
}

export function CaseStudyDetail({
  work,
  collection,
  locale,
}: {
  work: PublicWork;
  collection: readonly PublicWork[];
  locale: Locale;
}) {
  const ui = PUBLIC_UI[locale];
  const copy = labels[locale];
  const position = collection.findIndex(item => item.id === work.id);
  const index = position >= 0 ? position : 0;
  const ordered = position < 0 ? collection : [...collection.slice(index + 1), ...collection.slice(0, index)];
  const related = ordered.filter(item => item.id !== work.id).slice(0, 3);
  const period = formatPeriod(work.timeframeStart, work.timeframeEnd, locale);
  const supplemental = getCaseStudyEvidence(work.slug, locale);
  const { primary, gallery: managedGallery } = selectCaseStudyMedia(work.cover, work.media);
  const heroMedia = primary ? [primary] : supplemental;
  const gallery = primary ? [...managedGallery, ...supplemental] : managedGallery;
  const hasHeroMedia = heroMedia.length > 0;
  const sections = [
    { id: "context", title: work.source === "legacy" ? ui.implementation : ui.context, body: work.context },
    { id: "issue", title: ui.issue, body: work.challenge },
    { id: "approach", title: ui.approach, body: work.approach },
    { id: "outcome", title: ui.outcome, body: work.outcome },
    { id: "lessons", title: ui.notesLessons, body: work.lessons },
  ].flatMap(section => section.body?.trim() ? [{ ...section, body: section.body }] : []);

  const sectionLinks = [
    ...sections,
    ...(hasHeroMedia ? [{ id: "scope", title: copy.projectScope }] : []),
    ...(work.evidence.length ? [{ id: "evidence", title: ui.evidence }] : []),
    ...(gallery.length ? [{ id: "gallery", title: copy.gallery }] : []),
  ];
  const showSectionIndex = sectionLinks.length >= 3;

  return (
    <article className={styles.caseStudy} lang={locale}>
      <header className={styles.shell}>
        <div className={styles.topline}>
          <Link href={publicPath(locale, "/work")} className={styles.backlink}>
            <ArrowLeft aria-hidden="true" size={17} />
            {ui.allWork}
          </Link>
          <span className={styles.kicker}>{category(work.discipline, locale)} / {category(work.workType, locale)}</span>
          {position >= 0 && collection.length > 1 ? (
            <span className={styles.position} aria-hidden="true">{num(index)} / {String(collection.length).padStart(2, "0")}</span>
          ) : null}
        </div>
        <div className={styles.masthead}>
          <h1><EditorialTitle title={work.title} /></h1>
          <div className={styles.deck}>
            {work.summary ? <p>{work.summary}</p> : null}
            {work.liveUrl || work.repositoryUrl ? (
              <div className={styles.actions}>
                {work.liveUrl ? (
                  <a href={work.liveUrl} target="_blank" rel="noopener noreferrer" className={styles.primaryAction}>
                    {ui.openLiveSite}<ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                ) : null}
                {work.repositoryUrl ? (
                  <a href={work.repositoryUrl} target="_blank" rel="noopener noreferrer" className={work.liveUrl ? styles.secondaryAction : styles.primaryAction}>
                    {ui.viewRepository}<ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
        <div className={styles.hero}>
          {hasHeroMedia ? <CaseStudyGallery media={heroMedia} locale={locale} projectTitle={work.title} hero /> : <CaseStudyArtwork work={work} locale={locale} />}
        </div>
        <dl className={styles.metadata}>
          {work.role ? <div><dt>{ui.role}</dt><dd>{work.role}</dd></div> : null}
          <div><dt>{ui.work}</dt><dd>{category(work.discipline, locale)} · {category(work.workType, locale)}</dd></div>
          {period ? <div><dt>{ui.timeframe}</dt><dd>{period}</dd></div> : null}
          {work.technologies.length ? (
            <div className={styles.tools}><dt>{ui.toolsTechnology}</dt><dd>{work.technologies.join(" · ")}</dd></div>
          ) : null}
        </dl>
      </header>

      {(hasHeroMedia || sections.length || gallery.length || work.evidence.length || work.source === "v2") ? (
        <div className={styles.shell}>
          <div className={styles.contentLayout} data-index={showSectionIndex || undefined}>
            {showSectionIndex ? (
              <aside className={styles.sectionIndex}>
                <nav aria-label={copy.inThisProject}>
                  <p className={styles.kicker}>{copy.inThisProject}</p>
                  {sectionLinks.map((section, i) => (
                    <a key={section.id} href={`#${section.id}`}><span aria-hidden="true">{num(i)}</span>{section.title}</a>
                  ))}
                </nav>
              </aside>
            ) : null}
            <div className={styles.reading}>
              {!sections.length && !work.evidence.length && !gallery.length && work.source === "v2" ? (
                <p className={styles.prose}>{ui.workDetailPending}</p>
              ) : null}
              {sections.map((section, i) => (
                <section id={section.id} key={section.id} className={styles.chapter}>
                  <div className={styles.chapterHead}>
                    <span aria-hidden="true" className={styles.chapterNum}>{num(i)}</span>
                    <h2>{section.title}</h2>
                  </div>
                  <div className={styles.story}>
                    {section.body.split(/\n\s*\n/).map((paragraph, j) => (
                      <p key={j} className={styles.prose}>{paragraph}</p>
                    ))}
                  </div>
                </section>
              ))}
              {hasHeroMedia ? (
                <section className={styles.visualChapter} id="scope" aria-label={copy.projectScope}>
                  <CaseStudyArtwork work={work} locale={locale} />
                </section>
              ) : null}
              {work.evidence.length ? (
                <section id="evidence" className={styles.visualChapter}>
                  <h2 className={styles.visualHeading}>{ui.evidence}</h2>
                  {work.evidence.map(item => <EvidenceFigure key={item.id} evidence={item} locale={locale} title={work.title} />)}
                </section>
              ) : null}
              {gallery.length ? (
                <section id="gallery" className={styles.visualChapter}>
                  <h2 className={styles.visualHeading}>{copy.gallery}</h2>
                  <CaseStudyGallery media={gallery} locale={locale} projectTitle={work.title} />
                </section>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
      {related.length ? (
        <section className={styles.explore}>
          <div className={styles.shell}>
            <div className={styles.exploreHead}>
              <div>
                <p className={styles.kicker}>{ui.nextWork}</p>
                <h2>{copy.explore}</h2>
              </div>
              <Link href={publicPath(locale, "/work")} className={styles.backlink}>{copy.all}<ArrowDownRight aria-hidden="true" size={17} /></Link>
            </div>
            <div className={styles.relatedGrid} data-count={related.length}>
              {related.map(item => <WorkTeaser item={item} key={item.id} locale={locale} />)}
            </div>
          </div>
        </section>
      ) : null}
    </article>
  );
}
