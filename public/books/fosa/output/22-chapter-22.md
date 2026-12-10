---
title: "Chapter 22 — Analyzing Architecture Risk"
---

# Chapter 22 — Analyzing Architecture Risk

Sumber: `22Fundamentals of Software Architecture.pdf`, hlm. cetak 405–422.

Ancaman terhadap availability, elasticity dan keamanan dapat terkonsentrasi di komponen berbeda. Risk storming menggabungkan perspektif orang yang mengembangkan, mengoperasikan dan menggunakan sistem.

## Risk Matrix

**Isi buku (hlm. 405).** Risk matrix menggabungkan dampak dan kemungkinan. Dalam skala buku, masing-masing dinilai 1–3, lalu dikalikan. Mulai dari dampak pada bisnis dan nyatakan ketidakpastian tentang peluang terjadinya.

**Ilustrasi tambahan.** Database tunggal untuk transaksi memiliki dampak 3. Bila failover yang teruji menurunkan kemungkinan menjadi 1, skor 3 berbeda dari skor 9 sebelum mitigasi. Uji failover untuk membuktikan asumsi itu.

## Risk Assessments

**Isi buku (hlm. 406–409).** Risk assessment mencatat penilaian per komponen dan karakteristik. Penyaringan terhadap risiko tinggi serta arah perubahannya membantu memusatkan perhatian pada area yang memburuk.

**Ilustrasi tambahan.** Dua area memiliki skor sama. Jika satu baru pulih dan yang lain memburuk setiap rilis, susun prioritas memakai bukti tren selain nilai saat ini.

## Risk Storming

**Isi buku (hlm. 410).** Risk storming memakai diagram sistem, peserta dengan perspektif berbeda dan satu dimensi risiko per putaran. Proses bergerak dari identifikasi pribadi menuju kesepakatan dan mitigasi.

**Ilustrasi tambahan.** Gunakan satu gambar alur pesanan untuk sesi availability. Lakukan sesi terpisah untuk privacy agar angka yang dibandingkan mempunyai makna sama.

### Phase 1: Identification

**Isi buku (hlm. 411).** Pada identifikasi, peserta menilai secara mandiri sebelum melihat pilihan orang lain. Ini mengurangi efek ikut pendapat orang yang paling senior.

**Ilustrasi tambahan.** Developer menandai storage dan operator menandai gateway. Keduanya menulis dampak dan kemungkinan sebelum berdiskusi.

### Phase 2: Consensus

**Isi buku (hlm. 412–414).** Consensus memeriksa perbedaan penilaian secara terbuka. Tujuannya menyamakan pemahaman skenario dan bukti, bukan sekadar merata-ratakan suara.

**Ilustrasi tambahan.** Operator mengetahui bahwa failover terakhir memerlukan 20 menit. Bukti itu dapat mengubah penilaian developer yang semula mengira perpindahan instan.

![Identify independently → Compare evidence → Mitigate and retest](visual/22-flow.svg)

*Ilustrasi tambahan, terkait Figures 22-6–22-7, hlm. 413–415.* Bandingkan bukti failover serta skenario kegagalan sebelum merundingkan skor.

### Phase 3: Risk Mitigation

**Isi buku (hlm. 415).** Mitigasi memilih tindakan sesuai tingkat risiko dan biaya. Tim dapat mengurangi dampak, kemungkinan atau menerima sisa risiko secara sadar.

**Ilustrasi tambahan.** Pisahkan database untuk mengurangi blast radius, lalu periksa biaya sinkronisasi yang ikut muncul. Tetapkan pemilik uji pemulihan.

## User-Story Risk Analysis

**Isi buku (hlm. 416).** User story dapat menjadi titik masuk risiko sebelum implementasi. Tanyakan bagaimana perubahan story memengaruhi karakteristik serta komponen yang dilalui.

