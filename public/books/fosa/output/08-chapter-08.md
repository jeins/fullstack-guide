---
title: "Chapter 8 — Component-Based Thinking"
---

# Chapter 8 — Component-Based Thinking

Sumber: `8Fundamentals of Software Architecture.pdf`, hlm. cetak 107–128.

Sebelum memilih jumlah layanan, tentukan pekerjaan bisnis yang harus memiliki pemilik. Komponen logis memberi tim tempat untuk menguji batas tanggung jawab itu.

## Defining Logical Components

**Isi buku (hlm. 107–109).** Komponen logis menghimpun kode yang mengerjakan satu fungsi bisnis. Sebuah direktori atau namespace pada tingkat paling spesifik dapat menunjukkan tempat implementasinya. Nama domain besar saja belum menjelaskan perilakunya.

**Ilustrasi tambahan.** Bedakan Order Placement yang menerima pesanan dari Order Tracking yang memberi tahu perkembangannya. Pertanyaan siapa yang mengonfirmasi pesanan kini memiliki jawaban.

## Logical Versus Physical Architecture

**Isi buku (hlm. 110–111).** Desain logis memetakan fungsi dan interaksi. Desain fisik menentukan proses, layanan, database, serta cara deployment. Satu komponen logis dapat tinggal bersama komponen lain di satu aplikasi.

**Ilustrasi tambahan.** Payment dapat dipanggil melalui method lokal hari ini. Memindahkannya ke proses berbeda besok mengubah timeout dan penanganan kegagalan walaupun tanggung jawab bisnisnya sama.

## Creating a Logical Architecture

**Isi buku (hlm. 112).** Identifikasi komponen merupakan siklus. Buat kandidat, tempatkan user story, analisis tanggung jawab dan karakteristik, lalu susun ulang ketika bukti berubah.

**Ilustrasi tambahan.** Tambahkan kebutuhan pemberitahuan status. Bila semua kandidat mesti mengirim email sendiri, ulangi pemetaan sebelum menduplikasi kode.

### Identifying Core Components

**Isi buku (hlm. 113–116).** Pendekatan workflow menurunkan kandidat dari langkah proses. Pendekatan actor/action memulai dari siapa melakukan apa. Entity Trap muncul ketika nama entitas seperti Order Manager menjadi wadah semua pekerjaan yang menyentuh pesanan.

**Ilustrasi tambahan.** Telusuri pelanggan memesan, gudang menyiapkan, lalu kurir mengantar. Nama Order Fulfillment dan Shipment memberi batas yang lebih mudah diuji daripada satu pengelola pesanan serbaguna.

### Assigning User Stories to Components

**Isi buku (hlm. 117).** Setiap story membantu menguji apakah suatu kandidat benar-benar memiliki alasan untuk ada. Kebutuhan yang tak memiliki tempat bisa membuka komponen baru.

**Ilustrasi tambahan.** Story pelanggan yang menginginkan kabar setiap perubahan status cocok ditempatkan pada Notification. Komponen pengiriman cukup melaporkan perubahan yang diketahuinya.

### Analyzing Roles and Responsibilities

**Isi buku (hlm. 118–119).** Periksa apakah semua tugas dalam satu komponen mendukung tujuan yang dinyatakan namanya. Cerita dalam satu transaksi pengguna bisa melibatkan beberapa pemilik logis.

**Ilustrasi tambahan.** Order Placement yang menerima alamat, menagih kartu, mengurangi stok dan mengirim email menanggung banyak alasan perubahan. Serahkan penagihan dan stok kepada pemilik masing-masing.

### Analyzing Architectural Characteristics

**Isi buku (hlm. 120).** Karakteristik dapat mendorong pemisahan atau penggabungan. Pemisahan memberi kesempatan isolasi beban dan kegagalan, dengan biaya komunikasi baru.

**Ilustrasi tambahan.** Beban pencarian katalog melonjak tanpa kenaikan pembayaran. Uji apakah pemisahan logis cukup atau dibutuhkan pemisahan deployment.

### Restructuring Components

**Isi buku (hlm. 120).** Refactoring komponen berlangsung setiap kali pengetahuan atau kebutuhan bertambah. Evaluasi dampaknya terhadap struktur kode sehari-hari.

**Ilustrasi tambahan.** Setelah dua modul selalu berubah bersama, lihat riwayat commit dan dependensi. Menggabungkannya bisa mengurangi koordinasi tanpa menghilangkan satu fungsi pengguna.

