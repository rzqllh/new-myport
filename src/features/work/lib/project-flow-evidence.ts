import type { ProjectFlow } from './project-flow-types';

type Locale = 'en' | 'id';
type Text = readonly [en: string, id: string];
type Status = 'implemented' | 'preview' | 'planned';
type EdgeKind = 'primary' | 'data' | 'control' | 'fallback';
type Node = readonly [id: string, label: Text, detail: Text, status?: Status];
type Lane = readonly [id: string, label: Text, nodes: readonly Node[]];
type Edge = readonly [from: string, to: string, kind?: EdgeKind, label?: Text];
type Flow = readonly [kind: ProjectFlow['kind'], title: Text, caption: Text, lanes: readonly Lane[], edges: readonly Edge[]];

const t = (en: string, id: string): Text => [en, id];
const i = 'implemented';
const p = 'preview';

const flows: Record<string, readonly Flow[]> = {
  yomirra: [
    ['journey', t('A reading session across sources', 'Alur membaca lintas sumber'), t('Source-backed reading paths. Offline pages are available only after a successful download; external catalog availability remains separate.', 'Alur berdasarkan kode. Halaman offline tersedia setelah unduhan berhasil; katalog eksternal tetap bergantung pada sumber.'), [
      ['discover', t('Find a title','Cari judul'), [
        ['browse',t('Catalog and filters','Katalog dan filter'),t('Format, status, genre inclusion/exclusion','Format, status, genre masuk/keluar'),i],
        ['title',t('Source-aware title','Judul dengan identitas sumber'),t('Title identity retains the originating source','Identitas judul tetap terkait sumber asal'),i],
      ]],
      ['read',t('Read and return','Baca dan lanjutkan'), [
        ['reader',t('Chapter reader','Pembaca bab'),t('Vertical or paged reading mode','Mode vertikal atau per halaman'),i],
        ['progress',t('Reading progress','Progres membaca'),t('Source/title-specific progress','Progres per sumber dan judul'),i],
      ]],
      ['local',t('Offline path','Jalur offline'), [
        ['download',t('Download pages','Unduh halaman'),t('Keep previously cached pages','Pertahankan halaman yang sudah tercache'),i],
        ['cache',t('Browser cache','Cache browser'),t('Read downloaded pages locally','Baca halaman terunduh secara lokal'),i],
      ]],
    ],[['browse','title','primary'],['title','reader','primary'],['reader','progress','data'],['reader','download','control'],['download','cache','data'],['cache','reader','fallback']]],
  ],
  lumina: [
    ['workflow',t('A creative job from brief to payment','Alur proyek kreatif dari brief ke pembayaran'),t('Project-linked records represent production and commercial progress separately; no client or payment data is shown.', 'Catatan proyek memisahkan progres produksi dan komersial; tidak ada data klien atau pembayaran nyata.'),[
      ['intake',t('Intake','Penerimaan'),[['brief',t('Reusable brief','Brief yang dapat digunakan ulang'),t('Editable sections and fields','Bagian dan field yang bisa disunting'),i],['project',t('Project record','Catatan proyek'),t('Shared project identity','Identitas proyek bersama'),i]]],
      ['production',t('Production','Produksi'),[['session',t('Production session','Sesi produksi'),t('Scheduled activity/assignment','Aktivitas atau penugasan'),i],['deliverable',t('Deliverables and revisions','Hasil dan revisi'),t('Label, quantity, deadline and revisions','Label, jumlah, tenggat, dan revisi'),i]]],
      ['finance',t('Commercial','Komersial'),[['payment',t('Payment records','Catatan pembayaran'),t('Due date and actual payment date','Jatuh tempo dan tanggal pembayaran aktual'),i],['expense',t('Project expenses','Pengeluaran proyek'),t('Cost records linked to the project','Catatan biaya yang terkait proyek'),i]]],
    ],[['brief','project'],['project','session'],['project','deliverable','data'],['session','deliverable'],['project','payment','data'],['project','expense','data']]],
  ],
  'mawmaw-interior': [
    ['journey',t('From studio gallery to consultation','Dari galeri studio ke konsultasi'),t('Public browsing and the studio’s editor are separate paths tied to published project records. Not a built-project outcome claim.','Jalur browsing publik dan editor studio terpisah, terhubung oleh catatan proyek terpublikasi. Bukan klaim hasil bangunan nyata.'),[
      ['visitor',t('Visitor','Pengunjung'),[['gallery',t('Project gallery','Galeri proyek'),t('Cover, description and gallery','Sampul, deskripsi, dan galeri'),i],['detail',t('Project detail','Detail proyek'),t('Related published work','Karya terpublikasi yang terkait'),i],['consult',t('Consultation enquiry','Permintaan konsultasi'),t('Service, space, budget and timeline','Layanan, ruang, anggaran, dan waktu'),i]]],
      ['editor',t('Studio editor','Editor studio'),[['draft',t('Draft project','Draf proyek'),t('Title, slug, category, cover and gallery','Judul, slug, kategori, sampul, dan galeri'),i],['validate',t('Validate and publish','Validasi dan publikasi'),t('Validate record; refresh public page','Validasi catatan; segarkan halaman publik'),i]]],
    ],[['gallery','detail'],['detail','consult'],['draft','validate'],['validate','gallery','data']]],
  ],
  rangkai: [
    ['workflow',t('Choose the work before generating documents','Tentukan kebutuhan sebelum membuat dokumen'),t('Arcwrit composes selected workflows from source integrations; document generation is optional and installation is transactional.', 'Arcwrit menggabungkan alur yang dipilih dari integrasi sumber; pembuatan dokumen opsional dan instalasi bersifat transaksional.'),[
      ['plan',t('Decide','Putuskan'),[['context',t('Fresh or existing project','Proyek baru atau yang ada'),t('Inspect existing context first','Periksa konteks yang sudah ada'),i],['choose',t('Select artifacts','Pilih artefak'),t('Generate or skip each relevant document','Buat atau lewati setiap dokumen relevan'),i],['decision',t('Record decisions','Catat keputusan'),t('Track decisions and scoped exceptions','Catat keputusan dan pengecualian lingkup'),i]]],
      ['install',t('Install workflows','Pasang alur kerja'),[['target',t('Choose agent scope','Pilih lingkup agen'),t('Project or global skills','Skill proyek atau global'),i],['transaction',t('Install with manifest','Pasang dengan manifest'),t('Reject conflicts; rollback if installation fails','Tolak konflik; rollback bila instalasi gagal'),i]]],
    ],[['context','choose'],['choose','decision'],['decision','target','control'],['target','transaction']]],
  ],
  'hadzkashop-pos': [
    ['workflow',t('A checkout and its inventory effects','Checkout dan dampaknya pada stok'),t('Source-level POS flow. Cash completion and pending QRIS payment are not equivalent; no real transaction is represented.', 'Alur POS berdasarkan kode. Pembayaran tunai dan QRIS tertunda tidak setara; tidak ada transaksi nyata.'),[
      ['pos',t('Cashier','Kasir'),[['catalog',t('Product catalog','Katalog produk'),t('Choose product and quantity','Pilih produk dan jumlah'),i],['cart',t('Cart and checkout','Keranjang dan checkout'),t('Request validated server-side','Permintaan divalidasi di server'),i]]],
      ['server',t('Transaction','Transaksi'),[['check',t('Price and stock checks','Pemeriksaan harga dan stok'),t('Read server product records','Baca catatan produk server'),i],['cash',t('Cash completion','Tunai selesai'),t('Record sale and associated stock movement','Catat penjualan dan pergerakan stok'),i],['pending',t('Pending payment','Pembayaran tertunda'),t('Payment needs configured integration','Pembayaran membutuhkan integrasi terkonfigurasi'),i]]],
      ['record',t('Records','Catatan'),[['inventory',t('Inventory movements','Pergerakan persediaan'),t('Stock changes linked to recorded sale','Perubahan stok terkait penjualan'),i],['receipt',t('Receipt records','Catatan struk'),t('Saved transaction can be consulted','Transaksi tersimpan dapat dilihat'),i]]],
    ],[['catalog','cart'],['cart','check'],['check','cash','primary',t('Cash','Tunai')],['check','pending','control',t('QRIS','QRIS')],['cash','inventory','data'],['cash','receipt','data']]],
  ],
  voltune: [
    ['workflow',t('Inspect first, clean second','Periksa dahulu, bersihkan kemudian'),t('Read-only inspection and cleanup preview are distinct from executing deletion. User chooses what to remove.','Pemeriksaan baca-saja dan pratinjau pembersihan berbeda dari pelaksanaan hapus. Pengguna memilih yang dihapus.'),[
      ['inspect',t('Inspect','Periksa'),[['system',t('System readings','Pembacaan sistem'),t('CPU, memory, disks and available sensors','CPU, memori, disk, dan sensor yang tersedia'),i],['scan',t('Recognised development artifacts','Artefak pengembangan yang dikenal'),t('Associate candidates with project context','Hubungkan kandidat ke konteks proyek'),i]]],
      ['decide',t('Review','Tinjau'),[['preview',t('Cleanup preview','Pratinjau pembersihan'),t('Age, size and classification','Usia, ukuran, dan klasifikasi'),i],['confirm',t('Explicit cleanup choice','Pilihan pembersihan eksplisit'),t('Filesystem policy checks before operations','Pemeriksaan kebijakan filesystem sebelum operasi'),i]]],
    ],[['system','scan'],['scan','preview'],['preview','confirm','control']]],
  ],
  'bca-mobile-ui-analysis': [
    ['research',t('Choosing a task before comparing interfaces','Menentukan tugas sebelum membandingkan antarmuka'),t('Research process from verified thesis scope (UCD and A/B testing). No participant count, measured outcome, app screenshot, or bank commission is asserted.','Proses penelitian berdasarkan lingkup skripsi terverifikasi (UCD dan A/B testing). Tidak ada klaim jumlah partisipan, hasil terukur, tangkapan aplikasi, atau pekerjaan untuk bank.'),[
      ['ucd',t('User-centred design','Desain berpusat pada pengguna'),[['task',t('Define banking task','Tentukan tugas perbankan'),t('Clarify information and action required','Perjelas informasi dan aksi yang diperlukan')],['design',t('Compare design alternatives','Bandingkan alternatif desain'),t('Frame alternatives against the task','Nilai alternatif berdasarkan tugas')]]],
      ['ab',t('A/B evaluation','Evaluasi A/B'),[['criteria',t('Set comparison criteria','Tentukan kriteria perbandingan'),t('Consistent task-based criteria','Kriteria berbasis tugas yang konsisten')],['evaluate',t('Evaluate alternatives','Evaluasi alternatif'),t('Use evidence to inform design revision','Gunakan bukti untuk menginformasikan revisi desain')]]],
    ],[['task','design'],['design','criteria'],['criteria','evaluate']]],
  ],
  'xyn-persona-system': [
    ['system',t('One role specification, multiple adapters','Satu spesifikasi peran, banyak adapter'),t('The installer and compiler are source-backed. A generated or installed adapter is not proof of live host dispatch.','Installer dan compiler berdasarkan kode. Adapter yang dihasilkan atau terpasang bukan bukti dispatch host secara langsung.'),[
      ['canonical',t('Canonical role','Peran kanonis'),[['roles',t('Role and competencies','Peran dan kompetensi'),t('Versioned role definitions','Definisi peran berversi'),i],['compiler',t('Adapter generator','Generator adapter'),t('Build runtime-specific artifacts','Bangun artefak khusus runtime'),i]]],
      ['runtime',t('Runtime','Runtime'),[['detect',t('Detect and choose target','Deteksi dan pilih target'),t('Project or user scope','Lingkup proyek atau pengguna'),i],['install',t('Install role artifacts','Pasang artefak peran'),t('Runtime-specific paths and manifest','Jalur dan manifest sesuai runtime'),i]]],
      ['verify',t('Evidence gate','Gerbang bukti'),[['dispatch',t('Observed specialist dispatch','Dispatch spesialis yang diamati'),t('Evidence needed separately from install','Bukti terpisah dari instalasi')],['qa',t('Verify dispatch and QA','Verifikasi dispatch dan QA'),t('Gate inspects evidence ledger','Gerbang memeriksa catatan bukti'),i]]],
    ],[['roles','compiler','data'],['compiler','install','data'],['detect','install'],['install','dispatch','control'],['dispatch','qa','data']]],
  ],
  'xyeena-rig': [
    ['system',t('Policy, effort and evidence around an agent task','Kebijakan, usaha, dan bukti tugas agen'),t('Source-level governance components. Configuration validation is separate from actual host hook enforcement.','Komponen tata kelola berdasarkan kode. Validasi konfigurasi terpisah dari pelaksanaan hook host secara langsung.'),[
      ['route',t('Task interpretation','Interpretasi tugas'),[['prompt',t('User task','Tugas pengguna'),t('Input to intent router','Input ke intent router')],['intent',t('Intent classification','Klasifikasi intensi'),t('Discussion, execution or explicit risk gate','Diskusi, eksekusi, atau gerbang risiko'),i]]],
      ['govern',t('Governance','Tata kelola'),[['policy',t('Policy governor','Pengendali kebijakan'),t('Permission and execution mode','Izin dan mode eksekusi'),i],['budget',t('Effort budget','Anggaran usaha'),t('Measure and reconcile prompt metrics','Ukur dan rekonsiliasi metrik prompt'),i]]],
      ['evidence',t('Evidence','Bukti'),[['claim',t('Observed result','Hasil yang diamati'),t('Do not derive success from configured files','Jangan simpulkan sukses dari file konfigurasi')],['ledger',t('Evidence ledger','Catatan bukti'),t('Classify verification and provenance','Klasifikasi verifikasi dan asal bukti'),i]]],
    ],[['prompt','intent'],['intent','policy'],['intent','budget','data'],['policy','claim','control'],['budget','claim','control'],['claim','ledger','data']]],
  ],
  simpul: [
    ['workflow',t('Dispatch is not acceptance','Dispatch bukan penerimaan'),t('Task state transitions are implemented in the domain model; independent QA is required and a changed tree invalidates prior verification.','Transisi status tugas diimplementasikan pada model domain; QA independen diperlukan dan perubahan tree membatalkan verifikasi lama.'),[
      ['start',t('Plan / dispatch','Rencana / dispatch'),[['freeze',t('Freeze accepted scope','Kunci lingkup yang disepakati'),t('Acceptance criteria and source tree','Kriteria penerimaan dan source tree'),i],['dispatch',t('Dispatch worker','Dispatch worker'),t('Identity and idempotency key','Identitas dan kunci idempotensi'),i]]],
      ['finish',t('A result is not a verdict','Hasil bukan verdict'),[['success',t('Process result','Hasil proses'),t('Check active dispatch and tree','Periksa dispatch dan tree aktif'),i],['qa',t('QA verdict','Verdict QA'),t('Separate evidence against acceptance','Bukti terpisah terhadap kriteria'),i],['verified',t('Verified task','Tugas terverifikasi'),t('Verification tied to current tree','Verifikasi terikat tree saat ini'),i]]],
      ['recover',t('Recovery','Pemulihan'),[['changed',t('Tree revision / interruption','Revisi tree / interupsi'),t('Invalidate old verification or reconcile','Batalkan verifikasi lama atau rekonsiliasi'),i],['checkpoint',t('Recovery checkpoint','Checkpoint pemulihan'),t('Reconcile stale sessions','Rekonsiliasi sesi usang'),i]]],
    ],[['freeze','dispatch'],['dispatch','success'],['success','qa'],['qa','verified'],['success','changed','fallback'],['changed','checkpoint','control'],['checkpoint','freeze','fallback']]],
  ],
  'xyeena-island': [
    ['journey',t('The island expands with the interaction','Island mengembang sesuai interaksi'),t('Window state machine and media/clipboard surfaces are implemented in source; downloadable build is an unsigned experimental Windows alpha.','State machine jendela dan permukaan media/clipboard tersedia dalam kode; build Windows berupa alpha eksperimental tanpa tanda tangan.'),[
      ['interaction',t('Window states','Status jendela'),[['hidden',t('Hidden / dormant','Tersembunyi / dorman'),t('Small inactive footprint','Jejak jendela kecil'),i],['compact',t('Compact / glance','Ringkas / glance'),t('Pointer reveals a compact surface','Pointer membuka permukaan ringkas'),i],['expanded',t('Expanded / pinned','Terbuka / dipasang'),t('Activation or pin controls view size','Aktivasi atau pin mengatur ukuran tampilan'),i]]],
      ['surface',t('Companion surfaces','Permukaan pendamping'),[['media',t('Media sessions','Sesi media'),t('Session selection and playback controls','Pemilihan sesi dan kontrol pemutaran'),i],['clipboard',t('Clipboard surface','Permukaan clipboard'),t('Local clipboard mode','Mode clipboard lokal'),i]]],
    ],[['hidden','compact'],['compact','expanded'],['expanded','media','control'],['expanded','clipboard','control'],['expanded','compact','fallback',t('Collapse','Ciutkan')]]],
  ],
  astralyn: [
    ['system',t('Knowledge, roster and recommendation','Pengetahuan, roster, dan rekomendasi'),t('Prototype source architecture, not a shipped service. Archived preview explicitly marks some proposed features unavailable.','Arsitektur kode prototipe, bukan layanan yang sudah dirilis. Pratinjau arsip secara eksplisit menandai sebagian fitur belum tersedia.'),[
      ['knowledge',t('Data baseline','Dasar data'),[['snapshot',t('Knowledge snapshots','Snapshot pengetahuan'),t('Versioned catalog data','Data katalog berversi'),p],['cache',t('Browser knowledge cache','Cache pengetahuan browser'),t('Inspect and synchronize local snapshots','Periksa dan sinkronisasi snapshot lokal'),p]]],
      ['context',t('Recommendation context','Konteks rekomendasi'),[['roster',t('Roster scope','Lingkup roster'),t('Owned or all-character scope','Lingkup karakter milik atau semua'),p],['context',t('Target conditions','Kondisi target'),t('Weaknesses, mode and knowledge version','Weakness, mode, dan versi pengetahuan'),p]]],
      ['decision',t('Preview decisions','Keputusan pratinjau'),[['recommend',t('Recommendation hook','Hook rekomendasi'),t('Cache by roster and context','Cache berdasarkan roster dan konteks'),p],['ocr',t('OCR entity matcher','Pencocok entitas OCR'),t('Normalize text and score candidates','Normalisasi teks dan nilai kandidat'),p]]],
    ],[['snapshot','cache','data'],['cache','recommend','data'],['roster','recommend','data'],['context','recommend','data'],['cache','ocr','data']]],
  ],
  nara: [
    ['workflow',t('From audio to a reviewed meeting note','Dari audio ke catatan rapat yang ditinjau'),t('High-level steps from prior verified release. Live public landing exists; source and authenticated internals were not accessible in this review.','Langkah tingkat tinggi dari verifikasi rilis sebelumnya. Landing publik tersedia; kode dan internal terautentikasi tidak dapat diakses dalam tinjauan ini.'),[
      ['input',t('Capture','Tangkap'),[['audio',t('Meeting recording','Rekaman rapat'),t('Recording supplied by the user','Rekaman dari pengguna')],['transcript',t('Transcription','Transkripsi'),t('Groq in previously verified release','Groq pada rilis yang sebelumnya diverifikasi')]]],
      ['review',t('Review and output','Tinjau dan keluaran'),[['summary',t('Summary preparation','Penyusunan ringkasan'),t('Gemini in previously verified release','Gemini pada rilis yang sebelumnya diverifikasi')],['export',t('Reviewable exports','Ekspor yang bisa ditinjau'),t('TXT, SRT, VTT, DOCX previously verified','TXT, SRT, VTT, DOCX diverifikasi sebelumnya')]]],
    ],[['audio','transcript'],['transcript','summary','data'],['transcript','export','data'],['summary','export','data']]],
  ],
  portfolio: [
    ['workflow',t('Public reading and editorial publishing','Jalur publik dan publikasi editorial'),t('Public pages and the editorial workspace use the same content authority. Case study screenshots may be captured from a tested fixture build.','Halaman publik dan ruang editorial memakai sumber konten yang sama. Tangkapan case study bisa berasal dari build fixture yang diuji.'),[
      ['editor',t('Editorial workspace','Ruang editorial'),[['draft',t('Edit project or article','Sunting proyek atau artikel'),t('Separate publication state','Status publikasi terpisah'),i],['publish',t('Publish content','Publikasikan konten'),t('Content changes without editing route code','Konten berubah tanpa mengubah kode route'),i]]],
      ['public',t('Public experience','Pengalaman publik'),[['index',t('Browse and search','Jelajah dan cari'),t('Work and insights discoverability','Penemuan karya dan artikel'),i],['detail',t('Project / article page','Halaman proyek / artikel'),t('Deep links, story and related work','Deep link, cerita, dan karya terkait'),i]]],
    ],[['draft','publish'],['publish','index','data'],['index','detail']]],
  ],
  orderly: [
    ['workflow',t('A restaurant order reaches checkout','Pesanan restoran menuju checkout'),t('The source defines branch/table order events and transactional payment handling. No real restaurant or payment is represented.','Kode mendefinisikan event pemesanan cabang/meja serta pembayaran transaksional. Tidak ada restoran atau pembayaran nyata.'),[
      ['order',t('Table service','Layanan meja'),[['open',t('Open branch order','Buka pesanan cabang'),t('Optional table association','Relasi meja opsional'),i],['items',t('Items and modifiers','Item dan modifier'),t('Quantity and modifier prices','Jumlah dan harga modifier'),i]]],
      ['checkout',t('Order and payment','Pesanan dan pembayaran'),[['submit',t('Submit order','Kirim pesanan'),t('Update and publish order event','Perbarui dan terbitkan event pesanan'),i],['pay',t('Record payment','Catat pembayaran'),t('Create payment and update order in a transaction','Buat pembayaran dan perbarui pesanan dalam transaksi'),i],['receipt',t('Receipt presentation','Tampilan struk'),t('POS checkout result','Hasil checkout POS'),i]]],
    ],[['open','items'],['items','submit'],['submit','pay'],['pay','receipt']]],
  ],
  'split-bill-bot': [
    ['workflow',t('One shared session, one settlement','Satu sesi bersama, satu penyelesaian'),t('Source-handler workflow only. No live Telegram group, real expenses or payment transfers are used.','Alur handler berdasarkan kode. Tidak menggunakan grup Telegram nyata, pengeluaran nyata, atau transfer pembayaran.'),[
      ['chat',t('Chat session','Sesi chat'),[['session',t('Start or choose session','Buat atau pilih sesi'),t('Keep gatherings separate','Pisahkan pertemuan'),i],['expense',t('Record expenses','Catat pengeluaran'),t('Transactions linked to selected session','Transaksi terkait sesi terpilih'),i]]],
      ['settle',t('Settlement','Penyelesaian'),[['split',t('Calculate split','Hitung pembagian'),t('Summarize and calculate settlement','Ringkas dan hitung utang piutang'),i],['plan',t('Who owes whom','Siapa berutang kepada siapa'),t('Display settlement plan, not transfer','Tampilkan rencana penyelesaian, bukan transfer'),i],['excel',t('Export workbook','Ekspor workbook'),t('Session records and summary','Catatan sesi dan ringkasan'),i]]],
    ],[['session','expense'],['expense','split','data'],['split','plan'],['split','excel','data']]],
  ],
  'mawmaw-invoice-generator': [
    ['workflow',t('One editable document and its calculated preview','Satu dokumen yang dapat disunting dan pratinjau terhitung'),t('The browser editor calculates document totals. It is not a payment processor or a real client invoice.','Editor browser menghitung total dokumen. Bukan pemroses pembayaran atau invoice klien nyata.'),[
      ['input',t('Editor','Editor'),[['info',t('Document information','Informasi dokumen'),t('Details and stages','Detail dan tahapan'),i],['items',t('Grouped line items','Item dalam kelompok'),t('Quantity and unit price','Jumlah dan harga satuan'),i]]],
      ['result',t('Shared document state','Status dokumen bersama'),[['totals',t('Calculate totals','Hitung total'),t('Subtotal, discount, rounding','Subtotal, diskon, pembulatan'),i],['preview',t('Live document preview','Pratinjau dokumen'),t('Reads the same editor state','Membaca state editor yang sama'),i]]],
    ],[['info','preview','data'],['items','totals','data'],['totals','preview','data']]],
  ],
  'duplicate-image-finder': [
    ['workflow',t('Two visual comparisons, one review list','Dua pemeriksaan visual, satu daftar tinjauan'),t('Source algorithm lists similar image candidates without deleting files; no accuracy benchmark asserted.','Algoritma kode menghasilkan kandidat gambar serupa tanpa menghapus file; tidak ada klaim benchmark akurasi.'),[
      ['input',t('Image inputs','Input gambar'),[['reference',t('Reference image','Gambar referensi'),t('Compare against files in a folder','Bandingkan dengan file di folder'),i],['hash',t('Perceptual hash','Hash perseptual'),t('First similarity check','Pemeriksaan kesamaan pertama'),i]]],
      ['review',t('Review candidate','Tinjau kandidat'),[['sift',t('SIFT feature matching','Pencocokan fitur SIFT'),t('Fallback when hash is outside threshold','Fallback ketika hash di luar ambang'),i],['results',t('Print matching paths','Cetak jalur kandidat'),t('Human decides what to do next','Pengguna memilih tindakan berikutnya'),i]]],
    ],[['reference','hash'],['hash','results','primary',t('Hash match','Hash cocok')],['hash','sift','fallback',t('Outside threshold','Di luar ambang')],['sift','results','data',t('Feature match','Fitur cocok')]]],
  ],
};


