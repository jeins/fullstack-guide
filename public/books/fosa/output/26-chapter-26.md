---
title: "Chapter 26 — Architectural Intersections"
---

# Chapter 26 — Architectural Intersections

Sumber: `26Fundamentals of Software Architecture.pdf`, hlm. cetak 469–485.

Keputusan arsitektur berpotongan dengan kode, infrastruktur, data, praktik kerja, struktur organisasi, dan lingkungan bisnis. Ketidakselarasan di salah satunya dapat membatalkan manfaat desain yang sudah dipilih.

## Architecture and Implementation

**Isi buku (hlm. 470).** Implementasi harian menentukan apakah karakteristik yang diharapkan benar-benar muncul. Architect dan developer perlu meninjau pilihan lokal yang berdampak sistemik.

**Ilustrasi tambahan.** Satu library cache dapat mengubah penggunaan memori dan konsistensi seluruh layanan. Uji perubahan itu pada topologi produksi yang representatif.

### Operational Concerns

**Isi buku (hlm. 471).** Pilihan kode dapat menggeser performance, elasticity dan konsistensi. Contoh buku adalah keputusan menggunakan replicated in-memory cache.

**Ilustrasi tambahan.** Ketika replika bertambah dari dua menjadi delapan, ukur volume sinkronisasi dan apakah pelanggan membaca harga lama selama replikasi.

### Structural Integrity

**Isi buku (hlm. 472–473).** Structural integrity menilai apakah struktur kode mempertahankan batas komponen pada rancangan logis. Governance menghubungkan gambar arsitektur dengan dependensi yang aktual.

**Ilustrasi tambahan.** Pindai package baru. Jika tiga domain mengimpor detail internal yang sama, koreksi sebelum dependensinya dipakai lebih luas.

### Architectural Constraints

**Isi buku (hlm. 474).** Architectural constraint adalah aturan yang menjaga tujuan seperti biaya, tenggat atau konsistensi. Komunikasikan konteksnya agar developer tahu kapan pengecualian memerlukan pembahasan.

**Ilustrasi tambahan.** Satu database dipilih demi anggaran tim kecil. Sebelum menambah jenis penyimpanan lain, ukur manfaat dan biaya operasi tambahannya.

## Architecture and Infrastructure

**Isi buku (hlm. 475–476).** Infrastructure menentukan kemampuan nyata deployment, jaringan, kapasitas dan pemulihan. Bekerja dengan tim infrastruktur saat memilih struktur akan mengungkap hambatan lebih awal.

**Ilustrasi tambahan.** Rancangan mengandalkan failover lintas zona, tetapi semua jalur masih melewati satu endpoint lokal. Matikan endpoint itu dalam latihan.

## Architecture and Data Topologies

**Isi buku (hlm. 477).** Arsitektur aplikasi dan topologi data saling membatasi. Pertimbangkan bentuk penyimpanan, karakteristik, struktur informasi serta prioritas baca/tulis bersama-sama.

**Ilustrasi tambahan.** Hitung transaksi yang perlu menulis dua domain. Memisah database sebelum menetapkan aturan pemulihan mengubah jaminan yang diterima pengguna.

![Domain change → Data dependency → Operational outcome](visual/26-flow.svg)

*Ilustrasi tambahan, terkait Figures 26-1–26-4, hlm. 471–478.* Uji jalur pengguna sambil memutus satu dependensi bersama untuk menemukan batas ketahanan aktual.

### Database Topology

**Isi buku (hlm. 478).** Database dapat monolitik, dibagi per domain, atau dedicated untuk layanan tertentu. Unit fisik serta pemilik perubahan memengaruhi scope coupling.

**Ilustrasi tambahan.** Dua service yang membaca dan mengubah tabel sama perlu menyepakati migrasi. Pisahkan kontrak akses sebelum mengklaim deployment mandiri.

### Architectural Characteristics

**Isi buku (hlm. 479).** Karakteristik prioritas perlu diturunkan sampai ke penyimpanan. Pilihan data yang tidak mampu memenuhi availability atau throughput membatasi seluruh sistem.

**Ilustrasi tambahan.** Layanan web mampu bertahan kehilangan satu replika. Periksa apakah kehilangan primary database juga bisa ditangani dalam target pemulihan.

### Data Structure

**Isi buku (hlm. 479).** Model relasional, dokumen dan key-value melayani struktur informasi yang berbeda. Polyglot persistence dapat membantu bila manfaat pemodelan mengimbangi biaya operasional.

**Ilustrasi tambahan.** Gunakan contoh query nyata untuk menilai model katalog. Sertakan perubahan atribut produk serta kebutuhan join dalam eksperimen.

### Read/Write Priority

**Isi buku (hlm. 479).** Prioritas baca dan tulis memengaruhi pemilihan teknologi dan desain indeks. Profil beban beserta data aktual memberi dasar evaluasi.

**Ilustrasi tambahan.** Tambahan indeks mempercepat pencarian riwayat namun menambah biaya tulis untuk tiap transaksi. Ukur kedua jalur sebelum menyetujui perubahan.

## Architecture and Engineering Practices

**Isi buku (hlm. 480).** Praktik engineering seperti integrasi, pengujian dan deployment otomatis menopang kemampuan arsitektur. Rilis independen sulit terjadi bila semua tim menunggu pengujian manual bersama.