## Component Coupling

**Isi buku (hlm. 121).** Komponen dapat saling bergantung tanpa saling memanggil langsung. Data atau urutan pekerjaan bersama juga membatasi perubahan.

**Ilustrasi tambahan.** Shipping dan Invoice mengandalkan nilai status yang sama. Mengubah makna status mengharuskan kedua pihak menguji ulang.

### Static Coupling

**Isi buku (hlm. 121).** Coupling statis meliputi hubungan masuk dan keluar. Banyak pemakai memperbesar potensi dampak perubahan kontrak. Banyak dependensi keluar memperluas sumber gangguan bagi pemakai.

**Ilustrasi tambahan.** Tiga modul mengimpor kontrak Notification. Ubah satu field wajib dan periksa ketiga pemakai, termasuk yang jarang berjalan.

### Temporal Coupling

**Isi buku (hlm. 122).** Temporal coupling terjadi ketika bagian harus tersedia atau bekerja pada saat tertentu agar pekerjaan selesai. Transaksi bersama dapat memperkuat kaitan ini.

**Ilustrasi tambahan.** Jika checkout menunggu email selesai, layanan email lambat menahan pembeli. Mengirim peristiwa sesudah penerimaan melonggarkan waktu, tetapi status pengiriman email menjadi terpisah.

### The Law of Demeter

**Isi buku (hlm. 123–124).** Law of Demeter membatasi pengetahuan komponen tentang rantai pekerjaan di luar tanggung jawabnya. Memindahkan koordinasi mengubah lokasi coupling dan biaya penelusuran.

**Ilustrasi tambahan.** Order Placement melaporkan pesanan diterima. Gudang kemudian mengambil keputusan pengepakan. Perubahan cara mengepak tidak lagi membutuhkan logika baru dalam Placement.

## Case Study: Going, Going, Gone—Discovering Components

**Isi buku (hlm. 125–128).** Kasus Going, Going, Gone memetakan peserta, pelelang, dan pekerjaan streaming ke komponen. Jalur penawaran dari peserta daring dan dari pelelang memiliki tuntutan beban serta kestabilan berbeda sehingga desain awal direvisi.

**Ilustrasi tambahan.** Pisahkan penerimaan tawaran daring dari input pelelang lalu satukan keduanya di Bid Tracker. Uji bahwa lonjakan input daring tidak menghilangkan tawaran yang disampaikan pelelang.

![Online bidder → Bid capture → Bid tracker](visual/08-flow.svg)

*Ilustrasi tambahan, terkait Figures 8-16–8-17, hlm. 126–128.* Ikuti satu tawaran dari sumbernya sampai Tracker dan catat siapa yang berhak mengubah statusnya.

**Kasus buku, diadaptasi (hlm. 125–128).** Koneksi satu peserta daring yang putus merugikan peserta itu. Koneksi pelelang yang putus menghambat seluruh sesi. Karena akibat bisnisnya berbeda, penulis memisahkan Auctioneer Capture dari Bid Capture. Bid Tracker mempertemukan arus tunggal pelelang dengan banyak arus peserta. Periksa urutan tawaran di titik pertemuan, termasuk ketika input dari satu sisi tertunda.

## Rangkuman belajar

- Beri nama komponen menurut fungsi yang dapat diuji dengan sebuah story.
- Ikuti satu tawaran dari sumbernya sampai Tracker dan catat siapa yang berhak mengubah statusnya.
- Revisi batas ketika kebutuhan operasional para pelaku berbeda.

## Pertanyaan active recall

1. Haruskah dua aktor yang sama-sama memasukkan tawaran memakai satu komponen penerima?
2. Jika koneksi pelelang putus selama 10 detik, mengapa dampaknya berbeda dari koneksi satu peserta yang putus?

## Jawaban singkat

1. Satu penerima menyederhanakan implementasi jika beban dan jaminannya serupa. Penerima terpisah layak ketika lonjakan daring berpotensi menghambat pelelang. Tracker tetap perlu menyatukan hasil.
2. Satu peserta kehilangan aksesnya sendiri. Pelelang mengendalikan sesi untuk semua peserta, sehingga pemisahan capture melindungi bagian yang dampaknya lebih luas.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 8, hlm. 107–128. [Indeks materi](index.md).
