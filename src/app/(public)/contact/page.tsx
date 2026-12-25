import type { Metadata } from "next";
import { getSiteCopy } from "@/lib/content/site-content-server";
import { getPublicSettings } from "@/lib/content/public-content";
import {
  PUBLIC_UI,
  alternateLanguages,
  localeFromValue,
  publicPath,
} from "@/lib/content/public-routes";
import { ContactForm } from "@/features/contact";
import { CopyEmailButton } from "@/features/contact";
import { EditorialReveal } from "@/components/motion/editorial-reveal";
import styles from "./contact.module.css";

interface Props {
  searchParams: Promise<{ locale?: string }>;
}

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const { locale: rawLocale } = await searchParams;
  const locale = localeFromValue(rawLocale);
  const copy = await getSiteCopy(locale);
  const canonical = publicPath(locale, "/contact");

  return {
    title: copy["contact.intro"].title,
    description: copy["contact.intro"].intro,
    alternates: {
      canonical,
      languages: alternateLanguages("/contact"),
    },
    openGraph: {
      locale: locale === "id" ? "id_ID" : "en_US",
      url: canonical,
      title: copy["contact.intro"].title,
      description: copy["contact.intro"].intro,
    },
  };
}

export default async function ContactPage({ searchParams }: Props) {
  const { locale: rawLocale } = await searchParams;
  const locale = localeFromValue(rawLocale);
  const ui = PUBLIC_UI[locale];

  const [copy, settings] = await Promise.all([
    getSiteCopy(locale),
    getPublicSettings(),
  ]);

  const email = settings.social.email?.replace(/^mailto:/, "") || "";
  const location = settings.profile.location;
  const availability = settings.profile.availability;

  return (
    <div className="editorial-container py-14 md:py-24">
      <EditorialReveal>
        <div className={styles.layout}>
          <header className="min-w-0">
            <h1 className={styles.heroTitle + " font-display"}>{copy["contact.intro"].title}</h1>
            <p className="mt-6 max-w-lg text-xl leading-relaxed text-muted-foreground">{copy["contact.intro"].intro}</p>

            <dl className="mt-10 space-y-6 text-sm">
              {email ? (
                <div className={styles.channel}>
                  <dt className="mb-3 text-sm text-muted-foreground">{ui.email}</dt>
                  <dd className="flex min-w-0 flex-wrap items-center gap-3">
                    <a href={`mailto:${email}`} className="inline-flex min-h-11 min-w-0 items-center break-all font-display text-lg font-semibold text-primary hover:underline sm:text-xl">
                      {email}
                    </a>
                    <CopyEmailButton email={email} locale={locale} variant="badge" />
                  </dd>
                </div>
              ) : null}
              {location ? (
                <div className={styles.channel}>
                  <dt className="text-sm text-muted-foreground">{ui.location}</dt>
                  <dd className="mt-2 text-base font-medium">{location}</dd>
                </div>
              ) : null}
              {availability ? (
                <div className={styles.channel}>
                  <dt className="text-sm text-muted-foreground">{ui.availability}</dt>
                  <dd className="mt-2 text-base font-medium">{availability}</dd>
                </div>
              ) : null}
            </dl>
          </header>
          <section aria-labelledby="message-heading" className={styles.formPanel}>
            <h2 id="message-heading" className="font-display text-3xl font-semibold tracking-tight">{ui.contactMessage}</h2>
            <p className="mt-3 max-w-md text-base leading-7 text-muted-foreground">{ui.contactMessageHelp}</p>
            <div className="mt-8">
              <ContactForm locale={locale} />
            </div>
          </section>
        </div>
      </EditorialReveal>
    </div>
  );
}
