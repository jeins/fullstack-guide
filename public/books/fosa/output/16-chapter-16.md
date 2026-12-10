---
title: "Chapter 16 — Space-Based Architecture Style"
---

# Chapter 16 — Space-Based Architecture Style

Sumber: `16Fundamentals of Software Architecture.pdf`, hlm. cetak 283–314.

Saat penjualan tiket dibuka, menambah web server belum tentu membantu bila semua permintaan masih berebut database. Space-based architecture memindahkan pekerjaan di jalur sibuk ke unit pemrosesan dan data dalam memori.

## Topology

**Isi buku (hlm. 284–285).** Processing unit menjalankan logika aplikasi bersama data kerja dalam memori. Middleware mengarahkan permintaan dan mengoordinasikan unit, sedangkan jalur persistence dapat dipisahkan dari respons pengguna.

**Ilustrasi tambahan.** Pembeli memilih kursi. Unit memeriksa state di grid, lalu mengirim perubahan ke jalur persistence. Tentukan kapan pemesanan resmi dianggap tahan terhadap kegagalan.

## Style Specifics

**Isi buku (hlm. 286).** Komponen style ini membagi tanggung jawab antara menerima pekerjaan, menyimpan state aktif, mengalokasikan kapasitas dan menjaga database tetap selaras.

**Ilustrasi tambahan.** Ikuti satu pembelian melalui unit, grid dan writer. Catat bagian yang selesai sebelum browser menerima konfirmasi.

### Processing Unit

**Isi buku (hlm. 286).** Processing unit adalah unit aplikasi yang dapat ditambah atau dikurangi untuk mengubah kapasitas. Isinya bisa sebagian domain atau aplikasi yang lebih luas.

**Ilustrasi tambahan.** Tambahkan satu unit untuk lonjakan pembelian. Ukur waktu siap melayani setelah cache yang diperlukan tersedia.

### Virtualized Middleware

**Isi buku (hlm. 287).** Virtualized middleware menyembunyikan detail distribusi melalui messaging grid, data grid, processing grid dan deployment manager.

**Ilustrasi tambahan.** Ketika unit dihapus, permintaan baru perlu dirutekan ke unit sehat dan data tetap tersedia. Uji perubahan keanggotaan saat trafik aktif.

### Messaging Grid

**Isi buku (hlm. 287).** Messaging grid menerima dan merutekan request ke processing unit, termasuk pertimbangan sesi serta distribusi beban.

**Ilustrasi tambahan.** Jika sesi disimpan lokal, memindahkan pembeli ke unit lain dapat menghilangkan keranjang. Pastikan strategi routing sesuai pemilik state.

### Data Grid

**Isi buku (hlm. 288–295).** Data grid menyediakan data kerja. Replicated cache mendekatkan salinan ke setiap unit tetapi menambah sinkronisasi. Distributed cache membagi data dan bisa memerlukan akses lintas node. Near-cache memadukan salinan lokal dengan backing cache.

**Ilustrasi tambahan.** Harga lokal masih 100 ketika backing cache berubah ke 110. Tetapkan aturan invalidasi atau batas usia sebelum harga lokal dipakai untuk transaksi.

### Processing Grid

**Isi buku (hlm. 296).** Processing grid mengoordinasikan pekerjaan yang membutuhkan beberapa unit, termasuk urutan dan distribusi tugas.

**Ilustrasi tambahan.** Jika satu permintaan memerlukan perhitungan harga dan ketersediaan, ukur biaya koordinasi serta hasil ketika satu unit lambat.

### Deployment Manager

**Isi buku (hlm. 297).** Deployment manager menambah atau mengurangi processing unit berdasarkan kebutuhan. Kecepatan pendeteksian dan startup memengaruhi elasticity.

**Ilustrasi tambahan.** Jadwalkan kapasitas sebelum tiket dijual. Amati pembeli pertama, yang bisa mengalami antrean sebelum autoscaling reaktif selesai.

### Data Pumps

**Isi buku (hlm. 297).** Data pump mengalirkan perubahan secara asinkron ke jalur persistence sehingga transaksi pengguna tidak harus menunggu setiap penulisan database.

**Ilustrasi tambahan.** Setelah pembelian, pump menampung perubahan stok. Jika broker tertahan, ukur backlog dan umur perubahan tertua.

![Processing unit → Data pump → Persistent store](visual/16-flow.svg)

*Ilustrasi tambahan, terkait Figures 16-10–16-12, hlm. 297–299.* Bandingkan waktu respons dengan waktu data terlihat di storage dan hasil dua update serentak pada kunci yang sama.

### Data Writers

