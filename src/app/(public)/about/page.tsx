/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import { getSiteCopy } from "@/lib/content/site-content-server";
import {
  getPublicAbout,
  getPublicCapabilities,
  getPublicExperiences,
  getPublicSettings,
} from "@/lib/content/public-content";
import {
  PUBLIC_UI,
  alternateLanguages,
  localeFromValue,
  publicPath,
} from "@/lib/content/public-routes";
import type { Locale } from "@/types/content";
import { responsiveImageProps } from "@/lib/content/public-image";
import { Button } from "@/components/ui/button";
import { EditorialReveal } from "@/components/motion/editorial-reveal";
import styles from "./about.module.css";

interface Props {
  searchParams: Promise<{ locale?: string }>;
}

function formatExperienceDate(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const { locale: rawLocale } = await searchParams;
  const locale = localeFromValue(rawLocale);
  const copy = await getSiteCopy(locale);
  const canonical = publicPath(locale, "/about");

  return {
    title: copy["about.intro"].title,
    description: copy["about.intro"].intro,
    alternates: {
      canonical,
      languages: alternateLanguages("/about"),
    },
    openGraph: {
      locale: locale === "id" ? "id_ID" : "en_US",
      url: canonical,
      title: copy["about.intro"].title,
      description: copy["about.intro"].intro,
    },
  };
}

