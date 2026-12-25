import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { PublicWork } from "@/lib/content/public-content";
import { publicPath } from "@/lib/content/public-routes";
import type { Locale } from "@/types/content";

export function WorkPreview({
  item,
  locale,
  showTechnologies = false,
  heading = "h3",
}: {
  item: PublicWork;
  locale: Locale;
  showTechnologies?: boolean;
  heading?: "h2" | "h3";
}) {
  const Heading = heading;
  return (
    <article lang={locale} className="min-w-0 border-t border-border py-6">
      <Heading className="font-display text-2xl font-semibold">
        <Link
          href={publicPath(locale, `/work/${item.slug}`)}
          hrefLang={locale}
          className="group inline-flex items-baseline gap-2 break-words transition-colors duration-150 hover:text-primary focus-visible:text-primary"
        >
          <span>{item.title}</span>
          <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
        </Link>
      </Heading>
      {item.role ? <p className="mt-2 text-sm font-medium text-muted-foreground">{item.role}</p> : null}
      {item.summary ? <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">{item.summary}</p> : null}
      {showTechnologies && item.technologies.length ? (
        <p className="mt-4 break-words text-xs leading-6 text-muted-foreground">{item.technologies.join(" · ")}</p>
      ) : null}
    </article>
  );
}
