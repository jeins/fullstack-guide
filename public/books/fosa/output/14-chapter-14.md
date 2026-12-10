---
title: "Chapter 14 — Service-Based Architecture Style"
---

# Chapter 14 — Service-Based Architecture Style

Sumber: `14Fundamentals of Software Architecture.pdf`, hlm. cetak 209–226.

Service-based architecture memberi beberapa domain unit rilis sendiri sambil mempertahankan pekerjaan yang perlu bertransaksi bersama dalam layanan yang relatif besar.

## Topology

**Isi buku (hlm. 209–210).** Topologi lazim memuat UI, sejumlah domain service yang di-deploy sendiri, dan database bersama. Buku menyarankan membatasi jumlah layanan bila satu database menopang semuanya karena koordinasi skema meningkat.

**Ilustrasi tambahan.** Pisahkan penilaian barang dari akuntansi agar rilis aturan penilaian dapat berlangsung sendiri. Periksa apakah migrasi database mengikat kembali dua jadwal tersebut.

## Style Specifics

**Isi buku (hlm. 211–212).** Domain service dapat berisi beberapa layer atau komponen. Karena beberapa langkah berada dalam satu layanan, transaksi database lokal dapat menangani satu alur bisnis dengan lebih sederhana.

**Ilustrasi tambahan.** Checkout mencatat pesanan dan pembayaran dalam satu transaksi lokal jika keduanya memang berbagi batas data. Kegagalan pembayaran membatalkan perubahan transaksi itu.

### Service Design and Granularity

**Isi buku (hlm. 213).** Granularity cukup besar menjaga kohesi domain dan mengurangi panggilan jaringan. Kerugiannya adalah lingkup pengujian serta rilis lebih besar untuk perubahan kecil.

**Ilustrasi tambahan.** Mengubah aturan diskon dapat memerlukan uji ulang penagihan bila keduanya bagian Order. Timbang biaya itu terhadap panggilan lintas layanan setiap kali pelanggan checkout.

### User Interface Options

**Isi buku (hlm. 213–214).** UI dapat menyatu, dibagi berdasarkan kelompok pengguna, atau didekomposisi mendekati batas layanan. Pilihan ini memengaruhi deployment dan quantum.

**Ilustrasi tambahan.** Pelanggan dan operator gudang memakai alur berbeda. Dua UI memberi ruang rilis sendiri bila layanan dan data yang dibutuhkan juga dapat beroperasi sendiri.

### API Gateway Options

**Isi buku (hlm. 215).** API gateway dapat menjadi pintu masuk untuk routing dan akses konsumen eksternal. Komponen tambahan ini juga perlu kapasitas dan pemulihan.

**Ilustrasi tambahan.** Aplikasi mitra mengirim satu permintaan melalui gateway ke Quoting. Uji apakah gateway yang berhenti menghalangi UI internal yang sebenarnya tidak membutuhkannya.

## Data Topologies

**Isi buku (hlm. 215–218).** Satu database memudahkan transaksi tetapi membesarkan dampak perubahan. Pemisahan skema dan library entity per domain, atau database fisik terpisah, membatasi pemakai yang terdampak.

**Ilustrasi tambahan.** Pisahkan entity Accounting dari entity Assessment. Penambahan field penilaian seharusnya tidak memerlukan build baru layanan akuntansi yang tidak menggunakannya.

## Cloud Considerations

**Isi buku (hlm. 219).** Layanan domain dapat ditempatkan di cloud dan memanfaatkan compute, database atau messaging terkelola. Penempatan database tetap menentukan waktu akses dan ketergantungan.

**Ilustrasi tambahan.** Dekatkan layanan sibuk dengan data utamanya dan ukur waktu query saat skala bertambah.

## Common Risks

**Isi buku (hlm. 219).** Granularity yang keliru dan terlalu banyak layanan pada penyimpanan bersama meningkatkan coupling dan koordinasi rilis.

**Ilustrasi tambahan.** Jika lima domain ikut berubah setiap kali tabel umum berubah, telusuri apakah kebutuhannya benar-benar bersama atau cukup berupa kontrak terpisah.

## Governance

**Isi buku (hlm. 219).** Periksa kemandirian domain serta banyaknya komunikasi antarlayanan. Dependensi yang terus bertambah memberi bukti batas domain kurang tepat.

**Ilustrasi tambahan.** Petakan panggilan dalam satu checkout. Jika setiap langkah berbalas pesan dengan Billing, evaluasi menempatkan pekerjaan yang kohesif dalam satu domain.

## Team Topology Considerations

**Isi buku (hlm. 220).** Tim stream-aligned dapat memiliki satu domain dari kode sampai operasi. Enabling, platform dan spesialis mendukungnya sesuai kebutuhan.

**Ilustrasi tambahan.** Tim penilaian merilis aturan baru tanpa menunggu tim laporan, sepanjang kontrak dan skema bersama tetap kompatibel.

## Style Characteristics

**Isi buku (hlm. 221–223).** Biaya dan kompleksitas distribusi lebih terkendali dibanding banyak layanan kecil. Agility dan scaling per domain meningkat, sedangkan database atau UI bersama masih dapat menyatukan quantum.

**Ilustrasi tambahan.** Scale hanya Quoting ketika pelanggan ramai. Uji apakah koneksi atau kapasitas database bersama tetap menghambat akuntansi.

## Examples and Use Cases

**Isi buku (hlm. 224–226).** Kasus Going Green memisahkan fungsi pelanggan dari fungsi internal melalui UI, layanan dan data. Assessment sering berubah karena model perangkat baru, sedangkan fungsi lain cukup stabil.

**Ilustrasi tambahan.** Saat perangkat baru hadir, rilis Assessment sendiri. Jika Accounting tetap sehat dan data pelanggan terlindungi, batas tersebut memenuhi tujuan operasionalnya.

![Customer UI → Quoting service → Customer data](visual/14-flow.svg)

*Ilustrasi tambahan, terkait Figure 14-10, hlm. 225–226.* Uji rilis Assessment dengan versi Accounting lama dan periksa kompatibilitas skema.

**Kasus buku, diadaptasi (hlm. 224–226).** Going Green menambah instance pada Quoting dan Item Status karena keduanya menghadapi pelanggan. Fungsi internal yang lebih tenang tidak ikut digandakan. UI pelanggan, penerimaan barang, serta akuntansi/daur ulang juga dipisah sesuai peran. Memisahkan data eksternal dan internal memperkuat batas akses, tetapi pembaruan status pelanggan membutuhkan aliran data yang diizinkan melintasi batas tersebut.

## Rangkuman belajar

- Gabungkan langkah yang memang memerlukan transaksi lokal dalam batas domain yang masuk akal.
- Uji rilis Assessment dengan versi Accounting lama dan periksa kompatibilitas skema.
- Unit rilis terpisah masih dapat berbagi titik gagal data.

## Pertanyaan active recall

1. Apa yang masih mengikat dua layanan yang di-deploy sendiri?
2. Jika Quoting punya lima replika dan Accounting satu, kapan keduanya masih dapat berhenti bersamaan?

## Jawaban singkat

1. Skema, kapasitas dan kegagalan database dapat memengaruhi keduanya. Pemisahan memberi isolasi lebih besar tetapi pertukaran data dan konsistensi lintas domain memerlukan mekanisme tambahan.
2. Jika keduanya membutuhkan UI, gateway, atau database yang sama dan dependensi itu gagal, perbedaan jumlah replika belum memberi isolasi penuh.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 14, hlm. 209–226. [Indeks materi](index.md).
