# Senior Full Stack & System Design Guide

Web app pembelajaran berbahasa Indonesia untuk memperkuat pemahaman API, backend, frontend, reliability, dan system design pada level senior/principal.

## Fitur

- Materi dikelompokkan berdasarkan learning track.
- Pencarian mencakup judul, isi, best practices, pitfalls, dan practical rules.
- Konten berorientasi interview sekaligus production reasoning.
- Diagram arsitektur SVG lokal yang ringan dan tajam di mobile.
- Navigasi drawer dan layout mobile-first untuk long-form reading.
- Next-topic navigation dan estimasi waktu baca.
- Kurikulum Java 21 dinamis yang membaca Markdown, source, dan test langsung dari folder materi lokal.
- Kurikulum React dinamis yang membaca ratusan Q&A, gambar, dan latihan kode langsung dari repository lokal.
- Kurikulum AWS SAA-C03 dinamis dengan mode lengkap, Fast Learn, Ultra Fast Learn, visualisasi Mermaid, quiz, dan materi tambahan.
- Reader buku dari repository AI-Book-Learning dengan informasi buku, bab Markdown, dan rangkuman interaktif.
- Resume otomatis ke halaman terakhir melalui state JSON di server, dengan `localStorage` sebagai fallback browser.

## Teknologi

- React 19
- Vite 7
- Lucide React
- Marked + DOMPurify
- CSS native

Materi utama disimpan sebagai data JavaScript dan aset SVG lokal. Section Java, React, dan AWS menggunakan middleware read-only milik Vite untuk membaca sumber lokal secara on-demand; tidak memerlukan database dan tidak menyalin seluruh corpus ke initial bundle.

