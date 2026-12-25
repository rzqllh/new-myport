import type { Locale } from "@/types/content";

export const SITE_CONTENT_NAMESPACES = [
  "navigation",
  "home.hero",
  "home.work",
  "home.capabilities",
  "home.insights",
  "about.intro",
  "about.profile",
  "work.index",
  "insights.index",
  "contact.intro",
  "footer",
] as const;

export type SiteContentNamespace =
  (typeof SITE_CONTENT_NAMESPACES)[number];

export interface SiteContentDefinition {
  label: string;
  description: string;
  fields: ReadonlyArray<{
    key: string;
    label: string;
    multiline?: boolean;
  }>;
}

export const SITE_CONTENT_DEFINITIONS: Record<
  SiteContentNamespace,
  SiteContentDefinition
> = {
  navigation: {
    label: "Navigation",
    description: "Public navigation labels. Routes stay stable.",
    fields: [
      { key: "work", label: "Work" },
      { key: "about", label: "About" },
      { key: "insights", label: "Insights" },
      { key: "contact", label: "Contact" },
      { key: "resume", label: "Resume" },
    ],
  },
  "home.hero": {
    label: "Home · Hero",
    description: "Primary identity and positioning on the home page.",
    fields: [
      { key: "status", label: "Availability / status" },
      { key: "name", label: "Display name" },
      { key: "positioning", label: "Positioning", multiline: true },
      { key: "primary_cta", label: "Primary CTA" },
      { key: "secondary_cta", label: "Secondary CTA" },
    ],
  },
  "home.work": {
    label: "Home · Work",
    description: "Introduction for selected Work.",
    fields: [
      { key: "title", label: "Section title" },
      { key: "intro", label: "Section introduction", multiline: true },
      { key: "cta", label: "View-all CTA" },
    ],
  },
  "home.capabilities": {
    label: "Home · Capabilities",
    description: "Bridge between project delivery, systems thinking, and implementation.",
    fields: [
      { key: "title", label: "Section title" },
      { key: "intro", label: "Section introduction", multiline: true },
    ],
  },
  "home.insights": {
    label: "Home · Insights",
    description: "Introduction for selected Insights.",
    fields: [
      { key: "title", label: "Section title" },
      { key: "intro", label: "Section introduction", multiline: true },
      { key: "cta", label: "View-all CTA" },
    ],
  },
  "about.intro": {
    label: "About · Intro",
    description: "Opening statement for the About page.",
    fields: [
      { key: "title", label: "Page title" },
      { key: "intro", label: "Introduction", multiline: true },
    ],
  },
  "about.profile": {
    label: "About · Profile",
    description:
      "Professional narrative and optional outside-work copy. Author English and Indonesian independently from the same facts.",
    fields: [
      { key: "bio", label: "Professional through-line", multiline: true },
      { key: "philosophy", label: "Working approach", multiline: true },
      { key: "hobbies", label: "Outside work", multiline: true },
    ],
  },
  "work.index": {
    label: "Work index",
    description: "Opening copy for the Work collection.",
    fields: [
      { key: "title", label: "Page title" },
      { key: "intro", label: "Introduction", multiline: true },
    ],
  },
  "insights.index": {
    label: "Insights index",
    description: "Opening copy for the Insights collection.",
    fields: [
      { key: "title", label: "Page title" },
      { key: "intro", label: "Introduction", multiline: true },
    ],
  },
  "contact.intro": {
    label: "Contact",
    description: "Opening copy above the contact methods.",
    fields: [
      { key: "title", label: "Page title" },
      { key: "intro", label: "Introduction", multiline: true },
    ],
  },
  footer: {
    label: "Footer",
    description: "Final public-site statement and actions.",
    fields: [
      { key: "heading", label: "Heading" },
      { key: "body", label: "Body", multiline: true },
      { key: "contact_cta", label: "Contact CTA" },
      { key: "resume_cta", label: "Resume CTA" },
    ],
  },
};

export type SiteCopyBundle = Record<
  SiteContentNamespace,
  Record<string, string>
>;

