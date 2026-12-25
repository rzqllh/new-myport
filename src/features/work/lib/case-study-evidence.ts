import type { PublicMedia } from "@/lib/content/public-content";
import type { Locale } from "@/types/content";

type Capture = { file: string; role: "editorial-screenshot-desktop" | "editorial-screenshot-portrait" | "editorial-inline"; en: string; id: string };
type CaptureSet = { captures: readonly Capture[]; note: Record<Locale, string> };

const CAPTURES: Record<string, CaptureSet> = {
  yomirra: {
    captures: [
      { file: "yomirra-filter-desktop", role: "editorial-screenshot-desktop", en: "Desktop catalogue search and filters", id: "Pencarian dan filter katalog desktop" },
      { file: "yomirra-filter-mobile", role: "editorial-screenshot-portrait", en: "The search filter sheet on mobile", id: "Panel filter pencarian pada ponsel" },
      { file: "yomirra-home-mobile", role: "editorial-screenshot-portrait", en: "Discovery and the continue-reading entry on mobile", id: "Penelusuran dan akses melanjutkan bacaan pada ponsel" },
      { file: "yomirra-title-detail-mobile", role: "editorial-screenshot-portrait", en: "Title information and reading actions", id: "Informasi judul dan tindakan membaca" },
      { file: "yomirra-reader-chapters-mobile", role: "editorial-screenshot-portrait", en: "Selecting another chapter in the reader", id: "Memilih chapter lain di pembaca" },
      { file: "yomirra-reader-settings-mobile", role: "editorial-screenshot-portrait", en: "Reader preferences and display controls", id: "Preferensi dan kontrol tampilan pembaca" },
    ],
    note: { en: "Automated QA capture using a test catalogue; not the current live screen.", id: "Tangkapan pengujian otomatis dengan katalog uji, bukan layar produksi terkini." },
  },
  "mawmaw-interior": {
    captures: [
      { file: "mawmaw-candidate-1440-home", role: "editorial-screenshot-desktop", en: "Mawmaw homepage and primary navigation", id: "Beranda dan navigasi utama Mawmaw" },
      { file: "mawmaw-candidate-390-home", role: "editorial-screenshot-portrait", en: "The same homepage on a narrow screen", id: "Beranda yang sama pada layar sempit" },
      { file: "mawmaw-candidate-portfolio-modern-industrial-office", role: "editorial-screenshot-portrait", en: "Detail page for the Modern Industrial Office design concept, not a completed construction project", id: "Halaman detail konsep Modern Industrial Office, bukan dokumentasi konstruksi selesai" },
      { file: "mawmaw-candidate-1440-consultation-panel", role: "editorial-screenshot-desktop", en: "Desktop consultation form", id: "Form konsultasi desktop" },
      { file: "mawmaw-candidate-390-consultation-panel", role: "editorial-screenshot-portrait", en: "Consultation form on mobile", id: "Form konsultasi pada ponsel" },
    ],
    note: { en: "Tested revamp preview, not the current live site. Interior photography is illustrative; no enquiry was submitted.", id: "Pratinjau revamp teruji, bukan situs produksi terkini. Foto interior bersifat ilustratif; tidak ada konsultasi yang dikirim." },
  },
  lumina: {
    captures: [
      { file: "lumina-dashboard-1440", role: "editorial-screenshot-desktop", en: "Project workspace dashboard", id: "Dasbor ruang kerja proyek" },
      { file: "lumina-dashboard-390", role: "editorial-screenshot-portrait", en: "Dashboard on mobile", id: "Dasbor pada ponsel" },
      { file: "lumina-brief-1440", role: "editorial-screenshot-desktop", en: "Configurable project brief and fields", id: "Brief proyek dan kolom yang dapat dikonfigurasi" },
      { file: "lumina-brief-390", role: "editorial-screenshot-portrait", en: "Project brief on mobile", id: "Brief proyek pada ponsel" },
      { file: "lumina-workflow-1440", role: "editorial-screenshot-desktop", en: "Production stages in the project workflow", id: "Tahap produksi dalam alur proyek" },
      { file: "lumina-workflow-390", role: "editorial-screenshot-portrait", en: "Production workflow on mobile", id: "Alur produksi pada ponsel" },
      { file: "lumina-deliverables-1440", role: "editorial-screenshot-desktop", en: "Project deliverables and deadlines", id: "Hasil pekerjaan dan tenggat proyek" },
      { file: "lumina-deliverables-390", role: "editorial-screenshot-portrait", en: "Deliverables on mobile", id: "Hasil pekerjaan pada ponsel" },
    ],
    note: { en: "Local source-build capture with fictional test records, not a live account.", id: "Tangkapan build lokal dengan data uji fiktif, bukan akun produksi." },
  },
  "hadzkashop-pos": {
    captures: [
      { file: "hadzka-catalog-cart-1440", role: "editorial-screenshot-desktop", en: "POS catalogue and cart on desktop", id: "Katalog POS dan keranjang desktop" },
      { file: "hadzka-catalog-cart-390", role: "editorial-screenshot-portrait", en: "Cashier catalogue on mobile", id: "Katalog kasir pada ponsel" },
      { file: "hadzka-cart-390", role: "editorial-screenshot-portrait", en: "Cart quantities and running total", id: "Jumlah produk dan total keranjang" },
    ],
    note: { en: "Actual isolated POS UI capture using a synthetic catalogue; no sale or payment completed.", id: "Tangkapan antarmuka POS terisolasi dengan katalog uji; tidak ada penjualan atau pembayaran yang diselesaikan." },
  },
  rangkai: {
    captures: [
      { file: "arcwrit-cli-1440", role: "editorial-screenshot-desktop", en: "Arcwrit CLI help and dry-run output", id: "Keluaran bantuan CLI dan dry-run Arcwrit" },
      { file: "arcwrit-cli-390", role: "editorial-screenshot-portrait", en: "The same CLI output arranged for a narrow screen", id: "Keluaran CLI yang sama disusun untuk layar sempit" },
    ],
    note: { en: "Actual CLI output typeset for readability; no project files changed.", id: "Keluaran CLI asli yang ditata agar terbaca; tidak ada berkas proyek yang diubah." },
  },
  voltune: {
    captures: [
      { file: "voltune-cli-1440", role: "editorial-screenshot-desktop", en: "Voltune CLI help and read-only disk inspection", id: "Bantuan CLI dan inspeksi penyimpanan read-only Voltune" },
      { file: "voltune-cli-390", role: "editorial-screenshot-portrait", en: "The disk inspection output arranged for a narrow screen", id: "Keluaran inspeksi penyimpanan disusun untuk layar sempit" },
    ],
    note: { en: "Actual output from a synthetic folder on Linux. No cleanup performed; Windows GUI not recorded.", id: "Keluaran asli dari folder uji pada Linux. Tidak ada penghapusan; antarmuka Windows tidak direkam." },
  },

  "xyn-persona-system": {
    captures: [
      { file: "xyn-persona-system-cli-1440", role: "editorial-screenshot-desktop", en: "XYN Persona System target list", id: "Daftar target XYN Persona System" },
      { file: "xyn-persona-system-cli-390", role: "editorial-screenshot-portrait", en: "The same target list typeset for a narrow view", id: "Daftar target yang sama ditata untuk layar sempit" },
    ],
    note: { en: "Actual read-only CLI output at source v1.0.1; no runtime installation or dispatch executed.", id: "Keluaran CLI baca-saja asli pada sumber v1.0.1; tidak memasang atau menjalankan dispatch runtime." },
  },
  "xyeena-rig": {
    captures: [
      { file: "xyeena-rig-cli-1440", role: "editorial-screenshot-desktop", en: "Xyeena Rig validation and capability list", id: "Validasi dan daftar kapabilitas Xyeena Rig" },
      { file: "xyeena-rig-cli-390", role: "editorial-screenshot-portrait", en: "Validation output arranged for a narrow view", id: "Keluaran validasi ditata untuk layar sempit" },
    ],
    note: { en: "Actual v0.5.1 static validation and CLI list; no provider calls or native host enforcement tested.", id: "Validasi statis dan daftar CLI asli v0.5.1; tidak ada panggilan provider atau pengujian enforcement host native." },
  },
  simpul: {
    captures: [
      { file: "simpul-cli-1440", role: "editorial-screenshot-desktop", en: "Simpul policy checks and simulated smoke output", id: "Pemeriksaan kebijakan Simpul dan keluaran smoke simulasi" },
      { file: "simpul-cli-390", role: "editorial-screenshot-portrait", en: "The same simulated check output on a narrow layout", id: "Keluaran pemeriksaan simulasi yang sama pada susunan sempit" },
    ],
    note: { en: "Actual eight passing policy classification tests and offline simulated smoke (FAKE_ONLY_PASS, zero provider/executor calls); not production verification.", id: "Delapan pengujian klasifikasi kebijakan lulus dan smoke simulasi offline asli (FAKE_ONLY_PASS, nol panggilan provider/executor); bukan verifikasi produksi." },
  },
  "xyeena-island": {
    captures: [
      { file: "xyeena-island-expanded-dark", role: "editorial-screenshot-desktop", en: "Expanded dark island view with no playback session", id: "Tampilan island gelap terbuka tanpa sesi pemutaran" },
      { file: "xyeena-island-compact-dark", role: "editorial-inline", en: "Compact island view", id: "Tampilan island ringkas" },
      { file: "xyeena-island-expanded-light", role: "editorial-inline", en: "Expanded light island view", id: "Tampilan island terang terbuka" },
    ],
    note: { en: "Cropped source-repository snapshots of the experimental Windows alpha; no mobile build or production stability implied.", id: "Potongan tangkapan repositori sumber alpha Windows eksperimental; tidak menyatakan build ponsel maupun stabilitas produksi." },
  },
  astralyn: {
    captures: [
      { file: "astralyn-home-1440", role: "editorial-screenshot-desktop", en: "Historical preview home and knowledge baseline", id: "Beranda pratinjau historis dan dasar pengetahuan" },
      { file: "astralyn-home-390", role: "editorial-screenshot-portrait", en: "Preview home on a mobile-size viewport", id: "Beranda pratinjau pada viewport ukuran ponsel" },
      { file: "astralyn-drawer-390", role: "editorial-screenshot-portrait", en: "Preview navigation drawer", id: "Drawer navigasi pratinjau" },
      { file: "astralyn-design-system-1440", role: "editorial-inline", en: "Archived design-system surface", id: "Permukaan design system yang diarsipkan" },
    ],
    note: { en: "Historical committed E2E preview; some features are explicitly unavailable, not a production release.", id: "Pratinjau E2E historis yang disimpan dalam repo; beberapa fitur secara eksplisit belum tersedia, bukan rilis produksi." },
  },
  nara: {
    captures: [
      { file: "nara-landing-1440", role: "editorial-screenshot-desktop", en: "NARA public sign-in surface", id: "Permukaan masuk NARA yang publik" },
      { file: "nara-landing-390", role: "editorial-screenshot-portrait", en: "The public sign-in surface on mobile", id: "Permukaan masuk publik pada ponsel" },
    ],
    note: { en: "Public deployment assets rendered offline without authentication or access to private recordings; workspace and source not captured.", id: "Aset deployment publik dirender offline tanpa autentikasi atau akses rekaman privat; ruang kerja dan kode sumber tidak direkam." },
  },
  portfolio: {
    captures: [
      { file: "portfolio-home-1440", role: "editorial-screenshot-desktop", en: "Tested editorial redesign candidate homepage", id: "Beranda kandidat redesign editorial teruji" },
      { file: "portfolio-home-390", role: "editorial-screenshot-portrait", en: "Candidate homepage at mobile width", id: "Beranda kandidat pada lebar ponsel" },
      { file: "portfolio-work-1440", role: "editorial-screenshot-desktop", en: "Candidate work collection", id: "Koleksi karya kandidat" },
      { file: "portfolio-case-390", role: "editorial-screenshot-portrait", en: "Candidate project detail on mobile", id: "Detail proyek kandidat pada ponsel" },
    ],
    note: { en: "Actual tested candidate 944c062 against fixture content; not the production deployment.", id: "Kandidat teruji 944c062 dengan konten fixture; bukan deployment produksi." },
  },
  "split-bill-bot": {
    captures: [
      { file: "split-bill-bot-local-evidence", role: "editorial-screenshot-desktop", en: "Local split, settlement and workbook verification", id: "Verifikasi pembagian, penyelesaian, dan workbook lokal" },
    ],
    note: { en: "Actual original handler output and verified spreadsheet cells using synthetic records. No Telegram, Firestore or AI calls; no real group data.", id: "Keluaran handler asli dan sel spreadsheet terverifikasi dengan catatan sintetis. Tidak ada panggilan Telegram, Firestore, atau AI; tanpa data grup nyata." },
  },
  "mawmaw-invoice-generator": {
    captures: [
      { file: "mawmaw-invoice-preview-1440", role: "editorial-screenshot-desktop", en: "Invoice editor and preview using a synthetic document", id: "Editor dan pratinjau invoice dengan dokumen sintetis" },
      { file: "mawmaw-invoice-items-390", role: "editorial-screenshot-portrait", en: "Item editor at mobile width", id: "Editor item pada lebar ponsel" },
      { file: "mawmaw-invoice-items-1440", role: "editorial-inline", en: "Grouped item fields and totals", id: "Kolom item berkelompok dan total" },
    ],
    note: { en: "Actual local production build and verified local JSON export with a synthetic draft; no client invoice or payment.", id: "Build produksi lokal asli dan ekspor JSON lokal terverifikasi dengan draf sintetis; bukan invoice klien atau pembayaran nyata." },
  },
  "duplicate-image-finder": {
    captures: [
      { file: "duplicate-image-finder-local-evidence", role: "editorial-screenshot-desktop", en: "Synthetic reference and local similarity-check results", id: "Referensi sintetis dan hasil pencocokan kesamaan lokal" },
    ],
    note: { en: "Actual CLI output from five synthetic candidates; three detected and two unrelated candidates excluded in this fixture, not a benchmark. No files deleted.", id: "Keluaran CLI asli dari lima kandidat sintetis; tiga terdeteksi dan dua kandidat tidak terkait dikecualikan pada fixture ini, bukan benchmark. Tidak ada file dihapus." },
  },
};

/** Curated project build/CLI captures, independent of CMS-managed media. No placeholder for unrecorded projects. */
export function getCaseStudyEvidence(slug: string, locale: Locale): PublicMedia[] {
  if (!Object.hasOwn(CAPTURES, slug)) return [];
  const { captures, note } = CAPTURES[slug];
  return captures.map((capture, sortOrder) => ({
    id: slug + ":" + capture.file,
    url: "/work-evidence/" + capture.file + ".webp",
    alt: capture[locale],
    caption: capture[locale] + ". " + note[locale],
    role: capture.role,
    sortOrder,
  }));
}
