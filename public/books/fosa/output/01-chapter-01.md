---
title: "Chapter 1 — Introduction"
---

# Chapter 1 — Introduction

Sumber: `1Fundamentals of Software Architecture.pdf`, hlm. cetak 1–13.

Mengapa menjalankan setiap layanan pada mesin dan database tersendiri terdengar masuk akal bagi satu tim, tetapi terlalu mahal bagi tim lain? Pada pembuka bab (hlm. 1–2), penulis membayangkan usulan itu diajukan saat lisensi server masih menjadi komponen biaya besar. Open source dan praktik DevOps kemudian mengubah perhitungannya. Keputusan arsitektur selalu membawa asumsi tentang lingkungan tempat sistem akan dibangun dan dioperasikan.

## Defining Software Architecture

**Isi buku (hlm. 2–6).** Empat dimensi membantu kita membaca struktur sistem. *Architecture characteristics* menyatakan kualitas yang harus dipenuhi agar sistem berhasil. *Logical components* membagi perilaku bisnis ke dalam tanggung jawab yang dapat dinamai. Keduanya memberi dasar untuk memilih *architecture style*, pola susunan dan hubungan bagian sistem. *Architecture decisions* menetapkan aturan yang membatasi implementasi dan menjelaskan alasan batas itu diperlukan.

| Dimensi | Ilustrasi tambahan pada aplikasi lelang | Pertanyaan saat review |
|---|---|---|
| Characteristics | Penawar perlu segera mengetahui apakah tawarannya diterima. | Berapa lama penawar bersedia menunggu saat lelang ramai? |
| Logical components | Penerimaan tawaran memeriksa lelang masih terbuka. Riwayat menampilkan tawaran terdahulu. | Siapa yang berwenang menerima atau menolak tawaran? |
| Style | Tim kecil memulai dengan aplikasi berlapis yang dirilis bersama. | Apakah satu unit rilis masih memenuhi kebutuhan tim? |
| Decisions | Layar mengirim perintah melalui layanan penerimaan tawaran. | Bagaimana aturan penutupan lelang tetap berlaku bagi semua layar? |

**Contoh dari buku, diadaptasi.** Dalam sistem berlapis, tim membatasi akses database ke lapisan Business dan Services. Ketika tampilan membutuhkan data, permintaan melewati batas tersebut. Tim dapat mengganti skema penyimpanan selama kontrak yang dipakai tampilan tetap terpenuhi.

![The Presentation layer requests data through Business or Services. Only those two layers can access the database directly.](visual/01-akses-data.svg)

*Ilustrasi tambahan berdasarkan Figure 1-5, hlm. 5–6.* Perhatikan panah kedua. Di sinilah pengetahuan tentang skema ditempatkan. Menambahkan kueri SQL langsung pada layar menciptakan tempat kedua yang harus diperiksa saat skema berubah. Gambar menunjukkan batas akses, bukan seluruh urutan lapisan aplikasi.


## Laws of Software Architecture

**Isi buku (hlm. 6–8).** Penulis memakai tiga hukum untuk menelaah keputusan.

1. **Setiap pilihan membawa trade-off.** Perbaikan pada satu sifat dapat menambah biaya atau melemahkan sifat lain. Jika suatu pilihan tampak unggul dalam segala hal, cari pihak atau tahap operasi yang biayanya terlewat. Ulangi analisis saat situasi berubah. *Contoh adaptasi buku:* koordinasi antarlayanan lewat reaksi masing-masing terhadap event bisa cocok untuk satu alur, lalu menyulitkan tim saat harus mengikuti alur lain yang lebih rumit.
2. **Alasan keputusan lebih penting daripada petunjuk implementasinya.** Kode memperlihatkan jalur yang dipilih. Untuk menilai apakah jalur itu masih tepat, penerus tim juga memerlukan konteks dan alternatif yang dulu dipertimbangkan. *Ilustrasi tambahan:* aturan akses pada diagram baru dapat dievaluasi dengan baik setelah tim tahu bahwa skema sering berubah dan ada beberapa layar yang menggunakannya.
3. **Sebagian besar keputusan berada pada spektrum.** Ada pilihan antara dua ekstrem. *Ilustrasi tambahan:* tim dapat mempertahankan satu unit rilis untuk penerimaan tawaran sambil memisahkan pekerjaan analitik yang pola bebannya berbeda. Tim perlu menyebut bagian mana yang layak dipisah dan biaya operasi apa yang timbul.

