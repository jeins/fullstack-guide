---
title: "Chapter 9 — Foundations"
---

# Chapter 9 — Foundations

Sumber: `9Fundamentals of Software Architecture.pdf`, hlm. cetak 131–152.

Mengganti panggilan method dengan panggilan jaringan mengubah cara aplikasi gagal. Bab ini menyiapkan kosakata untuk membandingkan berbagai style pada bab berikutnya.

## Styles Versus Patterns

**Isi buku (hlm. 131–132).** Style menyatakan bentuk keseluruhan sistem melalui topologi komponen, deployment, komunikasi, dan organisasi data. Pattern memberi solusi pada masalah berulang dalam konteks tertentu.

**Ilustrasi tambahan.** Satu modular monolith dapat menggunakan pola publish/subscribe internal. Keberadaan event saja belum menjelaskan unit rilis atau kepemilikan data.

## Fundamental Patterns

**Isi buku (hlm. 133).** Bentuk awal arsitektur memperlihatkan bagaimana batas mesin dan pembagian kerja memengaruhi desain berikutnya.

**Ilustrasi tambahan.** Gambar siapa yang mengirim permintaan dan siapa yang menyimpan data. Dari situ tim bisa menelusuri biaya menambah satu batas jaringan.

### Big Ball of Mud

**Isi buku (hlm. 133).** Big Ball of Mud timbul ketika dependensi menyebar tanpa struktur yang terjaga. Informasi menjadi global atau diduplikasi sehingga perubahan menjalar.

**Ilustrasi tambahan.** Perubahan nama kolom menyentuh tampilan, penagihan dan laporan sekaligus. Petakan pemakai sebelum menjanjikan pemisahan modul.

### Unitary Architecture

**Isi buku (hlm. 134).** Pada unitary architecture, aplikasi dan sumber daya beroperasi sebagai satu kesatuan pada satu mesin. Distribusi belum menjadi persoalan utama.

**Ilustrasi tambahan.** Ketika mesin kasir mati, seluruh aplikasi lokal ikut berhenti. Replikasi mesin mengangkat pertanyaan baru tentang data yang perlu diselaraskan.

### Client/Server

**Isi buku (hlm. 135–136).** Client/server memisahkan pihak yang meminta dari pihak yang melayani. Contohnya desktop dengan database server, browser dengan web server, SPA dengan API, serta tiga tier yang membedakan presentasi, aplikasi dan data.

**Ilustrasi tambahan.** Ikuti satu klik sampai kueri database. Hitung batas proses yang dilewati. Tiga lapisan kode dalam satu proses memiliki sifat kegagalan berbeda dari tiga tier terpisah.

## Architecture Partitioning

**Isi buku (hlm. 137–139).** Partisi tingkat atas dapat mengikuti fungsi teknis atau domain bisnis. Conway’s Law mengaitkan struktur sistem dengan jalur komunikasi organisasi.

**Ilustrasi tambahan.** Untuk mengubah promo, catat apakah satu tim promo dapat menyelesaikannya atau harus menunggu tim UI, logika dan data. Pilihan partisi terlihat dari siapa yang perlu berkoordinasi.

### Kata: Silicon Sandwiches—Partitioning

**Isi buku (hlm. 140–142).** Silicon Sandwiches dapat mengelompokkan alur pembelian dan pengiriman, atau mengelompokkan perilaku umum serta variasi lokal. Setiap batas membuat jenis perubahan tertentu lebih mudah.

**Ilustrasi tambahan.** Masukkan promo baru untuk satu kota. Bandingkan berapa kelompok harus mengubah kode pada tiap rancangan serta peluang duplikasi aturan lokal.

**Perbandingan dalam kata (hlm. 140–142).** Pada partisi domain, perubahan cara membeli lebih mudah diikuti dari awal sampai akhir, tetapi aturan lokal yang serupa dapat muncul pada beberapa domain. Pada partisi teknis Common/Local, variasi cabang mudah ditemukan, tetapi perubahan pada Common bisa memengaruhi semua alur. Pilih satu perubahan nyata dan tandai file, pemilik, serta tabel yang harus berpindah bersama. Biaya migrasi data dapat tetap tinggi meski kode sudah terpisah.

## Monolithic Versus Distributed Architectures

**Isi buku (hlm. 143).** Monolit merilis satu unit. Arsitektur terdistribusi memberi unit fisik terpisah dengan biaya operasi, komunikasi dan konsistensi tambahan.

**Ilustrasi tambahan.** Ubah satu panggilan lokal menjadi HTTP. Pengirim sekarang bisa mengalami timeout meskipun penerima sebenarnya telah menyimpan pesanan.

### Fallacy #1: The Network Is Reliable

**Isi buku (hlm. 144).** Koneksi jaringan dapat gagal meskipun kedua proses sehat. Respons yang hilang membuat hasil operasi belum pasti dari sudut pandang pengirim.

**Ilustrasi tambahan.** Jika konfirmasi terputus sesudah commit, periksa ID pesanan sebelum mengulang agar pembeli tidak membayar dua kali.

![Checkout → Payment service → Payment database](visual/09-flow.svg)

*Ilustrasi tambahan, terkait Figures 9-7–9-8, hlm. 144.* Telusuri apakah pembayaran tersimpan ketika respons ke Checkout hilang.

### Fallacy #2: Latency Is Zero

**Isi buku (hlm. 144).** Setiap perjalanan jaringan menambah waktu. Panggilan berantai mengakumulasi latensi sepanjang jalur kritis.

**Ilustrasi tambahan.** Lima panggilan berurutan masing-masing 40 ms menambah sekitar 200 ms sebelum waktu pemrosesan. Ukur jalur lengkap.

