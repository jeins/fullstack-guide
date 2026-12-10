---
title: "Chapter 18 — Microservices Architecture"
---

# Chapter 18 — Microservices Architecture

Sumber: `18Fundamentals of Software Architecture.pdf`, hlm. cetak 329–357.

Microservices memberi otonomi perubahan bila batas bisnis, data, dan operasi selaras. Ukuran kode yang kecil sendiri belum membuat layanan mandiri.

## Topology

**Isi buku (hlm. 330).** Topologi umumnya terdiri atas layanan yang di-deploy sendiri, dengan konteks domain dan data yang dimiliki masing-masing. Komunikasi jarak jauh membawa biaya waktu dan kegagalan parsial.

**Ilustrasi tambahan.** Orders tetap menerima permintaan baru saat Analytics berhenti, asalkan jalur transaksi tidak menunggu Analytics atau databasenya.

## Style Specifics

**Isi buku (hlm. 331).** Keputusan tentang batas domain, ukuran layanan, data, frontend dan komunikasi saling memengaruhi. Satu jaminan bisnis bisa melintasi beberapa transaksi lokal.

**Ilustrasi tambahan.** Gambar siapa memiliki Order dan siapa berwenang mencadangkan Stock sebelum menentukan jumlah container.

### Bounded Context

**Isi buku (hlm. 331).** Bounded context menentukan wilayah tempat istilah serta aturan bisnis memiliki makna konsisten. Implementasi dalam satu konteks sebaiknya tidak bocor ke konteks lain.

**Ilustrasi tambahan.** Customer bagi Billing berarti pihak tertagih. Bagi Shipping, prioritasnya alamat penerima. Kedua model bisa berkembang melalui kontrak yang jelas.

### Granularity

**Isi buku (hlm. 332).** Tujuan layanan, batas transaksi dan kebutuhan koordinasi membantu memilih granularity. Layanan terlalu kecil menambah perjalanan jaringan dan coupling alur.

**Ilustrasi tambahan.** Jika tiga layanan selalu dirilis serta dibatalkan bersama untuk satu aturan harga, evaluasi menggabungkannya agar transaksi kembali lokal.

### Data Isolation

**Isi buku (hlm. 333).** Kepemilikan data melindungi detail penyimpanan dari pemakai layanan lain. Konsumen meminta data melalui kontrak atau menerima perubahan yang dipublikasikan.

**Ilustrasi tambahan.** Billing mengubah skema tagihan tanpa mengubah proses pengiriman. Query lintas tabel yang dilakukan Shipping akan membatalkan manfaat ini.

### API Layer

**Isi buku (hlm. 334).** API layer memberi titik akses bersama dan routing ke layanan. Tetapkan batas tugasnya agar logika domain tidak menumpuk di gateway.

**Ilustrasi tambahan.** Gateway menyalurkan permintaan retur. Keputusan apakah retur sah tetap dibuat oleh pemilik aturan Retur.

### Operational Reuse

**Isi buku (hlm. 334–337).** Reuse operasional dapat disediakan oleh sidecar dan service mesh untuk fungsi seperti telemetry dan komunikasi. Ini menjaga konsistensi operasi tanpa menyatukan logika bisnis semua layanan.

**Ilustrasi tambahan.** Tambahkan tracing melalui sidecar. Ukur overhead per hop dan pastikan tim dapat mengaitkan trace dengan pesanan yang bermasalah.

### Frontends

**Isi buku (hlm. 338).** Frontend dapat berupa satu UI atau micro-frontends yang mengikuti domain. UI bersama bisa tetap mengikat jadwal rilis, sedangkan pemisahan menambah pekerjaan integrasi pengalaman pengguna.

**Ilustrasi tambahan.** Tim Billing merilis fitur refund. Periksa apakah pelanggan baru bisa mengaksesnya setelah satu UI besar ikut dirilis.

### Communication

**Isi buku (hlm. 339–340).** Protokol dan kontrak memungkinkan implementasi heterogen. Sinkron atau asinkron memengaruhi coupling runtime, penanganan kegagalan, dan apa yang bisa langsung dijawab.

**Ilustrasi tambahan.** Pilih komunikasi sinkron untuk hasil yang harus diketahui saat itu dan tetapkan timeout. Untuk analitik, event memungkinkan pembaca mengejar kemudian.

### Choreography and Orchestration

**Isi buku (hlm. 341–344).** Choreography membagi keputusan langkah berikutnya pada peserta, orchestration menempatkannya pada koordinator. Alur pendek mudah dikoreografikan, alur dengan banyak percabangan dan pemulihan sering lebih mudah ditelusuri lewat orkestrator.

**Ilustrasi tambahan.** Pesanan selesai jika stok dan bayar berhasil. Tanyakan siapa mengetahui bahwa satu langkah sudah berhasil ketika langkah lain gagal.

### Transactions and Sagas

**Isi buku (hlm. 345–347).** Saga memecah transaksi lintas layanan menjadi transaksi lokal. Ketika langkah kemudian gagal, tindakan kompensasi menangani efek yang sudah committed. Selama proses, pihak lain mungkin melihat keadaan antara.

**Ilustrasi tambahan.** Stok telah dicadangkan saat pembayaran ditolak. Buat transaksi pelepasan stok dan rekam statusnya. Jika pelepasan gagal, retry terukur atau rekonsiliasi manusia masih diperlukan.

![Reserve stock → Payment declined → Release reservation](visual/18-flow.svg)

*Ilustrasi tambahan, terkait Figures 18-11–18-12, hlm. 345–347.* Paksa pembayaran gagal setelah stok dicadangkan dan periksa bahwa kompensasi selesai atau tercatat untuk pemulihan.