**Perspektif praktis.** Untuk keputusan di atas, catat apa yang akan memicu evaluasi ulang. Misalnya, jika laporan analitik mulai memperlambat penerimaan tawaran, ukur latensi saat laporan berjalan dan saat dihentikan. Hasilnya membantu tim memutuskan apakah isolasi beban sepadan dengan biaya tambahan.


## Expectations of an Architect

**Isi buku (hlm. 8–12).** Cakupan jabatan architect berbeda antarorganisasi. Delapan tanggung jawab berikut membantu menilai pekerjaannya dari pengaruh keputusan terhadap sistem dan orang yang menjalankannya.

### Make Architecture Decisions

**Isi buku (hlm. 8–9).** Architect menetapkan batas yang membantu tim memilih teknologi dengan mempertimbangkan kualitas yang dibutuhkan. **Contoh adaptasi buku.** Architect mensyaratkan pendekatan UI reaktif, lalu tim membandingkan framework yang memenuhinya. Menentukan satu produk masuk akal bila karakteristik penting memang bergantung pada produk itu. Tim perlu dapat menjelaskan ketergantungan tersebut.

### Continually Analyze the Architecture

**Isi buku (hlm. 9).** *Architecture vitality* menilai apakah struktur yang dulu tepat masih mendukung bisnis sekarang. Perubahan kecil yang sah secara lokal bisa perlahan menurunkan kualitas sistem (*structural decay*). **Contoh adaptasi buku.** Developer dapat mengubah fitur dalam sehari, tetapi verifikasi dan rilis memakan waktu berminggu-minggu. Untuk memahami kelincahan yang dirasakan pengguna, ikuti perubahan sampai benar-benar tersedia di produksi.

### Keep Current with Latest Trends

**Isi buku (hlm. 9).** Keputusan arsitektur dapat bertahan bertahun-tahun. Architect perlu menyadari perkembangan yang mengubah asumsi keputusan itu. **Contoh adaptasi buku.** Munculnya penyimpanan dan deployment berbasis cloud memperluas pilihan penempatan sistem. **Perspektif praktis.** Saat menilai tawaran platform baru, ambil satu asumsi keputusan lama, misalnya waktu penyediaan kapasitas, lalu periksa apakah perubahan itu cukup berarti bagi beban aplikasi.

### Ensure Compliance with Decisions

**Isi buku (hlm. 10).** Keputusan perlu didokumentasikan, dikomunikasikan, dan diperiksa selama pengembangan. **Contoh adaptasi buku.** Developer mempercepat tampilan dengan membaca database langsung. Halaman tetap berfungsi sampai nama kolom berubah. Pengujian dependensi yang menolak akses database dari modul UI dapat mendeteksi pelanggaran saat perubahan diajukan. Bila jalur resmi memang lambat, ukur jalur itu dan bahas kembali aturannya.

### Understand Diverse Technologies

**Isi buku (hlm. 10).** Lingkungan yang heterogen menuntut pengetahuan tentang cara teknologi berbeda berinteraksi. **Contoh adaptasi buku.** Mengenali beberapa produk cache beserta kelebihan dan keterbatasannya membantu architect menyusun kandidat. **Ilustrasi tambahan.** Jika harga lelang boleh tertinggal dua detik, uji seberapa lama data lama masih terbaca setelah pembaruan sebelum memilih produk.

### Know the Business Domain