export default async function AboutPage({ searchParams }: Props) {
  const { locale: rawLocale } = await searchParams;
  const locale = localeFromValue(rawLocale);
  const ui = PUBLIC_UI[locale];

  const [copy, about, experiences, capabilities, settings] =
    await Promise.all([
      getSiteCopy(locale),
      getPublicAbout(locale),
      getPublicExperiences(locale),
      getPublicCapabilities(locale),
      getPublicSettings(),
    ]);

  const current =
    experiences.find((experience) => experience.isCurrent) ??
    experiences[0] ??
    null;
  const cvUrl = settings.cv.url;
  const linkedin = settings.social.linkedin;
  const profileImage = about.photoUrl
    ? responsiveImageProps(about.photoUrl, [320, 480, 640, 800])
    : null;

  const groups = new Map<string, typeof capabilities>();
  for (const capability of capabilities) {
    const group = groups.get(capability.category) ?? [];
    group.push(capability);
    groups.set(capability.category, group);
  }

  return (
    <div className="editorial-container">
      <EditorialReveal>
        <header className={styles.hero + (!(current || profileImage) ? " " + styles.heroTextOnly : "")}>
          <div className="min-w-0 self-center">
            <p className="mb-4 text-sm font-medium tracking-tight text-primary">{copy["home.hero"].name}</p>
            <h1 className={"font-display " + styles.heroTitle}>{copy["about.intro"].title}</h1>
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-muted-foreground sm:text-2xl">
              {copy["about.intro"].intro}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button className="min-h-11 px-4" render={<Link href={publicPath(locale, "/resume")} />} nativeButton={false}>
                <DownloadSimple className="size-4" aria-hidden="true" />{copy.navigation.resume}
              </Button>
              <Button className="min-h-11 px-4" variant="outline" render={<Link href={publicPath(locale, "/contact")} />} nativeButton={false}>
                {copy.navigation.contact}
              </Button>
              {linkedin ? (
                <a href={linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-medium text-primary hover:underline">
                  LinkedIn <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              ) : null}
              {cvUrl ? (
                <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center px-2 text-sm text-muted-foreground hover:text-foreground hover:underline">{ui.downloadFile}</a>
              ) : null}
            </div>
          </div>

          {current || profileImage ? <div className="min-w-0 self-stretch">
            {about.photoUrl && profileImage ? (
              <figure>
                <img src={profileImage.src} srcSet={profileImage.srcSet} sizes="(min-width: 1024px) 380px, 90vw" alt={copy["home.hero"].name} fetchPriority="high" decoding="async" className="aspect-[4/5] max-h-[420px] w-full object-cover" />
              </figure>
            ) : null}
            {current ? (
              <aside className={styles.rolePanel + (profileImage ? " min-h-0" : "")}>
                <p className={styles.rolePanelCopy + " flex items-center gap-2 text-sm"}><span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-[#e89187]" />{current.isCurrent ? ui.currentRole : locale === "id" ? "Peran terakhir" : "Most recent role"}</p>
                <div>
                  <p className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{current.role}</p>
                  <p className={styles.rolePanelCopy + " mt-3 text-base"}>{current.company}</p>
                  <p className={styles.rolePanelCopy + " mt-4 font-mono text-xs"}>{formatExperienceDate(current.startDate, locale)} — {current.isCurrent ? ui.present : current.endDate ? formatExperienceDate(current.endDate, locale) : ""}</p>
                </div>
              </aside>
            ) : null}
          </div> : null}
        </header>
      </EditorialReveal>

      <EditorialReveal delay={0.04}>
        <div className="grid gap-14 py-14 md:py-20 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <section className="min-w-0">
            <h2 className={styles.sectionHeading + " font-display"}>{ui.professionalThroughLine}</h2>
            <div className="mt-6 space-y-6 text-base leading-8 text-muted-foreground">
              {about.bio ? <p className="whitespace-pre-line text-lg leading-relaxed">{about.bio}</p> : null}
              {about.philosophy ? (
                <div className="border-l-2 border-primary pl-5">
                  <h3 className="mb-2 text-base font-semibold text-foreground">{ui.workingApproach}</h3>
                  <p className="whitespace-pre-line">{about.philosophy}</p>
                </div>
              ) : null}
              {!about.bio && !about.philosophy ? (
                <p>
                  {locale === "id" ? "Narasi profil Bahasa Indonesia belum dipublikasikan." : "Profile details are not available yet."}
                  {locale === "id" ? (<>{" "}<Link href="/about" hrefLang="en" className="font-medium text-primary hover:underline">{ui.viewEnglishVersion}</Link></>) : null}
                </p>
              ) : null}
            </div>
          </section>

          <section aria-labelledby="experience-heading" className="min-w-0">
            <h2 id="experience-heading" className={styles.sectionHeading + " font-display"}>{ui.experience}</h2>
            {experiences.length ? (
              <ol className={styles.timeline + " mt-7"}>
                {experiences.map((experience) => (
                  <li key={experience.id} data-current={experience.isCurrent} className={styles.timelineItem}>
                    <p className="mb-2 font-mono text-xs text-muted-foreground">
                      {formatExperienceDate(experience.startDate, locale)} —{" "}
                      {experience.isCurrent ? ui.present : experience.endDate ? formatExperienceDate(experience.endDate, locale) : ""}
                    </p>
                    <h3 className="font-display text-xl font-semibold sm:text-2xl">{experience.role}</h3>
                    <p className="mt-2 text-sm font-medium text-foreground">{experience.company}</p>
                    {experience.description ? <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground">{experience.description}</p> : null}
                  </li>
                ))}
              </ol>
            ) : <p className="mt-6 text-sm text-muted-foreground">{ui.experiencePending}</p>}
          </section>
        </div>
      </EditorialReveal>

      <EditorialReveal delay={0.05}>
        <section className="border-t border-border py-14 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,.75fr)_minmax(0,1.25fr)] lg:gap-20">
            <div>
              <h2 className={styles.sectionHeading + " font-display"}>{ui.capabilities}</h2>
              <p className="mt-4 max-w-sm text-base leading-7 text-muted-foreground">{ui.capabilityNote}</p>
            </div>
            {groups.size ? (
              <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
                {[...groups].map(([category, entries]) => (
                  <section key={category} className={styles.group + " min-w-0"}>
                    <h3 className="mb-4 font-display text-lg font-semibold capitalize">{category.replaceAll("-", " ")}</h3>
                    <ul className="space-y-3">
                      {entries.map((capability) => (
                        <li key={capability.id} className="text-sm">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                            <span className="font-medium">{capability.name}</span>
                            {capability.level ? <span className="text-xs text-muted-foreground">{capability.level}</span> : null}
                          </div>
                          {capability.description ? <p className="mt-1 leading-6 text-muted-foreground">{capability.description}</p> : null}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            ) : <p className="text-sm text-muted-foreground">{ui.capabilitiesPending}</p>}
          </div>
        </section>
      </EditorialReveal>

      {about.hobbies ? (
        <EditorialReveal delay={0.06}>
          <section className="border-t border-border py-14">
            <div className="max-w-3xl">
              <h2 className={styles.sectionHeading + " font-display"}>{ui.outsideWork}</h2>
              <p className="mt-4 whitespace-pre-line text-base leading-8 text-muted-foreground">{about.hobbies}</p>
            </div>
          </section>
        </EditorialReveal>
      ) : null}
    </div>
  );
}