// Second views isolate technical data boundaries from the user-facing journeys above.
flows.yomirra = [...flows.yomirra,
  ['system',t('Catalog, account data and offline pages remain separate','Katalog, data akun, dan halaman offline tetap terpisah'),t('Source architecture at 1fb45ee: catalog index can report unavailable, account sync checks ownership, and completed page cache remains source-specific. No active production mode is asserted.','Arsitektur kode 1fb45ee: indeks katalog dapat melaporkan tidak tersedia, sinkronisasi akun memeriksa pemilik, dan cache halaman selesai tetap spesifik sumber. Tidak mengklaim mode produksi aktif.'),[
    ['catalog',t('Discovery service','Layanan penelusuran'),[['query',t('Catalog API','API katalog'),t('Validate filters and source selection','Validasi filter dan pilihan sumber'),i],['index',t('Catalog index','Indeks katalog'),t('Results or explicit unavailable response','Hasil atau respons tidak tersedia eksplisit'),i]]],
    ['account',t('Account boundary','Batas akun'),[['local',t('Local reading state','Status baca lokal'),t('Guest changes stay device-only','Perubahan tamu tetap di perangkat'),i],['owner',t('Owner revision check','Pemeriksaan revisi pemilik'),t('Check expected Firebase user before write','Periksa pengguna Firebase sebelum tulis'),i],['firestore',t('Account library','Pustaka akun'),t('Source-aware Firestore saved-title record','Catatan judul tersimpan Firestore sesuai sumber'),i]]],
    ['offline',t('Downloaded media','Media terunduh'),[['pages',t('Source chapter page requests','Permintaan halaman bab dari sumber'),t('Fetch source/chapter-specific images','Ambil gambar spesifik sumber/bab'),i],['cache',t('Browser page cache','Cache halaman browser'),t('Reuse completed cached pages','Gunakan ulang halaman cache yang selesai'),i]]],
  ],[['query','index','data'],['local','owner','control'],['owner','firestore','data',t('Matching account','Akun cocok')],['pages','cache','data']]],
];

