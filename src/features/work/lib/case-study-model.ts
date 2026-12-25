import type { PublicMedia } from "@/lib/content/public-content";
import type { Locale } from "@/types/content";

type Motif = "sequence" | "reader" | "studio" | "analysis" | "tool";
type Tone = "indigo" | "pine" | "sand" | "plum" | "rust" | "teal" | "violet" | "steel" | "ink";
type Copy = { title: string; items: readonly string[] };
type ScopeProfile = { tone: Tone; motif: Motif; en: Copy; id: Copy };

// Scope labels describe the published project and its documented functions;
// these editorial diagrams are not mock screenshots or measured results.
const PROFILES: Record<string, ScopeProfile> = {
  yomirra: {
    tone: "indigo", motif: "reader",
    en: { title: "A connected reading experience", items: ["Multi-source discovery", "Chapter reader", "Library & history", "Offline downloads & sync"] },
    id: { title: "Pengalaman membaca yang terhubung", items: ["Penelusuran multi-sumber", "Baca chapter", "Koleksi & riwayat", "Unduhan & sinkronisasi"] },
  },
  lumina: {
    tone: "pine", motif: "sequence",
    en: { title: "From brief to delivery", items: ["Client briefs", "Production stages", "Deliverables", "Invoicing & payments"] },
    id: { title: "Dari brief hingga pengiriman", items: ["Brief klien", "Tahap produksi", "Hasil pekerjaan", "Tagihan & pembayaran"] },
  },
  "mawmaw-interior": {
    tone: "sand", motif: "studio",
    en: { title: "Showcase and manage studio work", items: ["Project portfolio", "Services & articles", "Consultation", "Content workspace"] },
    id: { title: "Tampilkan dan kelola karya studio", items: ["Portofolio proyek", "Layanan & artikel", "Konsultasi", "Pengelolaan konten"] },
  },
  summai: {
    tone: "plum", motif: "sequence",
    en: { title: "From conversation to notes", items: ["Audio processing", "Groq Whisper transcription", "Gemini summaries"] },
    id: { title: "Dari percakapan menjadi catatan", items: ["Pemrosesan audio", "Transkripsi Groq Whisper", "Ringkasan Gemini"] },
  },
  rangkai: {
    tone: "rust", motif: "tool",
    en: { title: "From discovery to review", items: ["Project discovery", "Requirements", "Architecture & planning", "Review"] },
    id: { title: "Dari eksplorasi hingga peninjauan", items: ["Eksplorasi proyek", "Spesifikasi kebutuhan", "Arsitektur & perencanaan", "Peninjauan"] },
  },
  "hadzkashop-pos": {
    tone: "teal", motif: "sequence",
    en: { title: "Everyday retail operations", items: ["Product catalogue", "Cashier transactions", "Stock movements", "Owner workflow"] },
    id: { title: "Operasional ritel harian", items: ["Katalog produk", "Transaksi kasir", "Pergerakan stok", "Alur pemilik"] },
  },
  forma: {
    tone: "violet", motif: "studio",
    en: { title: "Prepare, refine, export", items: ["Batch image preparation", "Metadata handling", "Watermark & sizing", "Export workflows"] },
    id: { title: "Siapkan, olah, ekspor", items: ["Persiapan gambar massal", "Pengelolaan metadata", "Watermark & ukuran", "Alur ekspor"] },
  },
  voltune: {
    tone: "steel", motif: "tool",
    en: { title: "Inspect before maintenance", items: ["Performance diagnostics", "Network diagnostics", "Storage inspection", "Recovery workflows"] },
    id: { title: "Periksa sebelum pemeliharaan", items: ["Diagnostik kinerja", "Diagnostik jaringan", "Inspeksi penyimpanan", "Alur pemulihan"] },
  },
  "bca-mobile-ui-analysis": {
    tone: "ink", motif: "analysis",
    en: { title: "Research through design alternatives", items: ["Mobile banking interface", "User-Centered Design", "A/B Testing"] },
    id: { title: "Riset melalui alternatif desain", items: ["Antarmuka mobile banking", "Desain berpusat pada pengguna", "Pengujian A/B"] },
  },
};

export function caseStudyProfile(slug: string, locale: Locale) {
  const profile = Object.hasOwn(PROFILES, slug) ? PROFILES[slug] : undefined;
  return profile ? { tone: profile.tone, motif: profile.motif, ...profile[locale] } : null;
}

export function selectCaseStudyMedia(cover: PublicMedia | null, media: readonly PublicMedia[]) {
  const primary = cover ?? media.find(item => item.role === "hero") ?? media[0] ?? null;
  const seenIds = new Set(primary ? [primary.id] : []);
  const seenUrls = new Set(primary ? [primary.url] : []);
  const gallery = media.filter(item => {
    if (seenIds.has(item.id) || seenUrls.has(item.url) || item.role === "cover") return false;
    seenIds.add(item.id);
    seenUrls.add(item.url);
    return true;
  });
  return { primary, gallery };
}

export function isPortraitCapture(media: PublicMedia): boolean {
  return media.role === "editorial-screenshot-portrait";
}

/** CMS media remains authoritative. Curated captures fill the visual opening only when no managed cover exists. */
export function planCaseStudyMedia(
  cover: PublicMedia | null,
  media: readonly PublicMedia[],
  supplemental: readonly PublicMedia[],
): { opening: PublicMedia[]; gallery: PublicMedia[] } {
  const managed = selectCaseStudyMedia(cover, media);
  const ids = new Set([managed.primary, ...managed.gallery].flatMap(item => item ? [item.id] : []));
  const urls = new Set([managed.primary, ...managed.gallery].flatMap(item => item ? [item.url] : []));
  const curated = supplemental.filter(item => {
    if (ids.has(item.id) || urls.has(item.url)) return false;
    ids.add(item.id);
    urls.add(item.url);
    return true;
  });
  if (managed.primary) return { opening: [managed.primary], gallery: [...managed.gallery, ...curated] };

  const candidates = curated.filter(item => item.role !== "editorial-inline");
  const desktop = candidates.find(item => !isPortraitCapture(item));
  const portrait = candidates.find(isPortraitCapture);
  const opening = desktop
    ? [desktop, ...(portrait ? [portrait] : [])]
    : candidates.slice(0, 2);
  const openingIds = new Set(opening.map(item => item.id));
  return { opening, gallery: [...managed.gallery, ...curated.filter(item => !openingIds.has(item.id))] };
}
