import type { PublicWork } from "@/lib/content/public-content";
import type { Locale } from "@/types/content";
import { caseStudyProfile } from "../lib/case-study-model";
import styles from "./case-study-artwork.module.css";

const number = (index: number) => String(index + 1).padStart(2, "0");

export function CaseStudyArtwork({
  work,
  locale,
  compact = false,
}: {
  work: PublicWork;
  locale: Locale;
  compact?: boolean;
}) {
  const profile = caseStudyProfile(work.slug, locale);
  const title = profile?.title ?? work.title;
  const items = profile?.items ?? work.technologies.slice(0, 4);
  const scope = locale === "id" ? "Diagram lingkup proyek" : "Project scope diagram";
  const stack = locale === "id" ? "Teknologi" : "Technology";
  const label = profile ? scope : items.length ? stack : (locale === "id" ? "Karya" : "Work");
  return (
    <div
      className={styles.artwork}
      data-tone={profile?.tone ?? "neutral"}
      data-motif={profile?.motif ?? "tool"}
      data-compact={compact || undefined}
    >
      <div className={styles.masthead}>
        <span>{label}</span>
        <span aria-hidden="true" className={styles.mark} />
      </div>
      <div className={styles.composition}>
        <div className={styles.statement}>
          <span className={styles.brand} aria-hidden="true">{profile ? work.title.split(" · ")[0] : ""}</span>
          <p>{title}</p>
        </div>
        {items.length ? (
          <ol className={styles.scopeList}>
            {items.map((item, index) => (
              <li key={item}>
                <span className={styles.itemNumber} aria-hidden="true">{number(index)}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className={styles.discipline}>{work.discipline.replaceAll("-", " ")} · {work.workType.replaceAll("-", " ")}</p>
        )}
      </div>
      <div className={styles.foot}>
        <span>{work.role || work.discipline.replaceAll("-", " ")}</span>
        <span>{work.technologies.slice(0, 3).join(" / ")}</span>
      </div>
    </div>
  );
}