flows.lumina = [...flows.lumina,
  ['system',t('Data boundaries behind the project workspace','Batas data di balik ruang kerja proyek'),t('Source at 130bf73 uses Supabase feature APIs and workspace/project-scoped records. RLS policies are present in the migration, not a claim of a verified production deployment or D1 migration.','Kode 130bf73 memakai API fitur Supabase dan record berlingkup workspace/proyek. Kebijakan RLS tersedia di migrasi, bukan klaim deployment produksi terverifikasi atau migrasi D1.'),[
    ['client',t('React application','Aplikasi React'),[['route',t('Project detail route','Route detail proyek'),t('Sections share project context','Bagian berbagi konteks proyek'),i],['scope',t('Workspace and project IDs','ID workspace dan proyek'),t('Scope passed into feature API calls','Lingkup diteruskan ke panggilan API fitur'),i]]],
    ['features',t('Feature API modules','Modul API fitur'),[['brief',t('Brief API','API brief'),t('Nested sections and fields','Bagian dan field bertingkat'),i],['delivery',t('Deliverable API','API hasil pekerjaan'),t('Items and revision rows','Item dan record revisi'),i],['finance',t('Finance API','API keuangan'),t('Payments and expense records','Catatan pembayaran dan pengeluaran'),i]]],
    ['store',t('Supabase data layer','Lapisan data Supabase'),[['policy',t('Workspace membership RLS','RLS keanggotaan workspace'),t('Migration defines membership checks','Migrasi mendefinisikan pemeriksaan anggota'),i],['rows',t('Scoped relational records','Record relasional berlingkup'),t('Shared project ID links feature records','ID proyek bersama menghubungkan record fitur'),i]]],
  ],[['route','scope'],['scope','brief','data'],['scope','delivery','data'],['scope','finance','data'],['brief','policy','data'],['delivery','policy','data'],['finance','policy','data'],['policy','rows','control']]],
];

