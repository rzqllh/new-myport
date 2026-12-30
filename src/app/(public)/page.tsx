import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { getSiteCopy } from "@/lib/content/site-content-server";
import {
  getPublicAbout,
  getPublicCapabilities,
  getPublicExperiences,
  getPublicInsights,
  getPublicSettings,
  getPublicWork,
  type PublicInsight,
  type PublicWork,
} from "@/lib/content/public-content";
import {
  PUBLIC_UI,
  alternateLanguages,
  localeFromValue,
  publicPath,
} from "@/lib/content/public-routes";
import { responsiveImageProps } from "@/lib/content/public-image";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { WorkTitleTransition } from "@/components/motion/work-title-transition";
import { MagneticLink } from "@/components/motion/magnetic-link";
import { EditorialReveal } from "@/components/motion/editorial-reveal";
import { getCaseStudyEvidence } from "@/features/work";
import type { Locale } from "@/types/content";
import styles from "./landing.module.css";

interface Props {
  searchParams: Promise<{ locale?: string }>;
}

function formatDate(value: string, locale: Locale, full = false) {
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    month: "short",
    ...(full ? { day: "numeric" } : {}),
    year: "numeric",
  }).format(new Date(value));
}

function LandingWork({ item, index, locale }: { item: PublicWork; index: number; locale: Locale }) {
  const media = item.cover ?? getCaseStudyEvidence(item.slug, locale)[0];
  const cover = media ? responsiveImageProps(media.url, [480, 720, 960, 1280]) : null;
  return (
    <article className={cn(styles.workEntry, !media && styles.workTextOnly)} lang={locale}>
      {cover && media ? (
        <figure className={styles.workVisual}>
          {/* CMS and verified local images retain their aspect ratio. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cover.src}
            srcSet={cover.srcSet}
            sizes={index === 0 ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 768px) 35vw, 100vw"}
            alt={media.alt || ""}
            className={styles.projectImage}
            loading="lazy"
            decoding="async"
            width={960}
            height={720}
          />
          {media.caption ? <figcaption className={styles.artCaption}>{media.caption}</figcaption> : null}
        </figure>
      ) : null}
      <div className={styles.workCopy}>
        <h3 className={styles.workTitle}>
          <Link href={publicPath(locale, `/work/${item.slug}`)} className={styles.workTitleLink} transitionTypes={["folio-project"]}>
            <WorkTitleTransition slug={item.slug}><span className={styles.workTitleText}>{item.title}</span></WorkTitleTransition><ArrowUpRight aria-hidden="true" className={styles.workArrow} />
          </Link>
        </h3>
        {item.role ? <p className={styles.workRole}>{item.role}</p> : null}
        {item.summary ? <p className={styles.workSummary}>{item.summary}</p> : null}
        {item.technologies.length ? <p className={styles.workTech}>{item.technologies.slice(0, 5).join(" · ")}</p> : null}
      </div>
    </article>
  );
}

function LandingInsight({ item, locale, lead }: { item: PublicInsight; locale: Locale; lead: boolean }) {
  return (
    <article className={`${styles.insightEntry} ${lead ? styles.insightEntryLead : ""}`}>
      <p className={styles.insightDate}>{item.publishedAt ? formatDate(item.publishedAt, locale, true) : PUBLIC_UI[locale].published}</p>
      <h3 className={styles.insightTitle}>
        <Link href={publicPath(locale, `/insights/${item.slug}`)}>{item.title}</Link>
      </h3>
      {item.excerpt ? <p className={styles.insightExcerpt}>{item.excerpt}</p> : null}
    </article>
  );
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { locale: rawLocale } = await searchParams;
  const locale = localeFromValue(rawLocale);
  const copy = await getSiteCopy(locale);
  const canonical = publicPath(locale, "/");

  return {
    title: { absolute: copy["home.hero"].name },
    description: copy["home.hero"].positioning,
    alternates: { canonical, languages: alternateLanguages("/") },
    openGraph: {
      locale: locale === "id" ? "id_ID" : "en_US",
      url: canonical,
      title: copy["home.hero"].name,
      description: copy["home.hero"].positioning,
    },
  };
}

export default async function HomePage({ searchParams }: Props) {
  const { locale: rawLocale } = await searchParams;
  const locale = localeFromValue(rawLocale);
  const ui = PUBLIC_UI[locale];

  const [copy, work, insights, experiences, capabilities, settings, about] = await Promise.all([
    getSiteCopy(locale),
    getPublicWork(locale),
    getPublicInsights(locale),
    getPublicExperiences(locale),
    getPublicCapabilities(locale),
    getPublicSettings(),
    getPublicAbout(locale),
  ]);

  const hero = copy["home.hero"];
  const workCopy = copy["home.work"];
  const capabilityCopy = copy["home.capabilities"];
  const insightCopy = copy["home.insights"];
  const selectedWork = work.slice(0, 4);
  const feature = selectedWork.find(item => item.cover || getCaseStudyEvidence(item.slug, locale).length);
  const featureMedia = feature ? feature.cover ?? getCaseStudyEvidence(feature.slug, locale)[0] : null;
  const featureMobile = feature && !feature.cover
    ? getCaseStudyEvidence(feature.slug, locale).find(media => media.url.endsWith("yomirra-home-mobile.webp")) ?? getCaseStudyEvidence(feature.slug, locale).find(media => media.role === "editorial-screenshot-portrait")
    : null;
  const featureImage = featureMedia ? responsiveImageProps(featureMedia.url, [640, 960, 1280]) : null;
  const remainingWork = selectedWork.filter(item => item.id !== feature?.id);
  const selectedInsights = insights.slice(0, 3);
  const currentExperience = experiences.find((experience) => experience.isCurrent);
  const visibleCapabilities = capabilities.slice(0, 8);
  const availability = settings.profile.availability || hero.status;
  const cvUrl = settings.cv.url;
  const portrait = about.photoUrl ? responsiveImageProps(about.photoUrl, [360, 640, 960]) : null;

  const focus = (
    <aside className={styles.focus}>
      {currentExperience ? (
        <>
          <p className={styles.focusLabel}>{ui.currentFocus}</p>
          <p className={styles.focusRole}>{currentExperience.role}</p>
          <p className={styles.focusCompany}>{currentExperience.company}</p>
          <p className={styles.focusDate}>{locale === "id" ? "Sejak" : "Since"} {formatDate(currentExperience.startDate, locale)}</p>
        </>
      ) : about.bio ? (
        <>
          <p className={styles.focusLabel}>{ui.professionalThroughLine}</p>
          <p className={styles.focusCopy}>{about.bio}</p>
        </>
      ) : (
        <Link href={publicPath(locale, "/about")} className={styles.focusLink}>{ui.aboutBackground}<ArrowRight aria-hidden="true" size={16} /></Link>
      )}
    </aside>
  );

  return (
    <div className={styles.landing}>
      <section className={cn(styles.frame, styles.hero, feature && styles.featureHero)} aria-labelledby="landing-name">
        <div className={styles.identity}>
          <p className={styles.edition}>
            <span className={styles.editionName}>{locale === "id" ? "Portofolio" : "Portfolio"}</span>
            {settings.profile.location ? <span>{settings.profile.location}</span> : null}
            {availability ? <span>{availability}</span> : null}
          </p>
          <h1 id="landing-name" className={styles.name}>{hero.name}</h1>
          <p className={styles.positioning}>{hero.positioning}</p>
          <div className={styles.heroActions}>
            <MagneticLink href={publicPath(locale, "/work")} className={cn(buttonVariants({ size: "lg" }), "min-h-12 px-5")}>
              {hero.primary_cta}
            </MagneticLink>
            <Link href={publicPath(locale, "/resume")} className={cn(buttonVariants({ size: "lg", variant: "outline" }), "min-h-12 px-5")}>
              {hero.secondary_cta}
            </Link>
            {cvUrl ? <a href={cvUrl} target="_blank" rel="noopener noreferrer" className={styles.download}>{ui.downloadFile}</a> : null}
          </div>
        </div>
        {feature && featureImage && featureMedia ? (
          <article className={styles.featureProject}>
            <figure className={styles.featureFigure}>
              <div className={cn(styles.featureCanvas, featureMobile && styles.featureCanvasPaired)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className={styles.featureDesktop} src={featureImage.src} srcSet={featureImage.srcSet} sizes="(min-width: 992px) 480px, 100vw" alt={featureMedia.alt} fetchPriority="high" decoding="async" />
                {featureMobile ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className={styles.featureMobile} src={featureMobile.url} alt={featureMobile.alt} decoding="async" />
                ) : null}
              </div>
              {featureMedia.caption ? <figcaption className={styles.featureCaption}>{featureMedia.caption}</figcaption> : null}
            </figure>
            <p className={styles.featureKicker}>{locale === "id" ? "Karya pilihan" : "Featured project"}</p>
            <h2 className={styles.featureTitle}>
              <Link href={publicPath(locale, `/work/${feature.slug}`)} transitionTypes={["folio-project"]}><WorkTitleTransition slug={feature.slug}><span>{feature.title}</span></WorkTitleTransition><ArrowUpRight aria-hidden="true" /></Link>
            </h2>
            {feature.summary ? <p className={styles.featureSummary}>{feature.summary}</p> : null}
          </article>
        ) : (
          <div className={cn(styles.identityCover, !portrait && styles.identityTextOnly)}>
          {portrait ? (
            <div className={styles.plate}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...portrait} sizes="(min-width: 992px) 420px, 100vw" alt="" className={styles.portrait} decoding="async" />
            </div>
          ) : null}
            {focus}
          </div>
        )}
        {feature ? <div className={styles.identityContext}>
          {portrait ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img {...portrait} sizes="64px" alt="" className={styles.identityPortrait} loading="lazy" />
          ) : null}
          {focus}
        </div> : null}
      </section>

      {remainingWork.length || !feature ? <section className={styles.workSection} aria-labelledby="selected-work-heading">
        <div className={styles.frame}>
          <EditorialReveal className={styles.sectionHeader}>
            <div>
              <h2 id="selected-work-heading" className={styles.sectionTitle}>{workCopy.title}</h2>
              <p className={styles.sectionIntro}>{workCopy.intro}</p>
            </div>
            <Link href={publicPath(locale, "/work")} className={styles.sectionLink}>{workCopy.cta}<ArrowRight aria-hidden="true" size={16} /></Link>
          </EditorialReveal>
          {remainingWork.length ? (
            <div className={styles.workGrid}>
              {remainingWork.map((item, index) => <LandingWork key={item.id} item={item} index={index} locale={locale} />)}
            </div>
          ) : (
            <p className={styles.empty}>{ui.noWork} {locale === "id" ? <Link href="/work" hrefLang="en">{ui.viewEnglishVersion}</Link> : null}</p>
          )}
        </div>
      </section> : null}

      <section className={styles.howSection} aria-labelledby="how-i-work-heading">
        <div className={`${styles.frame} ${styles.howLayout}`}>
          <div>
            <h2 id="how-i-work-heading" className={styles.sectionTitle}>{capabilityCopy.title}</h2>
            <p className={styles.sectionIntro}>{capabilityCopy.intro}</p>
            <Link href={publicPath(locale, "/about")} className={styles.sectionLink}>{ui.aboutBackground}<ArrowRight aria-hidden="true" size={16} /></Link>
          </div>
          {visibleCapabilities.length ? (
            <ul className={styles.capabilityGrid}>
              {visibleCapabilities.map((capability) => (
                <li key={capability.id} className={styles.capability}>
                  <p className={styles.capabilityName}>{capability.name}</p>
                  <p className={styles.capabilityCategory}>{capability.category.replaceAll("-", " ")}</p>
                  {capability.description ? <p className={styles.capabilityDescription}>{capability.description}</p> : null}
                </li>
              ))}
            </ul>
          ) : <p className={styles.howEmpty}>{ui.capabilitiesPending}</p>}
        </div>
      </section>

      <section className={styles.insightsSection} aria-labelledby="home-insights-heading">
        <div className={styles.frame}>
          <EditorialReveal className={styles.sectionHeader}>
            <div>
              <h2 id="home-insights-heading" className={styles.sectionTitle}>{insightCopy.title}</h2>
              <p className={styles.sectionIntro}>{insightCopy.intro}</p>
            </div>
            <Link href={publicPath(locale, "/insights")} className={styles.sectionLink}>{insightCopy.cta}<ArrowRight aria-hidden="true" size={16} /></Link>
          </EditorialReveal>
          {selectedInsights.length ? (
            <div className={styles.insightsGrid}>
              {selectedInsights.map((item, index) => <LandingInsight key={item.id} item={item} locale={locale} lead={index === 0} />)}
            </div>
          ) : (
            <p className={styles.empty}>{ui.noInsights} {locale === "id" ? <Link href="/insights" hrefLang="en">{ui.viewEnglishVersion}</Link> : null}</p>
          )}
        </div>
      </section>
    </div>
  );
}
