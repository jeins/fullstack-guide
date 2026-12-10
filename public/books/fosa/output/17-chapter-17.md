---
title: "Chapter 17 — Orchestration-Driven Service-Oriented Architecture"
---

# Chapter 17 — Orchestration-Driven Service-Oriented Architecture

Sumber: `17Fundamentals of Software Architecture.pdf`, hlm. cetak 315–328.

SOA yang digerakkan orkestrasi muncul dari keinginan merangkai kemampuan enterprise yang sudah ada menjadi workflow bersama. Keputusan utamanya adalah apa yang pantas digunakan ulang dan siapa yang mengatur urutannya.

## Topology

**Isi buku (hlm. 315).** Orchestration engine dan message bus menghubungkan layanan dengan peran berbeda. Workflow mendeskripsikan urutan eksekusi dan transformasi menuju sistem tujuan.

**Ilustrasi tambahan.** Ketika pesanan diterima, orkestrator meminta data pelanggan lama, memanggil penagihan, lalu mencatat hasil ke sistem keuangan.

## Style Specifics

**Isi buku (hlm. 316).** Pemisahan berdasarkan peran teknis memungkinkan implementasi di belakang service diganti selama kontraknya dijaga. Biaya berpindah pada pemeliharaan lapisan abstraksi dan alur pusat.

**Ilustrasi tambahan.** Ganti adapter sistem lama sambil mempertahankan bentuk pesan. Uji transformasi terhadap kasus tepi yang dipakai workflow lain.

### Taxonomy

**Isi buku (hlm. 317–319).** Taksonomi membedakan business service yang mewakili kebutuhan bisnis, enterprise service yang dapat dipakai ulang, application service untuk kebutuhan khusus, serta infrastructure service seperti pencatatan. Engine mengatur urutan, bus membawa pesan.

**Ilustrasi tambahan.** Perhitungan pajak umum bisa dipanggil beberapa aplikasi. Pencarian lokasi khusus satu aplikasi dapat tetap lokal agar tidak membebani seluruh enterprise dengan kontrak baru.

![Business workflow → Integration bus → Accounting system](visual/17-flow.svg)

*Ilustrasi tambahan, terkait Figure 17-2, hlm. 319.* Telusuri pemilik kontrak serta pemakai yang perlu diuji ketika satu field bisnis berubah.

### Reuse...and Coupling

**Isi buku (hlm. 320–321).** Reuse menciptakan coupling pada kontrak serta makna data. Representasi kanonis mengurangi kebutuhan translasi per pasangan, tetapi menyatukan banyak kebutuhan perubahan pada satu model.

**Ilustrasi tambahan.** Tambahkan alamat pengiriman internasional pada Customer bersama. Periksa pemakai lama yang menganggap kode pos selalu numerik.

## Data Topologies

**Isi buku (hlm. 322).** SOA historis sering memakai database dan transaksi terpusat dengan scope yang dapat dikonfigurasi. Menyembunyikan detail transaksi di konfigurasi menyulitkan penalaran saat terjadi kegagalan parsial.

**Ilustrasi tambahan.** Dua workflow memanggil layanan sama dengan batas transaksi berbeda. Uji hasil commit saat langkah kedua gagal pada masing-masing workflow.

## Cloud Considerations

**Isi buku (hlm. 323).** Style ini berasal dari masa sebelum cloud, tetapi ESB dapat tetap berguna sebagai integrasi antara sistem lokal dan layanan cloud.

**Ilustrasi tambahan.** ERP lokal memasok data ke Accounting di cloud. Ukur latensi, retry dan kepemilikan kesalahan pada jalur lintas lingkungan.

## Common Risks

**Isi buku (hlm. 323).** Biaya platform, durasi implementasi dan sulitnya perubahan lintas pemakai adalah risiko utama. Asumsi bahwa domain dapat distandarkan untuk waktu lama sering tidak terpenuhi.

**Ilustrasi tambahan.** Satu revisi definisi pelanggan menunda tiga proyek. Telusuri elemen yang benar-benar stabil sebelum memperluas kontrak bersama.

## Governance

**Isi buku (hlm. 324).** Governance dapat membatasi arah read/write antarsistem lewat log dan pemeriksaan otomatis. Historisnya banyak keputusan bergantung pada review manual.

**Ilustrasi tambahan.** Jika ERP hanya sumber baca dan Accounting satu-satunya tujuan tulis, periksa log integrasi dan gagalkan uji saat adapter menulis kembali ke ERP.

## Team Topology Considerations

**Isi buku (hlm. 325).** Taksonomi teknis mendorong kepemilikan per lapisan atau layanan bersama. Tim aliran bisnis berpotensi menunggu banyak pemilik untuk satu fitur.

**Ilustrasi tambahan.** Hitung antrean persetujuan perubahan invoice pada tim bus, model kanonis dan ERP sebelum memperkirakan tanggal selesai.

## Style Characteristics

**Isi buku (hlm. 325–326).** Kekuatan utamanya adalah integrasi dan reuse lintas lingkungan heterogen. Perubahan kecil bisa membutuhkan pengujian luas, dan koordinasi pusat dapat membatasi agility.

**Ilustrasi tambahan.** Keberhasilan mengganti ERP tanpa mengubah pelanggan API menunjukkan nilai abstraksi. Ukur juga waktu yang diperlukan untuk menambah satu field bisnis.

## Examples and Use Cases

**Isi buku (hlm. 327–328).** Kasus yang masih sesuai adalah integrasi sistem enterprise lama yang memiliki antarmuka serta siklus hidup berbeda. Lapisan abstraksi memungkinkan penggantian implementasi bertahap.

**Ilustrasi tambahan.** Sembunyikan dua implementasi akuntansi di belakang kontrak transaksi yang sama. Rekonsiliasi hasil keduanya sebelum mengalihkan semua workflow.

**Contoh adaptasi buku (hlm. 324, 327–328).** Bus menerima permintaan, memilih enterprise service, lalu menerjemahkan hasil dari ERP atau aplikasi paket ke respons bersama. Bila ERP hanya boleh dibaca dan Accounting adalah tujuan penulisan, periksa log dengan konteks operasi dan tujuan. Aturan ini menguji perilaku integrasi tanpa memaksa semua aplikasi lama memakai model internal yang identik.

## Rangkuman belajar

- Bedakan layanan bersama yang stabil dari kebutuhan khusus satu aplikasi.
- Telusuri pemilik kontrak serta pemakai yang perlu diuji ketika satu field bisnis berubah.
- Pertahankan bukti transaksi ketika alur melintasi sistem lama dan baru.

## Pertanyaan active recall

1. Apakah satu model pelanggan untuk semua aplikasi selalu mengurangi pekerjaan?
2. Satu field pada model kanonis berubah. Siapa yang perlu memeriksa dampaknya?

## Jawaban singkat

1. Model bersama mengurangi variasi translasi tetapi satu perubahan bisa menjalar ke banyak pemakai. Adapter lokal menambah pekerjaan pemetaan namun membatasi dampak perubahan domain yang berbeda.
2. Pemilik model, transformasi bus dan setiap workflow atau service yang membaca makna field itu. Model yang dipakai ulang memperluas daerah kompatibilitas.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 17, hlm. 315–328. [Indeks materi](index.md).