Track Books membaca setiap folder `public/books/AI-Book-Learning/books/<nama-buku>/output` dari checkout lokal [AI-Book-Learning](https://github.com/jeins/AI-Book-Learning). `README.md` berisi informasi buku, file bab diawali angka seperti `01-chapter-01.md`, dan `rangkuman-interaktif.html` tersedia sebagai halaman interaktif. Gambar di folder output dapat dirujuk dari Markdown dengan path relatif. Materi Markdown dibaca saat halaman dipilih, sementara HTML interaktif ditampilkan dalam iframe.

## Menjalankan Project

### Prasyarat

- Node.js 20.19+ atau 22.12+
- npm

Jika checkout buku belum tersedia, jalankan perintah berikut dari root project.

```bash
git clone https://github.com/jeins/AI-Book-Learning.git public/books/AI-Book-Learning
```

### Development

```bash
npm install
npm run dev
```

Aplikasi tersedia di:

```text
http://localhost:1234
```

Jika aplikasi diakses melalui hostname publik saat menjalankan Vite, isi environment variable `API_GUIDE_ALLOWED_HOSTS` dengan daftar hostname yang dipisahkan koma.

Secara default, sumber section Java dibaca dari `/root/Claude-senior-java-engineer`. Lokasinya dapat diubah tanpa mengedit kode:

```bash
JAVA_GUIDE_SOURCE=/path/to/Claude-senior-java-engineer npm run dev
```

Sumber section React secara default dibaca dari `/root/reactjs-interview-questions` dan dapat diubah dengan:

```bash
REACT_GUIDE_SOURCE=/path/to/reactjs-interview-questions npm run dev
```

Sumber section AWS secara default dibaca dari `/root/AWS-Certified-Solutions-Architect-Associate-SAA-C03` dan dapat diubah dengan:

```bash
AWS_GUIDE_SOURCE=/path/to/AWS-Certified-Solutions-Architect-Associate-SAA-C03 npm run dev
```

State halaman terakhir secara default disimpan di `$XDG_STATE_HOME/api-guide/reading-state.json` (fallback: `/root/.local/state/api-guide/reading-state.json`). Lokasinya dapat diubah dengan `API_GUIDE_READING_STATE_FILE`. File ini merupakan runtime state dan tidak perlu dimasukkan ke Git.

Implementasi ini memakai satu state global sederhana untuk penggunaan pribadi. Endpoint state tidak memiliki akun per pengguna; tambahkan autentikasi dan penyimpanan per-user sebelum aplikasi digunakan oleh banyak orang.

### Production build

```bash
npm ci
npm run build
```

Hasil build berada di folder `dist/`.

### Preview hasil build

```bash
npm run preview
```

Contoh konfigurasi hostname:

```bash
API_GUIDE_ALLOWED_HOSTS=your-domain.example npm run dev
```

## Struktur Project

```text
api-guide/
├── public/
│   └── diagrams/                    # Diagram arsitektur SVG
├── src/
│   ├── App.jsx                      # UI, navigasi, dan materi utama
│   ├── coreSystemDesignConcepts.js  # Aggregator materi System Design Core
│   ├── coreSystemDesignDiagrams.js  # Mapping materi ke diagram
│   ├── systemDesignDiagrams.js      # Mapping diagram studi kasus System Design
│   ├── java/
│   │   └── JavaGuide.jsx             # UI dan state reader Java dinamis
│   ├── react/
│   │   └── ReactGuide.jsx            # UI dan state reader React dinamis
│   ├── aws/
│   │   └── AwsGuide.jsx              # UI dan state reader AWS SAA-C03 dinamis
│   ├── security/
│   │   ├── springSecurityConcepts.js # Materi Spring Security modern
│   │   └── securityDiagrams.js       # Mapping diagram security
│   ├── system-design-core/           # Materi core, dikelompokkan per domain
│   │   ├── deliveryAndRetrieval.js
│   │   ├── distributedData.js
│   │   ├── foundationsAndScale.js
│   │   ├── messagingAndRealtime.js
│   │   ├── productionIncidents.js
│   │   └── reliabilityAndOperations.js
│   ├── main.jsx                     # React entry point
│   └── styles.css                   # Seluruh styling aplikasi
├── AGENTS.md                        # Aturan kerja AI/coding agent
├── index.html
├── package.json
└── vite.config.js
```

`vite.config.js` membangun katalog Java otomatis dari folder bernomor `01-*` sampai `45-*`. File yang sama juga memetakan kategori dan Q&A React dari heading `README.md`, latihan JavaScript/TypeScript, serta gambar lokal. Katalog AWS dibangun otomatis dari modul `01-*` sampai `14-*` dan memetakan lima mode belajar beserta materi tambahan. Semua endpoint bersifat read-only untuk materi; validasi real path mencegah akses ke file di luar masing-masing sumber.

## Struktur Materi

Setiap topik mengikuti bentuk data berikut:

```js
{
  id: 'C01',
  title: 'Judul materi',
  category: 'SYSTEM DESIGN CORE',
  section: 'system-design-core',
  tag: 'data',
  shortDesc: 'Ringkasan singkat',
  detail: 'Core idea dan reasoning',
  springBoot: 'Implementasi praktis',
  comparison: 'Trade-off utama',
  bestPractices: 'Best practices level senior',
  pitfalls: 'Pitfalls dan red flags',
  rule: 'Aturan praktis',
  code: 'Diagram teks atau contoh implementasi'
}
```

Untuk menambahkan diagram:

1. Simpan SVG di `public/diagrams/`.
2. Tambahkan mapping di `src/coreSystemDesignDiagrams.js`.
3. Gunakan caption singkat yang menjelaskan keputusan arsitektur.

## Deployment Saat Ini

Instance live saat ini dijalankan oleh service:

```text
api-guide.service
```

Pemeriksaan dasar di server:

```bash
systemctl status api-guide.service
curl -I http://127.0.0.1:1234
```

Untuk deployment statis yang lebih sederhana, folder `dist/` juga dapat disajikan melalui NGINX, Cloudflare Pages, Netlify, atau layanan static hosting lain.

## Verifikasi Sebelum Merge

```bash
npm ci
npm run build
```

Kemudian cek minimal:

- navigasi desktop dan drawer mobile;
- pencarian materi;
- perpindahan antar-track dan next topic;
- diagram tampil tanpa horizontal overflow;
- halaman dapat dibaca nyaman pada viewport ponsel.

## Catatan Konten

- Bahasa utama adalah Bahasa Indonesia.
- Istilah teknis yang umum dipakai industri dapat tetap menggunakan Bahasa Inggris agar tidak ambigu.
- Q&A React dipertahankan dalam Bahasa Inggris agar selaras dengan sumber dan konteks interview internasional; navigasi serta UI reader tetap berbahasa Indonesia.
- Materi harus menjelaskan alasan, trade-off, failure mode, dan implikasi operasional.
- Diagram dalam repository ini dibuat sebagai aset orisinal untuk project, bukan salinan langsung dari gambar referensi eksternal.

### Atribusi materi Java

Materi pada section Java diadaptasi dari [Claude Senior Java Engineer](https://github.com/msorkhpar/Claude-senior-java-engineer) oleh `msorkhpar`, yang tersedia berdasarkan lisensi [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Atribusi yang sama ditampilkan di dalam reader Java.

### Atribusi materi React

Materi pada section React bersumber dari [React Interview Questions & Answers](https://github.com/sudheerj/reactjs-interview-questions) oleh Sudheer Jonna dan para kontributor, yang tersedia berdasarkan [MIT License](https://github.com/sudheerj/reactjs-interview-questions/blob/master/LICENSE). Atribusi juga ditampilkan di dalam reader React.

### Atribusi materi AWS

Materi pada section AWS bersumber dari [AWS Certified Solutions Architect Associate SAA-C03 Study Guide](https://github.com/ChathurangaVKD/AWS-Certified-Solutions-Architect-Associate-SAA-C03) oleh ChathurangaVKD dan para kontributor, yang tersedia berdasarkan [MIT License](https://github.com/ChathurangaVKD/AWS-Certified-Solutions-Architect-Associate-SAA-C03/blob/main/LICENSE). Atribusi juga ditampilkan di dalam reader AWS.

## Backup ke GitHub

Folder ini sebaiknya dijadikan repository Git mandiri agar project lain dan data workspace tidak ikut terunggah:

```bash
cd /root/.openclaw/workspace/api-guide
git init
git add .
git commit -m "Initial backup of full stack and system design guide"
```

Setelah repository kosong dibuat di GitHub, hubungkan remote dan push sesuai instruksi GitHub. Jangan memasukkan credential, token, file `.env`, `node_modules/`, atau hasil build `dist/`.
