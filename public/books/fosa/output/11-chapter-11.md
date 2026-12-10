---
title: "Chapter 11 — The Modular Monolith Architecture Style"
---

# Chapter 11 — The Modular Monolith Architecture Style

Sumber: `11Fundamentals of Software Architecture.pdf`, hlm. cetak 165–180.

Bagaimana memberi tim pembayaran dan tim stok ruang kerja terpisah sambil tetap mengirim satu aplikasi? Modular monolith menempatkan batas domain di dalam satu unit rilis.

## Topology

**Isi buku (hlm. 165).** Modul mewakili domain atau subdomain dalam aplikasi yang di-deploy bersama. Sebuah modul bisa memiliki beberapa komponen internal.

**Ilustrasi tambahan.** Checkout memakai kemampuan stok melalui pintu masuk Inventory. Struktur direktori menampakkan pemilik perilaku tersebut.

## Style Specifics

**Isi buku (hlm. 166).** Pemisahan domain dapat ditegakkan melalui susunan kode maupun artefak build. Kekuatan batas dan kebutuhan komunikasi menentukan biaya tiap pilihan.

**Ilustrasi tambahan.** Jika modul harga berubah hampir setiap hari, periksa apakah perubahan itu memerlukan kompilasi bersama atau penyesuaian kontrak.

### Monolithic Structure

**Isi buku (hlm. 167).** Monolithic structure menempatkan modul dalam satu proyek melalui namespace. Mudah memanggil kode tetangga, sehingga kemudahan yang sama dapat mengikis batas modul.

**Ilustrasi tambahan.** Satu import ke kelas internal Inventory berhasil dikompilasi. Tambahkan pemeriksaan package agar detail itu tetap privat.

### Modular Structure

**Isi buku (hlm. 168).** Modular structure membangun artefak terpisah, misalnya JAR per modul, yang disusun menjadi satu unit deployment. Ini memperjelas dependensi build dan kepemilikan.

**Ilustrasi tambahan.** Tim membangun payment.jar sendiri, kemudian menyertakannya dalam rilis kedai. Kesalahan proses tetap bisa menghentikan keduanya.

### Module Communication

**Isi buku (hlm. 168–169).** Komunikasi dapat berlangsung langsung antarmodul atau melalui mediator. Hubungan langsung sederhana, sementara mediator memusatkan pengetahuan rute dan menambah komponen koordinasi.

**Ilustrasi tambahan.** Order meminta stok dikurangi. Jika setiap perubahan kontrak stok mengharuskan lima modul ikut dirilis ulang, evaluasi jumlah pemakai dan batas tanggung jawabnya.

![Order placement → Inventory API → Owned stock data](visual/11-flow.svg)

*Ilustrasi tambahan, terkait hlm. 168–170.* Periksa graf import serta penulis tabel stok untuk menemukan pemakai yang melewati batas.

**Dua jalur dalam buku (hlm. 168–170).** Pada jalur peer-to-peer, Placement mengimpor kontrak Inventory dan memanggilnya langsung. Pada struktur multi-JAR, kedua artefak perlu kontrak compile-time yang cocok. Pada pendekatan mediator, Placement mengirim permintaan ke mediator yang mengetahui tujuan Inventory. Perubahan alamat pemanggilan lebih lokal, tetapi mediator kini memiliki pengetahuan routing dan membutuhkan pengujian tersendiri.

## Data Topologies

**Isi buku (hlm. 170).** Modul dapat berbagi database atau memiliki penyimpanan sendiri. Independensi logis membutuhkan aturan akses walaupun fisiknya satu database.

**Ilustrasi tambahan.** Biarkan Inventory saja mengubah jumlah stok. Bila Billing memperbarui tabel yang sama sesuka hati, arti pemilik modul menjadi kabur.

## Cloud Considerations

**Isi buku (hlm. 171).** Satu unit rilis bisa memakai compute, penyimpanan berkas atau messaging terkelola. Penambahan replika aplikasi tetap dilakukan pada unit gabungan.

