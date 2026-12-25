import type { PublicMedia } from "@/lib/content/public-content";
import type { Locale } from "@/types/content";

/** Actual project build captures, independent of CMS-managed media. */
export function getCaseStudyEvidence(slug: string, locale: Locale): PublicMedia[] {
  const id = locale === "id";
  if (slug === "yomirra") {
    const screenshots = [
      ["settings-light", "Light-mode app preferences", "Preferensi aplikasi tema terang"],
      ["settings-dark", "Dark-mode app preferences", "Preferensi aplikasi tema gelap"],
      ["reader-settings", "Reader controls and preferences", "Kontrol dan preferensi pembaca"],
    ] as const;
    return screenshots.map(([name, enAlt, idAlt], sortOrder) => ({
      id: "yomirra-verified-ui-" + name,
      url: "/work-evidence/yomirra-" + name + ".webp",
      alt: id ? idAlt : enAlt,
      caption: (id ? idAlt + " · Tangkapan pengujian antarmuka (bukan layar produksi terkini)." : enAlt + " · UI verification capture (not the current live screen)."),
      role: "editorial-screenshot-portrait",
      sortOrder,
    }));
  }
  if (slug !== "mawmaw-interior") return [];
  return [{
    id: "mawmaw-revamp-preview-2146bd3a",
    url: "/work-evidence/mawmaw-interior.webp",
    alt: id ? "Pratinjau halaman utama Mawmaw dengan navigasi dan foto interior ilustratif" : "Mawmaw homepage preview with navigation and illustrative interior photography",
    caption: id
      ? "Pratinjau revamp dari build yang telah diuji, bukan versi produksi saat ini. Foto interior bersifat ilustratif."
      : "Revamp preview from a tested build, not the current live version. Interior photography is illustrative.",
    role: "editorial-preview",
    sortOrder: 0,
  }];
}