const en: SiteCopyBundle = {
  navigation: {
    work: "Work",
    about: "About",
    insights: "Insights",
    contact: "Contact",
    resume: "Resume",
  },
  "home.hero": {
    status: "",
    name: "Hafizh Rizqullah Prasetya",
    positioning:
      "I coordinate IT and network infrastructure projects and build web products.",
    primary_cta: "View work",
    secondary_cta: "Resume",
  },
  "home.work": {
    title: "Selected work",
    intro:
      "Web products, development tools and research I have worked on.",
    cta: "View all work",
  },
  "home.capabilities": {
    title: "How I work",
    intro:
      "I track project milestones and risks, clarify requirements and work with implementation teams. I also design and develop web products.",
  },
  "home.insights": {
    title: "Insights",
    intro:
      "Notes from projects, technical exploration, research, and day-to-day project practice.",
    cta: "View all insights",
  },
  "about.intro": {
    title: "About",
    intro:
      "I work in IT project management and stay close to the product and technical details that affect delivery.",
  },
  "about.profile": {
    bio: "",
    philosophy: "",
    hobbies: "",
  },
  "work.index": {
    title: "Work",
    intro:
      "Projects, tools and research, with a description of what I built or studied.",
  },
  "insights.index": {
    title: "Insights",
    intro:
      "Notes from real projects, technical exploration, research, and day-to-day project practice.",
  },
  "contact.intro": {
    title: "Contact",
    intro:
      "For project, product or engineering discussions, send a message or email me.",
  },
  footer: {
    heading: "Let's talk.",
    body:
      "Open to discussions about IT project delivery, web development and UI/UX.",
    contact_cta: "Contact me",
    resume_cta: "View resume",
  },
};

const id: SiteCopyBundle = {
  navigation: {
    work: "Karya",
    about: "Tentang",
    insights: "Insight",
    contact: "Kontak",
    resume: "CV",
  },
  "home.hero": {
    status: "",
    name: "Hafizh Rizqullah Prasetya",
    positioning:
      "Saya mengoordinasikan proyek IT dan infrastruktur jaringan, sekaligus mengembangkan produk web.",
    primary_cta: "Lihat karya",
    secondary_cta: "CV",
  },
  "home.work": {
    title: "Pilihan karya",
    intro:
      "Produk web, alat pengembangan, dan riset yang saya kerjakan.",
    cta: "Lihat semua karya",
  },
  "home.capabilities": {
    title: "Cara saya bekerja",
    intro:
      "Saya memantau milestone dan risiko proyek, merapikan kebutuhan, dan berkoordinasi dengan tim implementasi. Saya juga merancang dan mengembangkan produk web.",
  },
  "home.insights": {
    title: "Insight",
    intro:
      "Catatan dari proyek, eksplorasi teknis, riset, dan praktik kerja yang benar-benar dijalani.",
    cta: "Lihat semua insight",
  },
  "about.intro": {
    title: "Tentang",
    intro:
      "Saya bekerja di pengelolaan proyek IT dan tetap cukup dekat dengan detail produk maupun teknis yang berpengaruh ke delivery.",
  },
  "about.profile": {
    bio: "",
    philosophy: "",
    hobbies: "",
  },
  "work.index": {
    title: "Karya",
    intro:
      "Proyek, alat pengembangan, dan riset, beserta penjelasan pekerjaan yang saya lakukan.",
  },
  "insights.index": {
    title: "Insight",
    intro:
      "Catatan dari proyek, eksplorasi teknis, riset, dan praktik kerja sehari-hari.",
  },
  "contact.intro": {
    title: "Kontak",
    intro:
      "Untuk diskusi proyek, produk, atau pekerjaan teknis, kirim pesan atau hubungi saya melalui email.",
  },
  footer: {
    heading: "Mari berdiskusi.",
    body:
      "Terbuka untuk diskusi tentang delivery proyek IT, pengembangan web, dan UI/UX.",
    contact_cta: "Hubungi saya",
    resume_cta: "Lihat CV",
  },
};

export const SITE_COPY_DEFAULTS: Record<Locale, SiteCopyBundle> = {
  en,
  id,
};

export function mergeSiteCopy(
  locale: Locale,
  rows: Array<{ namespace: string; content: Record<string, unknown> }>
) {
  const base = structuredClone(SITE_COPY_DEFAULTS[locale]);

  for (const row of rows) {
    if (!SITE_CONTENT_NAMESPACES.includes(row.namespace as SiteContentNamespace)) {
      continue;
    }

    const namespace = row.namespace as SiteContentNamespace;
    const values = Object.fromEntries(
      Object.entries(row.content ?? {}).filter(
        (entry): entry is [string, string] => typeof entry[1] === "string"
      )
    );

    base[namespace] = { ...base[namespace], ...values };
  }

  return base;
}