flows['mawmaw-interior'] = [...flows['mawmaw-interior'],
  ['system',t('The publishing boundary keeps drafts out of public pages','Batas publikasi menjaga draf dari halaman publik'),t('Source at 7156dd3: editor actions authenticate and validate before Prisma writes; public query gates publication and uses Next.js cache. No claim about current production credentials or deployment.','Kode 7156dd3: aksi editor mengautentikasi dan memvalidasi sebelum tulis Prisma; query publik membatasi publikasi dan memakai cache Next.js. Tidak mengklaim kredensial atau deployment produksi saat ini.'),[
    ['editor',t('Authenticated editing','Penyuntingan terautentikasi'),[['form',t('Project form','Form proyek'),t('Submit title, slug, category and status','Kirim judul, slug, kategori, dan status'),i],['guard',t('Auth + schema validation','Autentikasi + validasi skema'),t('Supabase getUser and project schema','Supabase getUser dan skema proyek'),i]]],
    ['store',t('Content authority','Sumber konten'),[['prisma',t('Prisma project record','Catatan proyek Prisma'),t('Create or update draft/published state','Buat atau ubah status draf/terpublikasi'),i],['refresh',t('Next.js revalidation','Revalidasi Next.js'),t('Refresh public project routes after edit','Segarkan route publik proyek setelah edit'),i]]],
    ['public',t('Public read path','Jalur baca publik'),[['query',t('Slug query and publication check','Query slug dan pemeriksaan publikasi'),t('Unpublished project excluded outside preview','Proyek belum terbit dikecualikan di luar pratinjau'),i],['cache',t('Cached DTO / public page','DTO tercache / halaman publik'),t('Project cache separated by draft state','Cache proyek dipisahkan berdasarkan status draf'),i]]],
  ],[['form','guard','control'],['guard','prisma','data'],['prisma','refresh','control'],['prisma','query','data'],['refresh','cache','control'],['query','cache','data']]],
];