**Ilustrasi tambahan.** Story akses mandiri menambah kelompok pengguna baru. Periksa apakah mereka berbagi jalur dengan petugas yang memiliki hak baca lebih luas.

## Risk-Storming Use Case

**Isi buku (hlm. 416–417).** Kasus hotline diagnostik memperlihatkan bagaimana satu gambar arsitektur direvisi melalui beberapa putaran. Perbaikan pada satu dimensi belum menutup risiko dimensi lain.

**Ilustrasi tambahan.** Setelah memisahkan data untuk availability, jalankan lagi sesi elasticity dan security terhadap desain yang telah berubah.

### Availability

**Isi buku (hlm. 418–419).** Pemisahan penyimpanan atau komponen dapat membatasi siapa yang terdampak oleh kegagalan database bersama. Jalan alternatif perlu dibuktikan melalui pengujian ujung ke ujung.

**Ilustrasi tambahan.** Matikan penyimpanan satu fungsi. Pastikan pengguna fungsi lain masih dapat menyelesaikan tugasnya, termasuk login dan akses dependensi bersama.

### Elasticity

**Isi buku (hlm. 420).** Elasticity menilai kesiapan menghadapi lonjakan. Penskalaan berguna jika komponen serta dependensinya dapat mengikuti perubahan laju permintaan.

**Ilustrasi tambahan.** Naikkan jumlah panggilan masuk secara mendadak. Ukur waktu tunggu sebelum replika siap dan periksa apakah database masih mampu mengikuti.

**Mitigasi dalam kasus buku (hlm. 420–421).** Ketika permintaan mandiri melonjak, satu antrean dapat membuat petugas prioritas ikut menunggu. Dua channel terpisah dalam Ambulance pattern memberi jalan bagi permintaan petugas. Menambah cache untuk pertanyaan berulang juga mengurangi beban engine. Uji keduanya terpisah: prioritas membedakan siapa dilayani dahulu, sedangkan cache mengurangi jumlah pekerjaan yang harus dilayani.

### Security

**Isi buku (hlm. 421).** Pada kasus buku, gateway bersama memberi jalur menuju data medis bagi kelompok pengguna dengan hak berbeda. Pemisahan gateway membatasi rute yang tersedia dan melengkapi authorization.

**Ilustrasi tambahan.** Pada sistem toko, pisahkan akses pelanggan dari alat keuangan staf. Uji dengan identitas pelanggan bahwa rute internal tidak tersedia dan layanan tujuan tetap memeriksa hak.

## Summary

**Isi buku (hlm. 422).** Risk storming berulang selama sistem berkembang. Frekuensinya mengikuti laju perubahan, refactoring dan pengiriman fitur. Putaran sesudah fitur besar atau iterasi membantu menangkap risiko sebelum pengguna menanggung dampaknya.

**Ilustrasi tambahan.** Sesudah perubahan jalur checkout, kembali ke diagram dan skor lama. Perbarui risiko yang terkena, sertakan hasil pengujian mitigasi dan catat sisa risiko.

## Key takeaways

- Nilai dampak dan kemungkinan secara terpisah.
- Bandingkan bukti failover serta skenario kegagalan sebelum merundingkan skor.
- Ulangi penilaian setelah struktur atau profil beban berubah.

## Pertanyaan active recall

1. Dua peserta memberi skor berbeda pada database yang sama. Bagaimana mencapai consensus?
2. Mengapa dua channel berprioritas dan cache mengatasi sisi berbeda dari lonjakan hotline?

## Jawaban singkat

1. Rata-rata dapat menyembunyikan bahwa peserta membayangkan dua mode gagal berbeda. Bahas siapa terdampak, ketahanan yang benar-benar teruji, serta apa yang belum diketahui sebelum menetapkan skor.
2. Dua channel menentukan urutan layanan untuk kelompok pengguna. Cache menghindarkan sebagian permintaan dari engine, sehingga memengaruhi volume kerja total.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 22, hlm. 405–422. [Indeks materi](index.md).