**Isi buku (hlm. 298–299).** Data writer mengambil perubahan dari pump dan menyimpannya. Writer dapat dibagi menurut domain atau dibuat khusus per pump, dengan trade-off isolasi terhadap biaya operasi.

**Ilustrasi tambahan.** Writer tiket gagal sementara writer pelanggan sehat. Pada pemulihan, pastikan replay perubahan tiket tidak mengurangi stok dua kali.

### Data Readers

**Isi buku (hlm. 300–301).** Data reader membawa data persisten kembali ke unit atau cache untuk inisialisasi dan kebutuhan baca. Terlalu sering kembali ke database mengembalikan bottleneck lama.

**Ilustrasi tambahan.** Sesudah restart, ukur waktu mengisi data kursi sebelum unit menerima transaksi. Cache kosong serentak dapat membanjiri database.

## Data Topologies

**Isi buku (hlm. 302).** Penyimpanan permanen dan cache melayani kebutuhan berbeda. Pilihan satu atau beberapa database harus sesuai pemilik data serta cara reader dan writer berbagi kontrak.

**Ilustrasi tambahan.** Putuskan apakah laporan membaca database persisten atau state grid. Selama pump tertunda, keduanya mungkin menunjukkan waktu pembaruan berbeda.

## Cloud Considerations

**Isi buku (hlm. 302).** Cloud membantu penyediaan unit elastis. Kombinasi cloud dan on-prem menambahkan latensi serta biaya pada sinkronisasi dan persistence.

**Ilustrasi tambahan.** Tempatkan writer dekat database, kemudian ukur seberapa lama perubahan dari grid cloud baru terlihat di laporan.

## Common Risks

**Isi buku (hlm. 303).** Risiko terpusat pada memori, konsistensi salinan dan kemampuan memulihkan data. Rendahnya latensi baca saja belum memvalidasi transaksi.

**Ilustrasi tambahan.** Uji node hilang sesudah respons dan sebelum writer menyimpan perubahan. Tentukan data apa yang dapat dipulihkan.

### Frequent Reads from the Database

**Isi buku (hlm. 303).** Frequent reads dari database meniadakan keuntungan jalur memori. Periksa penyebab cache miss sebelum sekadar menambah processing unit.

**Ilustrasi tambahan.** Jika semua unit membaca ulang tabel harga saat diskon mulai, ukur lonjakan query dan rancang pemanasan data yang diperlukan.

### Data Synchronization and Consistency

**Isi buku (hlm. 304).** Penundaan replikasi memberi jendela saat unit berbeda melihat versi berbeda. Tetapkan konsistensi yang diperlukan per jenis data.

**Ilustrasi tambahan.** Katalog dapat menoleransi tampilan lama beberapa detik, tetapi mengalokasikan kursi yang sama dua kali melanggar janji kepada pelanggan.

### High Data Volumes

**Isi buku (hlm. 304).** Data besar memperbesar kebutuhan memori, waktu transfer dan biaya setiap replika. Replikasi penuh bisa tidak ekonomis.

**Ilustrasi tambahan.** Pisahkan data aktif dari riwayat. Ukur working set pada jam penjualan sebelum memperkirakan jumlah unit.

**Perbandingan dari Table 16-1 (hlm. 294).** Cache tereplikasi cocok untuk himpunan kerja relatif kecil dengan pembacaan sering dan perubahan jarang. Menambah salinan memperbanyak titik yang perlu menerima pembaruan. Cache terdistribusi mengarahkan pemilik kunci tertentu pada partisi tertentu. Ini mengurangi benturan penulisan tetapi menjadikan routing, redundansi partisi dan akses jaringan penting bagi availability. Profil pelanggan yang stabil dan stok yang berebut update tidak harus memakai satu model yang sama.

### Data Collisions

**Isi buku (hlm. 304–306).** Data collision terjadi bila dua unit memperbarui salinan lama sebelum mengetahui perubahan pihak lain. Risiko dipengaruhi laju update, jumlah unit, ukuran himpunan data dan replication latency.

**Ilustrasi tambahan.** Dua unit melihat stok 20. A menjual 3 dan menulis 17, B menjual 2 dan menulis 18. Menyalin nilai terakhir bisa menghasilkan 17 atau 18, padahal hasil bisnis seharusnya 15. Uji penulis tunggal per kunci atau operasi atomik.

**Percobaan Java — dua penjualan dari versi stok yang sama.** [StockCollision.java](java/StockCollision.java) menjalankan urutan kejadian secara deterministik. Kedua unit menghitung dari stok awal yang sama:

```java
int replicaA = initialStock - 3;
int replicaB = initialStock - 2;
```