flows['hadzkashop-pos'] = [...flows['hadzkashop-pos'],
  ['system',t('Prevent duplicate checkout writes and stock races','Cegah penulisan checkout ganda dan konflik stok'),t('Source at 6d30943: server transaction locks request identity and inventory rows, then records cash sale or reserves QRIS inventory. Provider configuration and actual payment are not verified here.','Kode 6d30943: transaksi server mengunci identitas permintaan dan record stok, lalu mencatat penjualan tunai atau reservasi stok QRIS. Konfigurasi provider dan pembayaran nyata tidak diverifikasi di sini.'),[
    ['request',t('Checkout input','Input checkout'),[['request',t('Shop, cashier and request ID','Toko, kasir, dan ID permintaan'),t('Identifier ties retries to a checkout','Identifier mengaitkan percobaan ulang ke checkout'),i],['tx',t('Prisma database transaction','Transaksi database Prisma'),t('Request-key transaction lock','Kunci transaksi berdasarkan ID permintaan'),i]]],
    ['guard',t('Consistency boundary','Batas konsistensi'),[['existing',t('Existing request check','Pemeriksaan permintaan yang ada'),t('Reuse matching result; reject different input','Gunakan ulang hasil cocok; tolak input berbeda'),i],['stock',t('Locked product and stock reads','Pembacaan produk dan stok terkunci'),t('Server prices and available quantity','Harga server dan jumlah tersedia'),i]]],
    ['commit',t('Record effects','Catat dampak'),[['cash',t('Cash sale commit','Commit penjualan tunai'),t('Receipt/transaction and inventory movement','Struk/transaksi dan pergerakan stok'),i],['qris',t('QRIS reservation','Reservasi QRIS'),t('Retain pending payment state; configured provider required','Pertahankan status tertunda; perlu provider terkonfigurasi'),i]]],
  ],[['request','tx'],['tx','existing','control'],['existing','stock','control',t('New request','Permintaan baru')],['stock','cash','data',t('Cash','Tunai')],['stock','qris','data',t('QRIS','QRIS')]]],
];