**Ilustrasi tambahan — baca status saga dari sudut pelanggan.**

| Saat | Status di pemilik data | Apa yang dapat dijanjikan aplikasi |
|---|---|---|
| Order diterima | Orders memiliki ID, Inventory belum merespons. | Pesanan diterima untuk diproses. |
| Stok dicadangkan | Inventory sudah commit, Payment masih pending. | Stok ditahan sementara. Pembelian belum selesai. |
| Tagihan ditolak | Payment memiliki hasil final, kompensasi Inventory belum selesai. | Pembayaran ditolak dan reservasi sedang dilepas. |
| Pelepasan terkonfirmasi | Inventory mencatat reservasi berakhir. | Stok tersedia lagi dalam sumber resmi Inventory. |

Simpan ID saga dalam setiap langkah. Jika pelepasan berjalan dua kali, operasi yang idempoten harus menghasilkan satu pelepasan. Bila ada efek yang tak dapat dibalik, tentukan tindakan bisnis pengganti sebelum memulai alur.

## Data Topologies

**Isi buku (hlm. 348–350).** Database per service memberi isolasi tertinggi. Database tunggal mengikat perubahan banyak layanan. Varian per domain atau kelompok layanan adalah kompromi dengan lingkup coupling yang lebih kecil.

**Ilustrasi tambahan.** Sebelum memisah database, cari transaksi lintas tabel dan laporan yang bergantung pada join. Tentukan alur pengganti beserta batas keterlambatannya.

## Cloud Considerations

**Isi buku (hlm. 351).** Cloud mendukung provisioning serta deployment independen, namun service mesh, jaringan dan storage ikut menambah biaya operasi.

**Ilustrasi tambahan.** Bandingkan biaya satu transaksi lengkap, termasuk log dan permintaan antarlayanan, pada beban normal dan puncak.

## Common Risks

**Isi buku (hlm. 351).** Risiko termasuk batas terlalu kecil, sinkronisasi yang berlebihan, data tak konsisten dan kompleksitas operasi. Independensi rilis perlu dibuktikan melalui perilaku sistem.

**Ilustrasi tambahan.** Lepaskan versi baru Orders ketika Billing masih versi lama. Uji perubahan kontrak sebelum menyebut rilisnya independen.

## Governance

**Isi buku (hlm. 352).** Governance memeriksa isolasi data, dependensi dan batas layanan, serta pola komunikasi yang mengikis otonomi.

**Ilustrasi tambahan.** Pindai akses langsung ke database tetangga dan pantau rantai sinkron panjang yang muncul meski diagram menunjukkan layanan terpisah.

## Team Topology Considerations

**Isi buku (hlm. 353).** Stream-aligned team dapat memiliki kemampuan bisnis sampai produksi. Platform menyediakan fasilitas self-service agar tiap tim tidak mengulang seluruh pekerjaan operasional.

**Ilustrasi tambahan.** Tim stok bertanggung jawab atas kontrak, kapasitas dan pemulihan stok. Sediakan tracing bersama agar insiden lintas tim tetap dapat ditelusuri.

## Style Characteristics

**Isi buku (hlm. 354–355).** Agility, deployability dan scaling independen kuat bila bounded context baik. Responsiveness lintas layanan, konsistensi data dan biaya koordinasi menjadi trade-off.

**Ilustrasi tambahan.** Bandingkan waktu merilis perubahan lokal dengan waktu menyelesaikan workflow pelanggan secara lengkap.

## Examples and Use Cases

**Isi buku (hlm. 356–357).** Contoh pemantauan pasien memisahkan pengumpulan dan analisis indikator, lalu memakai layanan bersama untuk alert serta tampilan. Independensi berkurang bila satu analisis memerlukan data indikator lain.

**Ilustrasi tambahan.** Dalam analogi lelang, Bid Tracker memiliki status tawaran dan menerbitkan perubahan ke layar. Layar boleh tertinggal dalam batas yang disepakati, sedangkan pemenang harus ditetapkan dari catatan resmi.

**Kasus buku, diadaptasi (hlm. 356–357).** Pada sistem monitor, layanan masing-masing indikator menyimpan histori sendiri. Layanan dapat mengirim pembaruan asinkron ke tampilan bersama atau meminta layanan alert memberi tahu petugas. Bila analisis satu indikator membutuhkan histori indikator lain secara langsung, ketersediaan keduanya mulai saling mengikat. Gambar ulang jalur runtime itu sebelum menyimpulkan semua layanan dapat beroperasi independen.

## Rangkuman belajar

- Pilih batas layanan menggunakan perubahan, transaksi dan pemilik data.
- Paksa pembayaran gagal setelah stok dicadangkan dan periksa bahwa kompensasi selesai atau tercatat untuk pemulihan.
- Sediakan status antara yang dapat dimengerti pelanggan serta operator.

## Pertanyaan active recall

1. Jika pembayaran ditolak setelah reservasi stok sudah committed, siapa memulihkan stok?
2. Jika pesan kompensasi sudah dikirim tetapi hasilnya belum diketahui, status apa yang layak ditampilkan?

## Jawaban singkat

1. Rollback lokal Payment tidak dapat membatalkan commit milik Inventory. Inventory memproses pelepasan reservasi. Simpan status saga sampai hasil kompensasi diketahui.
2. Tampilkan pembatalan sedang diproses atau menunggu rekonsiliasi. Nyatakan stok tersedia kembali setelah Inventory mengonfirmasi pelepasan.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 18, hlm. 329–357. [Indeks materi](index.md).