**Ilustrasi tambahan.** Jalankan dua replika saat promosi, lalu periksa connection pool database yang dipakai semua modul.

## Common Risks

**Isi buku (hlm. 171).** Pertumbuhan monolit terlihat dari startup lambat, perubahan yang sulit dan rilis berat. Reuse berlebihan serta percakapan lintas modul yang padat dapat menghapus isolasi.

**Ilustrasi tambahan.** Periksa commit yang selalu menyentuh tiga modul untuk satu aturan. Cari aturan yang salah tempat sebelum mengekstrak layanan.

## Governance

**Isi buku (hlm. 172–173).** Governance dapat memeriksa apakah setiap namespace masuk ke domain yang dikenal, arah dependensi yang diizinkan, dan coupling antarmodul.

**Ilustrasi tambahan.** CI menemukan package baru bernama common yang berisi aturan harga. Minta pemilik domain menilai tempat yang tepat sebelum banyak modul mengimpornya.

## Team Topology Considerations

**Isi buku (hlm. 174).** Tim stream-aligned dapat memiliki modul bisnis, tim spesialis menangani subsistem rumit, dan platform membantu integrasi serta rilis bersama.

**Ilustrasi tambahan.** Tim resep dan pembayaran bekerja terpisah. Jadwalkan uji integrasi pada kontrak modul, karena produk akhir tetap dirilis bersama.

## Style Characteristics

**Isi buku (hlm. 175).** Perubahan domain lebih terlokalisasi dan pemanggilan lokal murah. Fault tolerance, elastisitas dan deployment independen tetap dibatasi proses bersama.

**Ilustrasi tambahan.** Gangguan kehabisan memori pada laporan masih memengaruhi checkout meskipun keduanya berada dalam modul berbeda.

### When to Use

**Isi buku (hlm. 176).** Cocok saat batas domain membantu pengembangan tetapi biaya distribusi belum sepadan. Batas yang baik juga memberi pilihan migrasi bertahap.

**Ilustrasi tambahan.** Mulai dengan modul riwayat. Ekstraksi kelak lebih mudah bila pemakai sudah memakai kontraknya.

### When Not to Use

**Isi buku (hlm. 177).** Kebutuhan scale atau deployment yang sangat berbeda dapat melampaui kemampuan satu unit rilis. Komunikasi berlebihan juga menandai masalah granularity.

**Ilustrasi tambahan.** Jika hanya laporan butuh mesin besar setiap malam, ukur biaya menggandakan seluruh aplikasi terhadap isolasi proses.

## Examples and Use Cases

**Isi buku (hlm. 177–180).** Kasus EasyMeals mengelompokkan pemesanan, pembayaran, persiapan, pengantaran, resep dan persediaan. Di dalam modul, komponen dapat mewakili variasi pembayaran atau tugas inventori.

**Ilustrasi tambahan.** Tambahkan metode bayar dengan mengubah komponen Payment. Periksa apakah perubahan itu dapat diuji sendiri sebelum build aplikasi lengkap.

## Rangkuman belajar

- Tentukan pemilik aturan dan publikasikan antarmuka modulnya.
- Periksa graf import serta penulis tabel stok untuk menemukan pemakai yang melewati batas.
- Bedakan build modul yang terpisah dari rilis aplikasi yang masih bersama.

## Pertanyaan active recall

1. Apakah JAR terpisah membuat Payment bisa dirilis mandiri?
2. Bagaimana Anda membuktikan bahwa Inventory masih memiliki stoknya meski database dipakai bersama?

## Jawaban singkat

1. Build dapat terpisah, tetapi JAR baru belum dipakai aplikasi yang sedang berjalan. Dalam model ini versi efektif berubah saat artefak gabungan di-deploy.
2. Periksa akses tulis ke tabel stok dan kontrak pemakai. Jika Billing dapat menulis tabel secara langsung, kepemilikan logis Inventory belum ditegakkan.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 11, hlm. 165–180. [Indeks materi](index.md).