flows.portfolio = [...flows.portfolio,
  ['system',t('Content authority, locale fallback and cache','Sumber konten, fallback bahasa, dan cache'),t('Source supports v2-first reads with a legacy fallback only when primary is unavailable. A successful empty v2 collection remains authoritative. This does not claim a production schema migration.','Kode mendukung pembacaan v2 terlebih dahulu, fallback legacy hanya jika sumber utama tidak tersedia. Koleksi v2 kosong yang berhasil tetap otoritatif. Bukan klaim migrasi skema produksi.'),[
    ['read',t('Public read','Baca publik'),[['request',t('Locale-aware route','Route dengan bahasa'),t('Request project/collection through public content API','Minta proyek/koleksi melalui API konten publik'),i],['primary',t('Primary v2 content','Konten utama v2'),t('Successful result, including empty, is authoritative','Hasil sukses, termasuk kosong, tetap otoritatif'),i],['legacy',t('English legacy fallback','Fallback legacy bahasa Inggris'),t('Only when primary unavailable; label unavailable translation','Hanya ketika utama tidak tersedia; tandai terjemahan yang tidak tersedia'),i]]],
    ['cache',t('Caching / publish','Cache / publikasi'),[['collection',t('Cached public collection','Koleksi publik tercache'),t('Shared public-content cache tag','Tag cache konten publik bersama'),i],['revalidate',t('Authenticated revalidation','Revalidasi terautentikasi'),t('Content changes trigger cache-tag revalidation','Perubahan konten memicu revalidasi tag cache'),i]]],
  ],[['request','primary'],['primary','collection','data',t('Successful read','Baca berhasil')],['primary','legacy','fallback',t('Unavailable','Tidak tersedia')],['legacy','collection','data'],['revalidate','collection','control']]],
];

flows.arcwrit = flows.rangkai;

export function getProjectFlows(slug: string, locale: Locale): readonly ProjectFlow[] {
  const pick = (value: Text) => value[locale === 'id' ? 1 : 0];
  return (Object.hasOwn(flows, slug) ? flows[slug] : []).map(([kind, title, caption, lanes, edges]) => ({
    kind,
    title: pick(title),
    caption: pick(caption),
    lanes: lanes.map(([id, label, nodes]) => ({
      id,
      label: pick(label),
      nodes: nodes.map(([nodeId, nodeLabel, detail, status]) => ({
        id: nodeId, label: pick(nodeLabel), detail: pick(detail), ...(status ? { status } : {}),
      })),
    })),
    edges: edges.map(([from, to, edgeKind, label]) => ({
      from, to, ...(edgeKind ? { kind: edgeKind } : {}), ...(label ? { label: pick(label) } : {}),
    })),
  }));
}