Dari folder `output`, jalankan `java java/StockCollision.java` dengan JDK 11+. Hasilnya:

```text
A=17 B=18
B replicated last=18
Both sales applied by one owner=15
```

Angka 18 benar menurut pembacaan lokal B, tetapi menghilangkan penjualan A jika disalin sebagai nilai akhir. Percobaan memodelkan satu urutan replikasi dan tidak mengestimasi probabilitas tabrakan pada produk cache tertentu. Pada beban nyata, ukur frekuensi update per kunci dan latency replikasi, terutama pada barang terlaris.


**Perspektif praktis — pilih data uji yang mengungkap hot key.** Dua pengujian dengan jumlah penjualan sama dapat memberi hasil berbeda. Pada uji pertama, sebarkan transaksi ke 50.000 produk. Pada uji kedua, arahkan sebagian besar transaksi ke satu kursi atau satu lot. Bandingkan jumlah konflik, waktu tunggu dan nilai stok akhir. Estimasi berbasis jumlah entri cache saja dapat menyembunyikan persebaran beban yang sangat timpang.

## Governance

**Isi buku (hlm. 307–309).** Pantau pemakaian memori, waktu sinkronisasi cache dan backlog data pump. Masing-masing mendeteksi kegagalan yang bisa tersembunyi di balik respons pengguna yang cepat.

**Ilustrasi tambahan.** Beri alarm bila umur perubahan tertua terus naik meski jumlah unit stabil. Writer atau database mungkin tidak mampu mengejar.

## Team Topology Considerations

**Isi buku (hlm. 310).** Keahlian khusus middleware dan grid dapat disediakan tim subsistem atau platform. Tim domain tetap perlu memahami arti konsistensi data bagi pengguna.

**Ilustrasi tambahan.** Platform menyediakan data grid, sedangkan tim tiket menentukan apakah kursi boleh dialokasikan sebelum persistence selesai.

## Style Characteristics

**Isi buku (hlm. 311–312).** Style ini kuat pada beban berubah tajam dan akses memori cepat. Harga yang dibayar termasuk kompleksitas implementasi, biaya infrastruktur, testing terdistribusi dan penanganan konsistensi.

**Ilustrasi tambahan.** Bandingkan harga tambahan memori dan operasional grid dengan dampak bisnis kehilangan penjualan selama lonjakan.

## Examples and Use Cases

**Isi buku (hlm. 313).** Kasus yang cocok memiliki beban konkuren ekstrem dan lonjakan yang sulit ditangani melalui database sentral di jalur kritis.

**Ilustrasi tambahan.** Bandingkan dua profil beban: portal internal dengan 10 pembeli tetap dan tiket yang habis dalam menit. Biaya grid lebih mudah dibenarkan pada kasus kedua.

### Concert Ticketing System

**Isi buku (hlm. 313).** Pada penjualan konser, waktu mulai diketahui tetapi intensitas perebutan tempat tinggi. Unit dapat disiapkan lebih awal.

**Ilustrasi tambahan.** Siapkan kapasitas lalu uji 100 pembeli memesan kursi terakhir. Verifikasi hanya satu hasil berstatus terjual.

### Online Auction System

**Isi buku (hlm. 313–314).** Pada lelang, jumlah peserta serta waktu tawaran sulit diprediksi. Unit dapat ditambah saat permintaan naik dan dilepas sesudahnya.

**Ilustrasi tambahan.** Lonjakan pada satu lot juga merupakan hot key. Uji urutan pemenang pada lot tersebut, selain throughput agregat seluruh lelang.

## Rangkuman belajar

- Bedakan state yang dipakai untuk merespons dari salinan yang tersimpan permanen.
- Bandingkan waktu respons dengan waktu data terlihat di storage dan hasil dua update serentak pada kunci yang sama.
- Pilih strategi cache berdasarkan ukuran, volatilitas serta toleransi kehilangan atau keterlambatan.

## Pertanyaan active recall

1. Dua unit mengurangi stok 20 masing-masing sebanyak 3 dan 2 dari salinan lokal. Apa akibatnya?
2. Mengapa menambah processing unit dapat memperburuk risiko pada replicated cache untuk stok populer?

## Jawaban singkat

1. Nilai 17 atau 18 dapat menimpa perubahan lain, sehingga stok tercatat terlalu tinggi. Serialisasi atau operasi atomik yang tepat mempertahankan kedua pengurangan dan menghasilkan 15.
2. Semakin banyak tempat menulis salinan yang sama, semakin banyak kesempatan dua update berangkat dari nilai lama sebelum sinkronisasi. Ukur laju update per kunci dan replication latency.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 16, hlm. 283–314. [Indeks materi](index.md).
