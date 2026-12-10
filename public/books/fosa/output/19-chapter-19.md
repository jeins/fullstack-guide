---
title: "Chapter 19 — Choosing the Appropriate Architecture Style"
---

# Chapter 19 — Choosing the Appropriate Architecture Style

Sumber: `19Fundamentals of Software Architecture.pdf`, hlm. cetak 359–370.

Kedai sandwich dan lelang daring sama-sama menerima transaksi. Pola beban, kebutuhan variasi lokal, dan biaya koordinasinya membuat kandidat style yang masuk akal bisa berbeda.

## Shifting "Fashion" in Architecture

**Isi buku (hlm. 359–360).** Pilihan yang populer berubah ketika teknologi, biaya, praktik engineering dan kebutuhan pasar berubah. Keunggulan suatu style bergantung pada konteks yang memungkinkan keunggulan itu terwujud.

**Ilustrasi tambahan.** Bandingkan kesiapan observability serta otomatisasi deployment organisasi sekarang dengan asumsi di balik studi kasus microservices yang ingin ditiru.

## Decision Criteria

**Isi buku (hlm. 361–363).** Pertimbangkan domain, kebutuhan karakteristik, topologi data, cloud, struktur organisasi, dan kesesuaian bentuk domain dengan bentuk arsitektur. Isomorphism membantu menilai seberapa langsung konsep bisnis terwakili dalam struktur.

**Ilustrasi tambahan.** Telusuri perubahan satu aturan menu sampai ke unit kode, tim dan data. Catat berapa batas harus dilintasi pada tiap kandidat.

## Monolith Case Study: Silicon Sandwiches

**Isi buku (hlm. 364).** Silicon Sandwiches dapat memenuhi kebutuhan awal melalui satu unit rilis. Perbandingan yang relevan adalah bagaimana struktur internal mengakomodasi perubahan fitur dan variasi franchise.

**Ilustrasi tambahan.** Minta dua kandidat melaksanakan perubahan promo lokal dan perluasan menu nasional. Bandingkan biaya masing-masing, bukan sekadar banyaknya kotak diagram.

### Modular Monolith

**Isi buku (hlm. 365).** Modular monolith membagi sistem kedai menurut tanggung jawab domain. Order, menu dan pengantaran dapat memiliki pemilik logis yang jelas selama deployment tetap bersama.

**Ilustrasi tambahan.** Tim delivery mengganti perkiraan waktu tanpa mengubah pemilihan menu. Uji batas package dan pemakai kontrak sebelum rilis aplikasi.

### Microkernel

**Isi buku (hlm. 366).** Microkernel menonjol bila variasi lokal memiliki titik ekstensi yang konsisten. Core membawa workflow nasional, plug-in membawa variasi khusus.

**Ilustrasi tambahan.** Cabang menambah aturan promo melalui plug-in. Jika setiap perubahan justru mengubah core, periksa apakah variasinya memang sesuai kontrak ekstensi.

## Distributed Case Study: Going, Going, Gone

**Isi buku (hlm. 367–370).** Going, Going, Gone memisahkan input peserta, input pelelang, streaming, pelacakan, sesi dan pembayaran sesuai karakteristiknya. Antrean memberi buffer untuk kecepatan produsen dan konsumen yang berbeda.

**Ilustrasi tambahan.** Saat banyak lelang tutup bersamaan, Auction Session mengantrekan pembayaran. Verifikasi urutan tawaran dan hasil pembayaran secara terpisah karena kedua jalur menjanjikan hal berbeda.

![Auction session → Payment queue → Payment provider](visual/19-flow.svg)

*Ilustrasi tambahan, terkait Figures 19-5–19-6, hlm. 368–370.* Uji akhir lelang serentak dan ukur apakah backlog pembayaran mengganggu pencatatan pemenang.

**Uji pilihan pada kasus lelang (hlm. 367–370).** Bid Capture daring hanya perlu meneruskan input ke Tracker, sedangkan Auctioneer Capture melayani jalur pelelang yang jumlah koneksinya kecil tetapi sangat penting bagi kelangsungan sesi. Tracker menyatukan urutan kedua sumber. Antrean memberi toleransi pada perbedaan laju. Jika antrean terus tumbuh, periksa usia tawaran tertua dan aturan penutupan sebelum menjanjikan bahwa semua tawaran yang diterima sudah tercermin pada papan lelang.

**Perspektif praktis — bandingkan dua rancangan kedai dengan perubahan yang sama.**

| Perubahan uji | Modular monolith | Microkernel |
|---|---|---|
| Promo khusus satu franchise | Masuk ke modul promo dengan aturan lokal yang terenkapsulasi. | Daftarkan plug-in selama aturan sesuai kontraknya. |
| Tipe promo baru membutuhkan data baru | Tinjau kontrak antarcomponent serta skema umum. | Tinjau apakah kontrak ekstensi lama tetap dapat berjalan. |
| Seluruh cabang memakai proses checkout baru | Perubahan menyentuh modul pemesanan dan pengujian integrasi. | Perubahan core bisa memerlukan regresi semua plug-in. |

Catat frekuensi masing-masing jenis perubahan. Pilihan yang murah untuk variasi lokal belum tentu murah untuk perubahan alur bersama.

## Rangkuman belajar

- Pilih beberapa kandidat yang memenuhi kebutuhan dominan, lalu gunakan perubahan bisnis yang sama untuk membandingkannya.
- Uji akhir lelang serentak dan ukur apakah backlog pembayaran mengganggu pencatatan pemenang.
- Catat asumsi yang dapat mengubah pilihan ketika organisasi bertumbuh.

## Pertanyaan active recall

1. Jika variasi promo per cabang menjadi perubahan paling sering, pilihan apa yang diuji dahulu?
2. Mengapa hardware streaming dan koneksi pelelang tidak harus di-scale dengan aturan yang sama?

## Jawaban singkat

1. Uji apakah plug-in dapat menampung variasi tanpa perubahan core. Modul biasa masih layak bila variasi dapat ditangani murah di dalam domain dan rilis bersama dapat diterima.
2. Mereka melayani lalu lintas serta kegagalan yang berbeda. Bandingkan volume penonton dengan kebutuhan mempertahankan satu sesi pelelang yang menentukan kelangsungan lelang.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 19, hlm. 359–370. [Indeks materi](index.md).
