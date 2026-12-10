---
title: "Chapter 20 — Architectural Patterns"
---

# Chapter 20 — Architectural Patterns

Sumber: `20Fundamentals of Software Architecture.pdf`, hlm. cetak 371–384.

Pattern menyelesaikan masalah yang berulang dalam konteks tertentu. Dua sistem dengan style berbeda dapat memakai pattern yang sama, dan sebuah produk infrastruktur dapat mendukung lebih dari satu pattern.

## Reuse

**Isi buku (hlm. 372).** Reuse menjanjikan pengurangan duplikasi tetapi menciptakan dependensi baru. Bedakan kemampuan operasional yang stabil dari aturan bisnis yang sering berubah.

**Ilustrasi tambahan.** Gunakan satu mekanisme tracing untuk banyak tim, lalu periksa apakah perubahan format log memaksa semua domain dirilis serentak.

### Separating Domain and Operational Coupling

**Isi buku (hlm. 372–374).** Hexagonal architecture menempatkan domain di tengah dengan port dan adapter ke dunia luar. Service mesh memisahkan kebutuhan komunikasi operasional dari kode domain. Keduanya memisahkan jenis coupling yang berubah dengan alasan berbeda.

**Ilustrasi tambahan.** Tes aturan pembatalan melalui port penyimpanan dengan adapter memori. Adapter database bisa diganti tanpa menulis ulang aturan. Pada runtime, telemetry dapat ditangani sidecar.

## Communication

**Isi buku (hlm. 375).** Pattern komunikasi mengatur siapa yang mengetahui urutan, siapa yang menunggu dan bagaimana hasil dibaca. Pilihan ini dapat diterapkan pada sebagian workflow.

**Ilustrasi tambahan.** Pisahkan pertanyaan siapa berwenang menolak pembayaran dari pertanyaan siapa perlu diberi tahu setelah pembayaran berhasil.

### Orchestration Versus Choreography

**Isi buku (hlm. 375–377).** Orchestration memusatkan state, recovery dan keputusan urutan. Choreography memberi peserta otonomi bereaksi tetapi membuat state akhir tersebar. Sentralisasi juga dapat menambah bottleneck dan titik gagal.

**Ilustrasi tambahan.** Pengiriman menunggu pembayaran serta stok. Pada alur terpusat, cari status di koordinator. Pada koreografi, cocokkan event kedua layanan dengan ID pesanan.

## CQRS

**Isi buku (hlm. 378).** CQRS memisahkan tanggung jawab command yang mengubah state dari query yang membaca tampilan. Model dan storage dapat dioptimalkan terpisah, dengan biaya menjaga proyeksi tetap selaras.

**Ilustrasi tambahan.** Setelah pembayaran, command store menunjukkan lunas. Sebelum proyeksi diperbarui, riwayat masih menampilkan pending. Tampilkan status konfirmasi dari sumber yang tepat.

![Payment command → Projection update → Order history](visual/20-flow.svg)

*Ilustrasi tambahan, terkait Figure 20-3, hlm. 378–379.* Tunda satu pembaruan proyeksi dan periksa perbedaan antara receipt dan tampilan riwayat.

## Infrastructure

**Isi buku (hlm. 379).** Infrastruktur memiliki topologi dan pemilik. Pemilihan broker, channel dan pembagian namespace memengaruhi blast radius, discovery serta biaya operasi.

**Ilustrasi tambahan.** Jika satu domain memenuhi broker dengan event analitik, ukur apakah konfirmasi pesanan domain lain ikut tertunda.

### Broker-Domain Pattern

**Isi buku (hlm. 380–384).** Broker-Domain pattern mengelompokkan broker sesuai domain agar kepemilikan dan isolasinya jelas. Satu broker bersama memudahkan discovery dan administrasi, sedangkan banyak broker menambah biaya serta routing lintas domain.

**Ilustrasi tambahan.** Pisahkan broker laporan dari pesanan jika beban laporan mengancam checkout. Uji jalur event lintas broker dan sediakan katalog pemilik channel agar konsumen tetap menemukan kontraknya.

**Pertanyaan kepemilikan dari buku (hlm. 380–384).** Dalam contoh koreografi, pengirim memiliki channel tempat konsumen berlangganan. Broker tunggal menyederhanakan pencarian channel tetapi gangguan pada infrastruktur yang sama berdampak pada banyak domain. Broker per domain memperkecil wilayah gangguan dan memberi ruang scaling terpisah. Sebagai gantinya tim perlu menemukan broker yang benar, membiayainya dan memulihkan komunikasi antardomain.

## Rangkuman belajar

- Tentukan masalah yang ingin dipecahkan sebelum memilih produk atau pattern.
- Tunda satu pembaruan proyeksi dan periksa perbedaan antara receipt dan tampilan riwayat.
- Pertimbangkan biaya sinkronisasi data serta kepemilikan infrastruktur.

## Pertanyaan active recall

1. Mengapa riwayat dapat menampilkan pending setelah pelanggan menerima receipt?
2. Jika tim memisahkan broker per domain, pekerjaan baru apa yang dialami subscriber lintas domain?

## Jawaban singkat

1. Query model dapat tertinggal sampai pembaruan diterapkan. Receipt dapat menunjukkan hasil transaksi yang sah lebih dahulu. Bedakan kedua waktu tersebut di UI.
2. Ia harus menemukan endpoint dan kontrak pada broker yang benar serta menangani rute lintas broker. Ukur biaya ini bersama manfaat isolasi.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 20, hlm. 371–384. [Indeks materi](index.md).
