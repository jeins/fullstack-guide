---
title: "Chapter 10 — Layered Architecture Style"
---

# Chapter 10 — Layered Architecture Style

Sumber: `10Fundamentals of Software Architecture.pdf`, hlm. cetak 153–164.

Sebuah layar membutuhkan harga pesanan. Jalur yang dilewati permintaan itu menentukan siapa yang harus berubah saat penyimpanan atau aturan harga berubah.

## Topology

**Isi buku (hlm. 153–154).** Layered architecture mengelompokkan tanggung jawab teknis seperti presentation, business, persistence dan database. Layer adalah batas logis. Beberapa layer dapat berada dalam satu proses atau ditempatkan pada tier berbeda.

**Ilustrasi tambahan.** Layar memanggil layanan harga yang membaca data lewat repository. Tandai di diagram mana pemanggilan lokal dan mana yang benar-benar melewati jaringan.

## Style Specifics

**Isi buku (hlm. 155).** Aturan open dan closed menentukan apakah pemanggil boleh melompati lapisan tertentu. Pilih aturan eksplisit agar developer dapat menilai konsekuensi jalan pintas.

**Ilustrasi tambahan.** Jika Business tertutup, permintaan layar harus melewatinya meskipun hanya membaca satu field.

### Layers of Isolation

**Isi buku (hlm. 155–156).** Layers of isolation membatasi pengaruh perubahan pada kontrak antarlapisan. Lapisan atas bergantung pada apa yang ditawarkan tetangganya.

**Ilustrasi tambahan.** Ganti nama kolom harga. Jika repository tetap menghasilkan objek harga dengan arti sama, layar dapat tetap bekerja. Periksa layar yang diam-diam memakai kueri langsung.

![Presentation → Business → Persistence](visual/10-flow.svg)

*Ilustrasi tambahan, terkait Figures 10-1–10-3, hlm. 153–157.* Ganti detail database dalam pengujian dan lihat apakah kontrak Business masih cukup untuk layar.

### Adding Layers

**Isi buku (hlm. 157–158).** Lapisan tambahan bisa menampung layanan bersama. Lapisan open memungkinkan akses selektif. Architecture Sinkhole muncul ketika banyak permintaan hanya diteruskan tanpa kerja berarti di setiap lapisan.

**Ilustrasi tambahan.** Telusuri 20 permintaan paling sering. Bila mayoritas sekadar memantul melalui beberapa method kosong, nilai kembali manfaat batas itu sebelum membuka semua akses.

**Contoh adaptasi buku (hlm. 158–159).** Saat UI hanya meminta alamat pelanggan, Business dan Rules bisa sekadar meneruskan objek ke Persistence lalu mengembalikan objek yang sama. Penulis membedakan sebagian kecil request semacam ini dari aplikasi yang mayoritas jalurnya menjadi sinkhole. Ambil sampel request dan ukur pekerjaan serta alokasi objek pada tiap lapisan sebelum membuat pengecualian akses.

## Data Topologies

**Isi buku (hlm. 159).** Biasanya satu database dipakai bersama, sementara persistence menerjemahkan model aplikasi ke bentuk penyimpanan.

**Ilustrasi tambahan.** Mengubah tabel pesanan memerlukan migrasi dan pemeriksaan mapper. Akses SQL yang tersebar di UI memperluas daerah perubahan.

## Cloud Considerations

**Isi buku (hlm. 159).** Memindahkan tier ke cloud memungkinkan pemisahan infrastruktur. Komunikasi berulang antara tier lokal dan cloud dapat menaikkan latensi.

**Ilustrasi tambahan.** Uji login dan checkout dengan database pada lokasi usulan. Hitung seluruh perjalanan, termasuk kueri berulang.

## Common Risks

**Isi buku (hlm. 159).** Monolit berbagi nasib runtime. Kehabisan memori pada satu fitur dapat menghentikan aplikasi dan waktu startup memperpanjang gangguan.

**Ilustrasi tambahan.** Laporan boros memori menurunkan checkout. Uji batas penggunaan memori dan ukur pemulihan dari sudut pandang pembeli.

## Governance

**Isi buku (hlm. 159).** Aturan dependensi dapat diperiksa melalui analisis kode seperti ArchUnit. Pemeriksaan struktural melengkapi pengujian fungsi.

**Ilustrasi tambahan.** Tes layar tetap hijau ketika controller mengakses repository langsung. Jalankan pemeriksaan lapisan dari Chapter 6 untuk mendeteksi pelanggaran tersebut.

## Team Topology Considerations

**Isi buku (hlm. 160).** Spesialisasi teknis sesuai dengan lapisan, tetapi fitur lintas lapisan menuntut koordinasi. Platform dan tim fasilitasi dapat mengurangi biaya build, rilis dan pembelajaran.

**Ilustrasi tambahan.** Ikuti satu perubahan diskon dari UI sampai database. Waktu tunggu antartim bisa lebih panjang daripada waktu coding.

## Style Characteristics

**Isi buku (hlm. 161).** Susunan ini sederhana, familiar, dan relatif murah untuk dimulai. Satu unit deployment membatasi isolasi gangguan serta rilis dan scaling per fitur.

**Ilustrasi tambahan.** Menambah replika untuk satu layar sibuk juga menggandakan seluruh aplikasi dan koneksi databasenya. Ukur biaya pada trafik puncak.

### When to Use

**Isi buku (hlm. 162).** Style ini berguna untuk aplikasi kecil, kebutuhan sederhana atau titik awal ketika arah produk belum pasti. Jaga batas internal agar migrasi tetap mungkin.

**Ilustrasi tambahan.** Untuk portal internal dengan tim kecil dan beban stabil, satu rilis mudah diuji. Dokumentasikan kondisi yang membuat pilihan itu perlu ditinjau.

### When Not to Use

**Isi buku (hlm. 163).** Ukuran aplikasi dan frekuensi perubahan dapat membuat pengujian serta rilis bersama mahal.

**Ilustrasi tambahan.** Jika sepuluh tim harus menunggu satu jadwal rilis untuk perubahan lokal, bandingkan biaya koordinasi dengan biaya partisi domain.

## Examples and Use Cases

**Isi buku (hlm. 163–164).** Sistem operasi dan jaringan menunjukkan alasan membagi tanggung jawab ke lapisan, dari perangkat keras sampai antarmuka yang dipakai aplikasi.

**Ilustrasi tambahan.** Program meminta berkas melalui API sistem. Ia tetap dapat memakai kontrak itu ketika driver berubah, selama perilaku yang dijanjikan dipertahankan.

## Rangkuman belajar

- Tentukan layer yang wajib dilewati dan alasan bisnis atau isolasinya.
- Ganti detail database dalam pengujian dan lihat apakah kontrak Business masih cukup untuk layar.
- Periksa biaya permintaan yang hanya diteruskan.

## Pertanyaan active recall

1. Apa akibat memberi layar akses SQL langsung?
2. Kapan jalur yang melewati banyak lapisan memberi alasan meninjau ulang batasnya?

## Jawaban singkat

1. Layar mungkin menghemat langkah tetapi ikut terikat pada skema. Jalur melalui kontrak tetap mengisolasi pemakai jika aturan layer dan bentuk respons dipertahankan.
2. Jika sebagian besar request hanya diteruskan tanpa validasi, transformasi atau isolasi yang dibutuhkan, ambil sampel dan ukur ongkosnya. Tetap periksa alasan batas sebelum membukanya.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 10, hlm. 153–164. [Indeks materi](index.md).