### Fallacy #3: Bandwidth Is Infinite

**Isi buku (hlm. 145).** Bandwidth terbatas. Stamp coupling terjadi ketika penerima butuh sebagian kecil struktur tetapi harus menerima seluruh payload.

**Ilustrasi tambahan.** Layar yang hanya memerlukan kode pos menerima profil lengkap. Batasi field kontrak lalu ukur ukuran respons dan jumlah pemanggilan tambahan.

### Fallacy #4: The Network Is Secure

**Isi buku (hlm. 146).** Kepercayaan pada jaringan internal saja tidak cukup untuk mengendalikan akses. Identitas dan izin tetap relevan pada komunikasi antarlayanan.

**Ilustrasi tambahan.** Pastikan akun layanan laporan hanya dapat membaca data yang diperlukan. Periksa izin di batas layanan ketika jalur baru dibuat.

### Fallacy #5: The Topology Never Changes

**Isi buku (hlm. 147).** Perangkat, rute dan aturan jaringan berubah dan dapat mengubah perilaku aplikasi.

**Ilustrasi tambahan.** Sesudah perubahan rute, ukur kembali latensi antarwilayah sebelum menyimpulkan regresi berasal dari kode.

### Fallacy #6: There Is Only One Administrator

**Isi buku (hlm. 148).** Banyak tim dapat mengelola jaringan dan kebijakan yang berlainan. Kepemilikan operasional memengaruhi waktu diagnosis.

**Ilustrasi tambahan.** Saat jalur pembayaran terganggu, tetapkan kontak aplikasi, jaringan dan penyedia agar satu insiden dapat ditelusuri lintas batas.

### Fallacy #7: Transport Cost Is Zero

**Isi buku (hlm. 148).** Transpor memiliki biaya perangkat, operasi dan pemindahan data. Masukkan biaya komunikasi dalam evaluasi distribusi.

**Ilustrasi tambahan.** Laporan memindahkan jutaan rekaman lintas lokasi setiap hari. Bandingkan biaya itu dengan mengeksekusi agregasi dekat data.

### Fallacy #8: The Network Is Homogeneous

**Isi buku (hlm. 149).** Jaringan terdiri atas perangkat dan konfigurasi yang beragam. Perilaku di satu lingkungan belum tentu sama di lingkungan lain.

**Ilustrasi tambahan.** Uji timeout dan pemulihan pada rute yang mewakili cabang jauh sebelum menetapkan batas waktu global.

### The Other Fallacies

**Isi buku (hlm. 149–150).** Penulis menambahkan kesulitan versioning, kemungkinan gagalnya kompensasi, dan kebutuhan observability dalam sistem terdistribusi.

**Ilustrasi tambahan.** Pembatalan pembayaran juga dapat timeout. Simpan status pekerjaan, versi pesan, dan ID korelasi agar operator dapat merekonsiliasinya.

**Perspektif praktis — satu timeout, beberapa keadaan yang mungkin.**

| Keadaan setelah Checkout mengirim | Yang dilihat pembeli | Bukti untuk memutuskan tindakan |
|---|---|---|
| Request tidak mencapai Payment | Timeout | Tidak ada transaksi dengan ID tersebut di Payment. Coba lagi memakai ID yang sama. |
| Payment menyimpan hasil, balasan hilang | Timeout yang sama | Transaksi dengan ID tersebut sudah berhasil. Kembalikan hasil lama. |
| Payment masih bekerja | Timeout yang sama | Status belum final. Tanyakan lagi atau tampilkan pending sesuai kontrak. |

Dari sisi pengguna ketiganya tampak identik. Keputusan mengulang memerlukan identitas dan sumber data yang dapat menjawab apa yang sudah committed.

## Team Topologies and Architecture

**Isi buku (hlm. 151).** Stream-aligned team memiliki aliran nilai bisnis. Enabling team membantu tim lain menguasai kemampuan baru, complicated-subsystem team menangani spesialisasi mendalam, dan platform team menyediakan layanan internal mandiri.

**Ilustrasi tambahan.** Tim checkout dapat merilis lewat platform self-service. Jika setiap rilis memerlukan tiket manual ke tim platform, ukur waktu tunggu untuk melihat hambatan yang tersisa.

## On to Specific Styles

**Isi buku (hlm. 152).** Bab-bab style berikutnya menggunakan dimensi pembanding yang sama agar pilihan dapat ditimbang terhadap kebutuhan sistem.

**Ilustrasi tambahan.** Tetapkan dulu kebutuhan rilis mandiri dan toleransi kegagalan. Gunakan dua kebutuhan itu ketika membandingkan layered dengan service-based.

## Rangkuman belajar

- Bedakan batas kode dari batas jaringan dan deployment.
- Telusuri apakah pembayaran tersimpan ketika respons ke Checkout hilang.
- Hitung biaya distribusi pada jalur yang benar-benar dilalui pengguna.

## Pertanyaan active recall

1. Pembeli mengalami timeout. Apakah pembayaran aman langsung diulang?
2. Lima panggilan berurutan masing-masing menambah 40 ms. Apa yang dapat disimpulkan sebelum mengukur waktu pemrosesan?

## Jawaban singkat

1. Pengulangan tanpa identitas stabil bisa membuat pembayaran kedua. Periksa status dengan ID operasi atau gunakan pemrosesan idempoten sebelum mengulang.
2. Komponen perjalanan itu sendiri sudah menambah sekitar 200 ms. Waktu komputasi, antrean dan variasi jaringan masih perlu dihitung.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 9, hlm. 131–152. [Indeks materi](index.md).
