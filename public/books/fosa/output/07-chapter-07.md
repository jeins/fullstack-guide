---
title: "Chapter 7 — The Scope of Architectural Characteristics"
---

# Chapter 7 — The Scope of Architectural Characteristics

Sumber: `7Fundamentals of Software Architecture.pdf`, hlm. cetak 95–106.

Satu bagian harus menyerap ribuan tawaran, bagian lain harus memproses pembayaran dengan benar. Sampai di mana masing-masing janji itu berlaku?

## Architectural Quanta and Granularity

**Isi buku (hlm. 96–98).** Quantum adalah unit arsitektur yang bisa di-deploy sendiri, menjalankan tanggung jawab yang kohesif, dan memiliki sedikit ketergantungan statis pada detail implementasi di luar batasnya. Bentuk jamaknya quanta. Bounded context membatasi makna istilah domain. Coupling semantik muncul ketika konsep harus disepakati, sedangkan coupling implementasi muncul ketika bagian lain mengetahui cara kerja internal.

**Ilustrasi tambahan.** Dua layanan memakai istilah pelanggan, tetapi memiliki model berbeda. Mereka masih terikat secara statis jika keduanya memerlukan tabel yang sama untuk mulai bekerja. Matikan tabel itu dan amati batas kegagalan sesungguhnya.

## Synchronous Communication

**Isi buku (hlm. 99).** Coupling dinamis muncul saat layanan bekerja bersama. Panggilan sinkron membuat keberhasilan pemanggil pada saat itu bergantung pada waktu respons dan ketersediaan penerima. Antrean memberi kedua pihak kelonggaran waktu selama kapasitasnya memadai.

**Ilustrasi tambahan.** Auction menerima 100 permintaan sesaat, sedangkan Payment menangani 10 per detik. Bila setiap permintaan menunggu Payment, pelanggan ikut menunggu. Bila disimpan dalam queue, Auction bisa mengonfirmasi penerimaan lebih dahulu. Status pembayaran masih tertunda.

![Bid accepted → Payment queue → Payment recorded](visual/07-flow.svg)

*Ilustrasi tambahan, terkait hlm. 99–100.* Bandingkan waktu konfirmasi, kedalaman antrean, dan laju penyelesaian sesudah lonjakan.

## The Impact of Scoping

**Isi buku (hlm. 100–101).** Scoping mengelompokkan pekerjaan menurut karakteristik yang harus dipenuhi bersama. Batas layanan yang digambar di kertas baru bermakna setelah dependensi deployment, data, dan komunikasi diperiksa.

**Ilustrasi tambahan.** Beri label target latensi pada jalur penawaran dan target integritas pada pembayaran. Jika keduanya tetap menunggu satu transaksi bersama, perubahan struktur diperlukan sebelum target dapat dioperasikan sendiri.

### Scoping and Architectural Style

**Isi buku (hlm. 102).** Bila satu kelompok karakteristik mencukupi, monolit menjadi kandidat sederhana. Bila beberapa kelompok membutuhkan perlakuan berbeda, periksa batas quantum, cara komunikasi, lalu kepemilikan data untuk menilai manfaat distribusi.

**Ilustrasi tambahan.** Laporan harian bisa menunggu. Pindahkan pembacaan analitik dari jalur interaktif hanya jika pengujian menunjukkan laporan memang mengganggu transaksi.

### Kata: Going Green

**Isi buku (hlm. 103–104).** Pada Going Green, kanal pelanggan memerlukan skala dan availability, penilaian perangkat membutuhkan perubahan aturan yang cepat, dan back office menekankan integritas, audit serta keamanan. Model ponsel baru cepat kehilangan nilai jual sehingga kecepatan memperbarui penilaian bernilai bisnis.

**Ilustrasi tambahan.** Rilis aturan harga perangkat baru tanpa merilis pembayaran. Jika perubahan itu masih menuntut migrasi tabel pembayaran, selidiki kembali batas yang dianggap mandiri.

**Kasus buku, diadaptasi (hlm. 103–105).** Pelanggan menerima penawaran untuk ponsel melalui kios atau situs. Setelah perangkat diterima, GG menilai kondisinya, membayar pemilik, lalu menjual kembali atau mendaur ulang perangkat. Mempercepat rilis aturan penilaian memberi GG kesempatan memperoleh model baru ketika harga jualnya masih tinggi. Sebaliknya, perubahan catatan pembayaran harus dapat diaudit. Pisahkan kedua kebutuhan itu pada peta quantum, lalu cari database atau panggilan sinkron yang masih mengikatnya.

## Scoping and the Cloud

**Isi buku (hlm. 105–106).** Di cloud, batas kemampuan turut dibentuk orkestrasi container atau layanan terkelola yang dipakai sebagai komponen. Periksa sifat tiap dependensi penyedia dan cara layanan digabungkan.

**Ilustrasi tambahan.** Aplikasi bisa menambah replika dalam semenit, tetapi antrean menerima pesan dengan kuota tetap. Uji jalur sampai konsumen menyelesaikan pekerjaan sebelum menyatakan seluruh quantum elastis.

## Rangkuman belajar

- Pisahkan janji penerimaan dari janji pembayaran selesai.
- Bandingkan waktu konfirmasi, kedalaman antrean, dan laju penyelesaian sesudah lonjakan.
- Beban berkepanjangan yang melebihi kapasitas penerima tetap menumpuk.

## Pertanyaan active recall

1. Apa yang dilihat pelanggan ketika pembayaran melambat?
2. Saat Payment berhenti 30 detik, ukuran mana yang membedakan pelanggan sudah dilayani dari pekerjaan yang tertunda?

## Jawaban singkat

1. Pada panggilan sinkron, konfirmasi ikut menunggu Payment. Dengan queue yang menyimpan pesan, aplikasi dapat menampilkan status diterima dan memperbaruinya setelah pembayaran berhasil.
2. Ukur waktu sampai receipt dan waktu sampai Payment selesai secara terpisah. Backlog dan usia pesan tertua menunjukkan apakah kedua janji itu makin berjauhan.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 7, hlm. 95–106. [Indeks materi](index.md).
