---
title: "Chapter 23 — Diagramming Architecture"
---

# Chapter 23 — Diagramming Architecture

Sumber: `23Fundamentals of Software Architecture.pdf`, hlm. cetak 423–431.

Diagram yang baik membantu seseorang menjawab pertanyaan tertentu. Pembaca yang merencanakan deployment membutuhkan informasi berbeda dari developer yang sedang menelusuri perubahan status.

## Diagramming

**Isi buku (hlm. 424).** Diagram berfungsi sebagai alat komunikasi dengan konteks dan tingkat abstraksi yang dipilih. Gunakan representasi konsisten agar pembaca tahu letak detail dalam gambaran besar.

**Ilustrasi tambahan.** Mulai dari tampilan pelanggan, layanan pemesanan dan penyedia pembayaran. Saat memperbesar layanan pemesanan, ulangi nama serta bentuk yang sama agar pembaca tahu apa yang sedang dibuka.

### Tools

**Isi buku (hlm. 424–425).** Alat perlu memudahkan revisi. Layers semantik memisahkan jenis informasi, stencil menjaga arti simbol, dan magnet mengikuti ujung garis ketika objek dipindah. Irrational Artifact Attachment muncul ketika investasi menggambar membuat tim enggan mengganti desain.

**Ilustrasi tambahan.** Sketsa dua alternatif alur sebelum merapikan tampilan. Gunakan layer terpisah untuk deployment dan aliran pesan agar keduanya dapat diperiksa sendiri.

### Diagramming Standards: UML, C4, and ArchiMate

**Isi buku (hlm. 426–427).** UML menyediakan notasi untuk berbagai sudut pandang. C4 mengatur tingkat context, container, component dan class/code. ArchiMate memakai kosakata enterprise untuk hubungan lintas bisnis serta teknologi. Pilih bahasa yang dapat dibaca audiens.

**Ilustrasi tambahan.** Pemilik produk melihat context diagram yang menunjukkan mitra pembayaran. Developer membuka component diagram untuk melihat pemilik perhitungan total. Pada C4 container berarti unit aplikasi atau penyimpanan, dan bisa berada di luar container runtime.

![Customer → Order application → Payment provider](visual/23-flow.svg)

*Ilustrasi tambahan, terkait hlm. 426–430.* Minta pembaca menelusuri satu arah permintaan dan menunjukkan batas sistem dari gambar saja.

### Diagram Guidelines

**Isi buku (hlm. 428–430).** Judul menjelaskan pertanyaan, garis dan panah perlu arti, bentuk serta label harus konsisten, warna perlu isyarat pendamping, dan legenda menerangkan simbol ambigu.

**Ilustrasi tambahan.** Ubah garis tanpa nama antara Orders dan Payment menjadi panah berlabel permintaan otorisasi. Tambahkan panah hasil bila pembaca perlu membedakan aliran balasan. Uji pemahaman dalam tampilan monokrom.

## Summary

**Isi buku (hlm. 431).** Standar membantu komunikasi antartim, dengan ruang pengecualian bila notasinya tidak cukup. Penulis memilih alat ringan terutama pada awal desain agar detail yang tidak berguna mudah disisihkan dan tim tetap bersedia merevisi gambar.

**Ilustrasi tambahan.** Minta rekan yang baru bergabung menceritakan kembali satu transaksi dari diagram. Perbaiki label yang membuatnya keliru sebelum menambah detail lain.

## Key takeaways

- Pilih tingkat abstraksi berdasarkan pertanyaan pembaca.
- Minta pembaca menelusuri satu arah permintaan dan menunjukkan batas sistem dari gambar saja.
- Gunakan warna, label dan bentuk secara konsisten agar versi monokrom tetap terbaca.

## Pertanyaan active recall

1. Seorang stakeholder ingin tahu siapa di luar sistem yang menerima data pembayaran. Diagram mana yang dipakai?
2. Garis antara dua layanan hanya berlabel data. Apa yang perlu ditambahkan agar diagram dapat dipakai untuk review kegagalan?

## Jawaban singkat

1. Context diagram memperlihatkan sistem, pengguna dan pihak eksternal yang relevan. Class diagram baru berguna ketika pertanyaannya beralih ke detail implementasi internal.
2. Beri arah dan arti, misalnya permintaan otorisasi dan balasannya. Nyatakan batas proses atau sumber resmi bila itu memengaruhi penafsiran timeout.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 23, hlm. 423–431. [Indeks materi](index.md).