**Ilustrasi tambahan.** Bandingkan frekuensi build dengan waktu sampai pengguna menerima perubahan. Targetkan langkah yang menahan alur rilis.

## Architecture and Team Topologies

**Isi buku (hlm. 481).** Batas tim dan sistem saling memengaruhi. Desain domain otonom memerlukan akses terhadap kompetensi dan keputusan yang dibutuhkan untuk mengoperasikannya.

**Ilustrasi tambahan.** Jika semua perubahan stok harus melalui tiga tim teknis terpisah, ukur waktu tunggu sebelum berharap service stok menjadi tangkas.

## Architecture and Systems Integration

**Isi buku (hlm. 482).** Integrasi menambah dependensi pada sistem dengan versi, jadwal dan kontrak sendiri. Gambar serta uji batas itu sebagai bagian arsitektur.

**Ilustrasi tambahan.** Penyedia pembayaran mengubah format balasan. Gunakan adapter serta uji kontrak untuk melindungi pemakai internal dari perubahan tersebut.

## Architecture and the Enterprise

**Isi buku (hlm. 482).** Standar enterprise memberi konsistensi dan reuse, dengan konsekuensi pada otonomi tim. Tinjau kecocokan standar terhadap domain dan tujuan khusus aplikasi.

**Ilustrasi tambahan.** Standar broker memudahkan dukungan on-call. Bila produk membutuhkan durabilitas berbeda, ajukan pengecualian dengan hasil uji dan biaya dukungan.

## Architecture and the Business Environment

**Isi buku (hlm. 483).** Anggaran, perubahan pasar, prioritas dan kendala bisnis turut menentukan keputusan teknis yang layak. Bahasa bersama membantu menyelaraskan arah.

**Ilustrasi tambahan.** Pada bisnis musiman, biaya kapasitas di luar musim dapat mengubah pilihan yang dahulu optimal pada beban tetap.

**Pembahasan perubahan konteks (hlm. 483).** Catat hal yang tim tahu masih perlu dipelajari, misalnya volume transaksi setelah ekspansi. Sebagian kejadian justru belum dapat dikenali ketika arsitektur dirancang. Buat perubahan dalam langkah yang dapat diamati dan dievaluasi kembali agar kejutan bisnis berikutnya tidak mewajibkan penggantian sistem sekaligus.

## Architecture and Generative AI

**Isi buku (hlm. 484).** Generative AI bersinggungan dengan sistem melalui dua jalur: kemampuan yang dibangun ke dalam produk dan alat bantu pekerjaan architect. Keduanya memiliki kriteria evaluasi berbeda.

**Ilustrasi tambahan.** Bedakan kegagalan jawaban yang dilihat pelanggan dari saran desain yang masih akan ditelaah manusia.

### Incorporating Generative AI into Architecture

**Isi buku (hlm. 484).** Memasukkan model ke aplikasi menambah komponen dengan perilaku, biaya, latensi dan ketergantungan data yang perlu ditangani.

**Ilustrasi tambahan.** Untuk pencarian katalog berbantuan model, siapkan contoh permintaan, hasil yang diterima, batas waktu dan perilaku jika model tak merespons.

### Generative AI as an Architect Assistant

**Isi buku (hlm. 484).** Sebagai asisten, model dapat membantu menemukan alternatif atau menyusun materi. Architect tetap menguji kesesuaian dengan konteks serta menjelaskan keputusan akhirnya.

**Ilustrasi tambahan.** Minta kandidat risiko dari diagram, lalu periksa tiap klaim terhadap kontrak, telemetry dan pengalaman operator sebelum memasukkannya ke ADR.

## Summary

**Isi buku (hlm. 485).** Arsitektur mencakup banyak segi organisasi sepanjang umur sistem. Memilih style baru awal pekerjaan. Keselarasan dengan lingkungan bergantung pada komunikasi serta kolaborasi yang terus dilakukan.

**Ilustrasi tambahan.** Setelah mengubah jalur inventori, libatkan tim data, platform dan produk dalam review hasil. Setiap pihak memeriksa jaminan berbeda pada perjalanan transaksi yang sama.

## Key takeaways

- Telusuri keputusan dari kebutuhan bisnis sampai komponen, data dan operasi yang merealisasikannya.
- Uji jalur pengguna sambil memutus satu dependensi bersama untuk menemukan batas ketahanan aktual.
- Masukkan tim yang menanggung dampak ke dalam evaluasi keputusan.

## Pertanyaan active recall

1. Mengapa penambahan replika aplikasi belum menyelesaikan masalah kapasitas?
2. Apa yang perlu diperiksa sebelum memisahkan database untuk dua layanan yang sering menulis bersama?

## Jawaban singkat

1. Compute tambahan tidak menghilangkan batas storage, sinkronisasi dan koneksi bersama. Periksa dependensi yang membatasi transaksi sebelum menentukan sumber daya yang perlu ditambah.
2. Inventarisasi transaksi lintas tabel, sumber berwenang, aturan pemulihan, toleransi inkonsistensi, dan query yang sebelumnya menggunakan join lokal.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 26, hlm. 469–485. [Indeks materi](index.md).