**Isi buku (hlm. 11).** Pengetahuan domain mencakup istilah, tujuan, dan aturan yang digunakan orang untuk mengambil keputusan bisnis. **Ilustrasi tambahan.** Dalam lelang, “tawaran terkirim” di browser dan “tawaran diterima sebelum penutupan” memiliki konsekuensi berbeda. Sepakati dengan pengelola lelang kejadian mana yang mengikat. Jawabannya menentukan kapan layar boleh menampilkan konfirmasi.

### Possess Interpersonal Skills

**Isi buku (hlm. 11).** Memimpin implementasi memerlukan kemampuan memfasilitasi diskusi, menjelaskan keputusan, dan membimbing developer. **Ilustrasi tambahan.** Saat tim UI mengusulkan akses langsung, minta mereka menunjukkan permintaan paling lambat. Ajak tim data menelusuri jalur yang sama. Kedua tim kini punya hasil pengukuran untuk memilih perubahan dan alasan bersama untuk mempertahankan atau merevisi batas akses.

### Understand and Navigate Politics

**Isi buku (hlm. 12).** Keputusan lintas tim mengubah siapa yang memiliki kendali, menanggung pekerjaan, dan bergantung pada orang lain. **Contoh adaptasi buku.** Tim CRM ingin menjadi satu-satunya pihak yang mengakses database pelanggan agar perubahan skema dan akses data terkendali. Tim lain yang biasa membaca tabel perlu beralih ke panggilan jarak jauh. **Perspektif praktis.** Rundingkan kebutuhan data, latensi, pemilik antarmuka, dan waktu migrasi dengan tim pemakai. Mereka menanggung biaya transisi sekalipun manfaat terbesar pertama kali dirasakan tim CRM.


## Roadmap

**Isi buku (hlm. 13).** *Part I: Foundations* mengajarkan cara menemukan kualitas yang dibutuhkan dan komponen logis. *Part II: Architecture Styles* membandingkan susunan komponen, komunikasi, data, dan tim. *Part III: Techniques and Soft Skills* membahas cara mengambil keputusan, menjelaskannya, dan memimpin pelaksanaan.

**Ilustrasi tambahan.** Untuk lelang, urutannya dapat dimulai dengan menyepakati kapan tawaran sah, membandingkan struktur yang menjaga jaminan tersebut, lalu merundingkan kontrak dengan tim yang menampilkan riwayat. Setiap langkah menghasilkan masukan bagi langkah berikutnya.

## Rangkuman belajar

- Nilai rancangan dari kebutuhan bisnis, pembagian tanggung jawab, bentuk sistem, dan alasan di balik batas implementasinya.
- Dokumentasikan kerugian dan asumsi agar keputusan bisa ditinjau ketika bisnis atau teknologi berubah.
- Pekerjaan architect berlanjut setelah diagram disetujui. Periksa implementasi dan ajak tim yang menanggung dampaknya menilai hasil.

## Pertanyaan active recall

1. Setelah kolom database berganti nama, hanya satu layar gagal. Pelanggaran apa yang patut diperiksa dahulu, dan bagaimana mengujinya?
2. Jika membagi aplikasi menjadi layanan kecil menjanjikan rilis mandiri, biaya apa yang perlu dimasukkan dalam keputusan?
3. Mengapa tim pelaporan layak dilibatkan sebelum tim CRM menutup akses tabel?

## Jawaban singkat

1. Layar itu mungkin memakai kolom secara langsung. Telusuri dependensinya lalu uji akses melalui antarmuka resmi dengan skema baru.
2. Perhitungkan pengoperasian beberapa layanan, komunikasi saat gagal, dan koordinasi data. Cocokkan biaya itu dengan frekuensi rilis mandiri yang benar-benar dibutuhkan.
3. Cara tim pelaporan mendapatkan data akan berubah. Kebutuhan latensi, kolom, dan jadwal mereka menentukan apakah antarmuka pengganti dapat dipakai.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 1, hlm. 1–13. Empat dimensi dijelaskan pada Figures 1-1–1-5. [Indeks materi](index.md).

