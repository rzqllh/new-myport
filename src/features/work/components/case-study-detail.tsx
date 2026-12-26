/* eslint-disable @next/next/no-img-element */
import { Fragment } from "react";
import { WorkTitleTransition } from "@/components/motion/work-title-transition";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { PublicEvidence, PublicWork } from "@/lib/content/public-content";
import { parseLegacyWorkStory } from "@/lib/content/legacy-work-description";
import { responsiveImageProps } from "@/lib/content/public-image";
import { PUBLIC_UI, publicPath } from "@/lib/content/public-routes";
import type { Locale } from "@/types/content";
import { CaseStudyGallery } from "./case-study-gallery";
import { ProjectFlowDiagram } from "./project-flow-diagram";
import { getProjectFlows } from "../lib/project-flow-evidence";
import { planCaseStudyMedia } from "../lib/case-study-model";
import { getCaseStudyEvidence } from "../lib/case-study-evidence";
import styles from "./case-study-detail.module.css";

const labels = {
  en: { contents: "Contents", gallery: "Project gallery", more: "More work", all: "All projects", technology: "Technology" },
  id: { contents: "Daftar isi", gallery: "Galeri proyek", more: "Karya lainnya", all: "Semua proyek", technology: "Teknologi" },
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

function EditorialTitle({ title }: { title: string }) {
  const separator = title.indexOf(" · ");
  if (separator < 0) return title;
  return <><span className={styles.projectName}>{title.slice(0, separator)}<span className="sr-only"> · </span></span><span>{title.slice(separator + 3)}</span></>;
}

function EvidenceFigure({ evidence, locale, title }: { evidence: PublicEvidence; locale: Locale; title: string }) {
  const ui = PUBLIC_UI[locale];
  return (
    <div className={styles.evidenceItem}>
      <div className={styles.storyMeasure}>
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
  // Related entries without any genuine media remain typographic links.
  const capture = item.cover ?? getCaseStudyEvidence(item.slug, locale).find(media => media.role === "editorial-screenshot-desktop");
  const image = capture ? responsiveImageProps(capture.url, [480, 640, 960]) : null;
  return (
    <article className={styles.teaser}>
      <Link className={styles.teaserLink} href={publicPath(locale, `/work/${item.slug}`)} aria-label={item.title} transitionTypes={["folio-project"]}>
        {image && capture ? (
          <div className={styles.teaserMedia} aria-hidden="true">
            <img src={image.src} srcSet={image.srcSet} sizes="(min-width: 1024px) 400px, 90vw" alt="" loading="lazy" decoding="async" />
          </div>
        ) : null}
        {!item.cover && capture?.caption ? <p className={styles.teaserCaption}>{capture.caption}</p> : null}
        <div className={styles.teaserText}>
          <div>
            <WorkTitleTransition slug={item.slug}><h3>{item.title}</h3></WorkTitleTransition>
            {item.summary ? <p>{item.summary}</p> : null}
          </div>
          <ArrowRight aria-hidden="true" size={20} />
        </div>
      </Link>
    </article>
  );
}

type StorySection = { id: string | null; title: string | null; paragraphs: string[] };

function storySections(work: PublicWork, locale: Locale): StorySection[] {
  const ui = PUBLIC_UI[locale];
  if (work.source === "legacy") {
    const parsed = parseLegacyWorkStory(work.context);
    if (!parsed.length) return [];
    if (!parsed.some(section => section.heading)) {
      return [{ id: "context", title: ui.implementation, paragraphs: parsed.flatMap(section => section.paragraphs) }];
    }
    return parsed.map(section => ({ id: section.id, title: section.heading, paragraphs: section.paragraphs }));
  }
  return [
    { id: "context", title: ui.context, body: work.context },
    { id: "issue", title: ui.issue, body: work.challenge },
    { id: "approach", title: ui.approach, body: work.approach },
    { id: "outcome", title: ui.outcome, body: work.outcome },
    { id: "lessons", title: ui.notesLessons, body: work.lessons },
  ].flatMap(section => section.body?.trim() ? [{
    id: section.id,
    title: section.title,
    paragraphs: section.body.split(/\n\s*\n/).map(paragraph => paragraph.trim()).filter(Boolean),
  }] : []);
}

function StoryChapter({ section }: { section: StorySection }) {
  const content = (
    <div className={styles.storyMeasure}>
      {section.title && section.id ? <h2 id={section.id + "-heading"}>{section.title}</h2> : null}
      {section.paragraphs.map((paragraph, index) => <p key={index} className={styles.prose}>{paragraph}</p>)}
    </div>
  );
  return section.id ? (
    <section id={section.id} tabIndex={-1} aria-labelledby={section.id + "-heading"} className={styles.chapter}>{content}</section>
  ) : <div className={styles.chapter}>{content}</div>;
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
  const ordered = position < 0 ? collection : [...collection.slice(position + 1), ...collection.slice(0, position)];
  const related = ordered.filter(item => item.id !== work.id).slice(0, 3);
  const period = formatPeriod(work.timeframeStart, work.timeframeEnd, locale);
  const { opening, gallery } = planCaseStudyMedia(work.cover, work.media, getCaseStudyEvidence(work.slug, locale));
  const sections = storySections(work, locale);
  const flows = getProjectFlows(work.slug, locale);
  const titledSections = sections.flatMap(section => section.id && section.title ? [{ id: section.id, title: section.title }] : []);
  const firstTitledIndex = sections.findIndex(section => section.id !== null);
  // With a real legacy narrative, place additional captures after its first authored section.
  // The gallery remains a labeled visual group, not a claim about that particular paragraph.
  const galleryAfter = work.source === "legacy" && gallery.length && titledSections.length > 1 && firstTitledIndex >= 0
    ? firstTitledIndex : -1;
  const flowBlocks = flows.map((flow, index) => {
    const position = Math.max(0, firstTitledIndex) + index;
    return {
      id: index === 0 ? "project-flow" : `project-flow-${index + 1}`,
      title: flow.title,
      // When only one chapter exists, separate the second technical view with the real screenshot gallery.
      after: !sections.length ? -1 : position < sections.length ? position : -2,
      flow,
    };
  });
  const galleryLink = { id: "gallery", title: copy.gallery };
  const sectionLinks = sections.flatMap((section, index) => [
    ...(section.id && section.title ? [{ id: section.id, title: section.title }] : []),
    ...flowBlocks.filter(block => block.after === index).map(({ id, title }) => ({ id, title })),
    ...(galleryAfter === index ? [galleryLink] : []),
  ]);
  sectionLinks.push(...flowBlocks.filter(block => block.after === -1).map(({ id, title }) => ({ id, title })));
  if (work.evidence.length) sectionLinks.push({ id: "evidence", title: ui.evidence });
  if (gallery.length && galleryAfter < 0) sectionLinks.push(galleryLink);
  sectionLinks.push(...flowBlocks.filter(block => block.after === -2).map(({ id, title }) => ({ id, title })));
  const renderFlows = (after: number) => flowBlocks.filter(block => block.after === after).map(block => (
    <section key={block.id} id={block.id} tabIndex={-1} aria-label={block.title} className={styles.visualChapter}>
      <ProjectFlowDiagram flow={block.flow} locale={locale} />
    </section>
  ));
  const showSectionIndex = titledSections.length >= 3;
  const firstGroup = galleryAfter >= 0 && gallery.length > 3 ? gallery.slice(0, 2) : gallery;
  const remainingGroup = gallery.slice(firstGroup.length);
  const gallerySection = firstGroup.length ? (
    <section id="gallery" tabIndex={-1} aria-labelledby="gallery-heading" className={styles.visualChapter}>
      <div className={styles.storyMeasure}><h2 id="gallery-heading" className={styles.visualHeading}>{copy.gallery}</h2></div>
      <CaseStudyGallery media={firstGroup} locale={locale} projectTitle={work.title} />
    </section>
  ) : null;

  return (
    <article className={styles.caseStudy} lang={locale}>
      <header className={styles.shell}>
        <div className={styles.topline}>
          <Link href={publicPath(locale, "/work")} className={styles.backlink} transitionTypes={["folio-project"]}>
            <ArrowLeft aria-hidden="true" size={16} />{ui.allWork}
          </Link>
          <span className={styles.category}>{category(work.discipline, locale)} / {category(work.workType, locale)}</span>
        </div>
        <div className={styles.masthead}>
          <WorkTitleTransition slug={work.slug}><h1><EditorialTitle title={work.title} /></h1></WorkTitleTransition>
          {work.summary ? <p className={styles.deck}>{work.summary}</p> : null}
          {(work.role || period || work.technologies.length) ? (
            <dl className={styles.metadata}>
              {work.role ? <div><dt>{ui.role}</dt><dd>{work.role}</dd></div> : null}
              {period ? <div><dt>{ui.timeframe}</dt><dd>{period}</dd></div> : null}
              {work.technologies.length ? <div><dt>{copy.technology}</dt><dd>{work.technologies.join(" · ")}</dd></div> : null}
            </dl>
          ) : null}
          {work.liveUrl || work.repositoryUrl ? (
            <div className={styles.actions}>
              {work.liveUrl ? <a href={work.liveUrl} target="_blank" rel="noopener noreferrer">{ui.openLiveSite}<ArrowUpRight size={16} aria-hidden="true" /></a> : null}
              {work.repositoryUrl ? <a href={work.repositoryUrl} target="_blank" rel="noopener noreferrer">{ui.viewRepository}<ArrowUpRight size={16} aria-hidden="true" /></a> : null}
            </div>
          ) : null}
        </div>
        {opening.length ? (
          <div className={styles.hero}><CaseStudyGallery media={opening} locale={locale} projectTitle={work.title} hero /></div>
        ) : null}
      </header>

      {(sections.length || gallery.length || work.evidence.length || flows.length || work.source === "v2") ? (
        <div className={styles.shell}>
          <div className={styles.contentLayout} data-index={showSectionIndex || undefined}>
            {showSectionIndex ? (
              <aside className={styles.sectionIndex}>
                <nav aria-label={copy.contents}>
                  <p>{copy.contents}</p>
                  <ul>{sectionLinks.map(section => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ul>
                </nav>
              </aside>
            ) : null}
            <div className={styles.reading}>
              {!sections.length && !work.evidence.length && !gallery.length && !flows.length && work.source === "v2" ? (
                <div className={styles.storyMeasure}><p className={styles.prose}>{ui.workDetailPending}</p></div>
              ) : null}
              {sections.map((section, i) => (
                <Fragment key={section.id ?? `intro-${i}`}>
                  <StoryChapter section={section} />
                  {renderFlows(i)}
                  {galleryAfter === i ? gallerySection : null}
                </Fragment>
              ))}
              {renderFlows(-1)}
              {work.evidence.length ? (
                <section id="evidence" tabIndex={-1} aria-labelledby="evidence-heading" className={styles.visualChapter}>
                  <div className={styles.storyMeasure}><h2 className={styles.visualHeading} id="evidence-heading">{ui.evidence}</h2></div>
                  {work.evidence.map(item => <EvidenceFigure key={item.id} evidence={item} locale={locale} title={work.title} />)}
                </section>
              ) : null}
              {galleryAfter < 0 ? gallerySection : null}
              {remainingGroup.length ? <div className={styles.visualChapter}><CaseStudyGallery media={remainingGroup} locale={locale} projectTitle={work.title} /></div> : null}
              {renderFlows(-2)}
            </div>
          </div>
        </div>
      ) : null}

      {related.length ? (
        <section className={styles.explore}>
          <div className={styles.shell}>
            <div className={styles.exploreHead}>
              <h2>{copy.more}</h2>
              <Link href={publicPath(locale, "/work")} className={styles.backlink} transitionTypes={["folio-project"]}>{copy.all}<ArrowRight aria-hidden="true" size={16} /></Link>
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
