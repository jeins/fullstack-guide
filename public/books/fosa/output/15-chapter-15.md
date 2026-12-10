---
title: "Chapter 15 — Event-Driven Architecture Style"
---

# Chapter 15 — Event-Driven Architecture Style

Sumber: `15Fundamentals of Software Architecture.pdf`, hlm. cetak 227–281.

Sesudah pelanggan menekan Pesan, menerima event, menyimpan pesanan, dan menyelesaikan pembayaran adalah tiga kejadian berbeda. EDA membuat perbedaan waktu itu menjadi bagian eksplisit dari desain.

## Topology

**Isi buku (hlm. 228–231).** Dalam topologi koreografi, initiating event masuk melalui channel, processor menanggapinya, dan hasil kerja dapat memicu event lanjutan. Tidak ada satu komponen yang harus mengetahui semua langkah.

**Ilustrasi tambahan.** OrderCreated diterima Inventory dan Notification lewat subscription masing-masing. Inventory dapat tertunda tanpa memblokir pengiriman pemberitahuan bahwa pesanan diterima.

## Style Specifics

**Isi buku (hlm. 232).** Rancangan event menyangkut makna pesan, siapa yang bertindak, apakah perlu jawaban, dan siapa yang mengetahui penyelesaian. Kesepakatan ini lebih penting daripada pilihan broker semata.

**Ilustrasi tambahan.** Untuk satu klik checkout, beri nama fakta yang sudah benar dan tindakan yang masih harus dikerjakan. Pisahkan tanda terima dari status akhir.

### Events Versus Messages

**Isi buku (hlm. 232).** Event memberitakan fakta yang sudah terjadi, biasanya ke pihak yang berminat. Command atau message yang diarahkan meminta satu pemilik melakukan pekerjaan tertentu.

**Ilustrasi tambahan.** OrderAccepted dapat dipakai beberapa subscriber. ApplyPayment meminta Payment melakukan satu tindakan. Jika pelanggan belum membayar, hindari mengumumkan PaymentApplied.

### Derived Events

**Isi buku (hlm. 233–234).** Derived event mencatat hasil tindakan processor setelah menerima pemicu awal. Rangkaian ini memberi komponen lain kesempatan bereaksi pada fakta yang lebih spesifik.

**Ilustrasi tambahan.** Setelah Inventory benar-benar mencadangkan barang, terbitkan StockReserved. Pengiriman yang membutuhkan kepastian stok berlangganan fakta kedua.

### Triggering Extensible Events

**Isi buku (hlm. 235).** Mengumumkan fakta yang bermakna dapat membuka perluasan walau belum ada subscriber. Pengirim tak perlu mengetahui rencana setiap konsumen.

**Ilustrasi tambahan.** Terbitkan ShipmentDispatched dengan kontrak stabil. Kelak layanan pelacakan dapat berlangganan tanpa menambah panggilan di layanan pengirim.

### Asynchronous Capabilities

**Isi buku (hlm. 235–238).** Komunikasi asinkron membebaskan pengirim setelah penyerahan yang disepakati. Pelanggan dapat mendapat respons awal lebih cepat, tetapi penyelesaian serta penanganan kegagalan bergeser ke kemudian.

**Ilustrasi tambahan.** Worker Payment berhenti. Pesanan yang pesannya tersimpan masih terlihat pending. Ukur umur pekerjaan tertua agar keterlambatan tidak tersembunyi.

### Broadcast Capabilities

**Isi buku (hlm. 239).** Broadcast menyampaikan satu fakta kepada banyak peminat. Setiap subscription logis harus memperoleh kesempatan memproses salinannya.

**Ilustrasi tambahan.** Analytics dan History membutuhkan tawaran yang sama. Uji perubahan dengan menambah History, lalu periksa bahwa Analytics tetap menerima tawaran.

### Event Payload

**Isi buku (hlm. 240–245).** Data-based payload membawa konteks agar penerima dapat bekerja sendiri, dengan biaya bandwidth serta evolusi kontrak. Key-based payload lebih kecil tetapi penerima perlu mengambil detail. Anemic event kekurangan konteks yang dibutuhkan untuk memahami perubahan.

**Ilustrasi tambahan.** Alamat pesanan dapat berubah setelah event. Jika ongkir harus dihitung dari alamat saat checkout, kirim snapshot atau referensi berversi. Membaca alamat terbaru dapat menghasilkan tarif lain.

**Perbandingan payload (adaptasi Table 15-1, hlm. 244–245).** Anggap harga berubah dari 100 menjadi 110 sesudah pelanggan memesan.

| Isi event | Yang dilihat consumer ketika terlambat | Keputusan kontrak |
|---|---|---|
| ID pesanan serta harga 100 pada saat diterima | Dapat menghitung dari snapshot meski layanan asal sedang mati. | Tambahan field menambah payload dan pemakai yang terdampak perubahan format. |
| Hanya ID, lookup mengembalikan data terkini | Mungkin memperoleh 110 atau gagal sementara bila sumber tidak tersedia. | Tentukan apakah harus mengambil versi saat pemesanan atau versi terbaru. |
| ID dan nomor versi yang dapat diambil kembali | Bisa meminta snapshot yang tepat bila sumber menyimpan versi tersebut. | Tetapkan masa retensi dan perilaku ketika versi telah kedaluwarsa. |

Opsi ketiga adalah ilustrasi tambahan. Kasus ini memperlihatkan mengapa ukuran pesan saja tidak cukup untuk memilih kontrak.

### The Swarm of Gnats Antipattern

**Isi buku (hlm. 246–248).** Swarm of Gnats muncul ketika satu perubahan bermakna dipecah menjadi terlalu banyak event kecil. Event terlalu kasar juga memaksa semua penerima membedah payload yang sama.

**Ilustrasi tambahan.** Jika jalan, kota dan kode pos berubah sebagai satu alamat, kirim perubahan alamat yang koheren. Tiga event field dapat tiba pada waktu berbeda dan menciptakan alamat sementara yang tidak sah.

### Error Handling

**Isi buku (hlm. 249–252).** Error asinkron perlu pemilik dan jalur pemulihan karena pengirim mungkin sudah selesai. Workflow Event pattern memindahkan input bermasalah ke alur koreksi lalu memprosesnya kembali.

**Ilustrasi tambahan.** Satu jumlah pesanan salah format. Pisahkan rekaman itu agar antrean lain bergerak, koreksi dengan jejak audit, lalu kirim ulang menggunakan identitas yang sama.

### Preventing Data Loss

**Isi buku (hlm. 253–255).** Kehilangan dapat terjadi sebelum broker menyimpan pesan, sesudah consumer menerima tetapi sebelum menyelesaikan, atau saat persistence gagal. Buku membahas penyimpanan durable, konfirmasi dari broker dan acknowledgment setelah titik aman.

**Ilustrasi tambahan.** Jika worker mati sebelum commit, pesan tanpa ack bisa dikirim lagi. Jika mati sesudah commit tetapi sebelum ack, redelivery dapat menggandakan efek. Simpan identitas pemrosesan bersama perubahan bisnis.

![Order accepted → Durable channel → Payment handler](visual/15-flow.svg)

*Ilustrasi tambahan, terkait Figures 15-20–15-21, hlm. 254–255.* Matikan handler sesudah commit dan sebelum ack, lalu periksa bahwa redelivery tidak menagih dua kali.

**Percobaan Java — commit berhasil, ack hilang.** [EventRedelivery.java](java/EventRedelivery.java) memulai dengan tagihan kosong. Pengiriman pertama untuk order-42 berhasil, lalu broker mengirim pesan yang sama untuk kedua kalinya. Perbandingan kuncinya ada pada pemeriksaan ID:

```java
if (deduplicate && committedIds.contains(eventId)) {
    return charges;
}
```

Jalankan dari folder `output` dengan JDK 11+:

```sh
java java/EventRedelivery.java
```

```text
deduplicate=false deliveries=2 charges=2
deduplicate=true deliveries=2 charges=1
```

Kedua percobaan menerima dua pesan. Yang berubah adalah jumlah efek bisnis. Simulasi memakai memori dan berjalan berurutan. Dalam implementasi nyata, simpan identitas dan perubahan lokal secara atomik serta atur idempotensi pada penyedia tagihan jika efeknya terjadi di luar transaksi database.


### Request-Reply Processing

**Isi buku (hlm. 256–257).** Request-reply membawa jawaban melalui channel balasan. Correlation ID memasangkan respons dengan permintaan yang benar, sedangkan temporary queue memberi tujuan balasan khusus dengan biaya pengelolaan tambahan.

**Ilustrasi tambahan.** Dua permintaan tiba berdekatan dan respons kedua datang dulu. Cocokkan ID alih-alih mengasumsikan urutan kedatangan.

### Mediated Event-Driven Architecture

**Isi buku (hlm. 258–267).** Mediator memegang urutan dan status alur, mengirim command ke processor dan menunggu hasil yang relevan. Mediasi membantu kondisi bercabang, error, serta pekerjaan panjang dengan persetujuan manusia. Penulis membedakan mediator sederhana, alur rumit, dan workflow berjangka panjang.

**Ilustrasi tambahan.** Order mediator menunggu stok dan pembayaran sebelum mengirim instruksi pengiriman. Bila konfirmasi pembayaran belum datang, periksa state yang tersimpan dan aturan timeout sebelum menjalankan ulang langkah.

**Alur mediator dari buku, diadaptasi (hlm. 261–267).** Setelah Order Placement mengembalikan ID pesanan, mediator dapat meminta tiga pekerjaan paralel: pemberitahuan, pembayaran dan penyesuaian stok. Mediator menunggu hasil yang diwajibkan sebelum menyuruh fulfillment melanjutkan. Bila pembayaran tertunda, stok yang sudah disesuaikan belum cukup untuk menandai pesanan siap kirim. Pada alur panjang yang menunggu manusia, simpan state serta ID pekerjaan sehingga persetujuan yang terlambat bisa melanjutkan instance yang tepat. Biaya mediasi mencakup state tambahan dan ketergantungan pada ketersediaan koordinator.


## Data Topologies

**Isi buku (hlm. 268).** Pilihan data menentukan seberapa mandiri processor, berapa jauh transaksi dapat dijamin secara lokal, serta berapa mahal memperoleh konteks event.

**Ilustrasi tambahan.** Petakan siapa berwenang memperbarui stok. Bila beberapa processor menulis data yang sama tanpa kontrak, messaging saja belum memisahkannya.

### Monolithic Database Topology

**Isi buku (hlm. 269–270).** Satu database memberi akses langsung dan transaksi lokal lintas tabel, dengan biaya coupling skema serta kapasitas bersama.

**Ilustrasi tambahan.** Perubahan kolom pembayaran dapat merusak consumer laporan meski keduanya tidak bertukar pesan langsung.

### Domain Database Topology

**Isi buku (hlm. 271–272).** Database per domain menyatukan data kohesif dan membatasi dampak perubahan antarwilayah bisnis. Di dalam domain koordinasi masih diperlukan.

**Ilustrasi tambahan.** Billing mengelola transaksi keuangan, Fulfillment mengelola pengiriman. Tentukan kontrak untuk fakta yang perlu diteruskan ke Billing.

### Dedicated Data Topology

**Isi buku (hlm. 273–274).** Penyimpanan khusus per processor memberi isolasi lebih sempit, tetapi memerlukan pertukaran data dan penyelarasan ketika beberapa processor membutuhkan fakta yang sama.

**Ilustrasi tambahan.** History menyimpan proyeksi sendiri. Tampilkan waktu pembaruan jika tampilan riwayat dapat tertinggal dari status transaksi utama.

## Cloud Considerations

**Isi buku (hlm. 275).** Broker dan fungsi terkelola dapat menyerap variasi beban. Kuota, kapasitas consumer, kontrak delivery dan biaya per pesan tetap membatasi hasil ujung ke ujung.

**Ilustrasi tambahan.** Naikkan laju publikasi dan ukur waktu sampai tagihan selesai, termasuk saat subscriber baru mengejar backlog.

## Common Risks

**Isi buku (hlm. 275).** Alur yang berkembang organik dapat sulit ditelusuri dan menghasilkan urutan serta konsistensi yang tak terduga. Pantau dependensi sinkron yang menyusup ke jalur asinkron.

**Ilustrasi tambahan.** Jika setiap subscriber menanyakan profil yang sama secara sinkron, gangguan profil bisa menghentikan semua handler.

## Governance

**Isi buku (hlm. 276).** Governance dapat mengamati field payload yang tidak dipakai dan panggilan sinkron antarpemroses. Keduanya menandai bentuk coupling yang perlu dibahas.

**Ilustrasi tambahan.** Bandingkan field yang diterbitkan dengan yang dibutuhkan subscriber. Hilangkan field hanya sesudah memeriksa pemakai serta kompatibilitas versinya.

## Team Topology Considerations

**Isi buku (hlm. 276).** Domain melintasi processor, channel dan data. Tim lintas fungsi perlu memiliki alur nyata, sedangkan platform dapat menyediakan broker dan observability.

**Ilustrasi tambahan.** Tentukan pihak yang bertindak bila pembayaran tertunda antara dua tim. Mengetahui pemilik tiap proses saja belum menjawab siapa yang memulihkan pesanan.

## Style Characteristics

**Isi buku (hlm. 277–279).** EDA mendukung extensibility, responsiveness dan scaling independen. Pengujian end-to-end, penelusuran alur serta kepastian waktu selesai membutuhkan usaha tambahan.

**Ilustrasi tambahan.** Uji subscriber berhenti, pesan ganda dan event terlambat. Pastikan hasil pengguna dapat direkonsiliasi setelah pemulihan.

### Choosing Between Request-Based and Event-Based Models

**Isi buku (hlm. 280).** Model request-based cocok bila pemanggil memerlukan jawaban langsung dari pemilik tindakan. Event-based cocok untuk reaksi independen dan alur yang berkembang.

**Ilustrasi tambahan.** Membaca saldo terkonfirmasi membutuhkan sumber yang tepat. Mengabarkan perubahan saldo kepada analitik bisa berlangsung setelah transaksi selesai.

## Examples and Use Cases

**Isi buku (hlm. 280–281).** Lelang online membutuhkan penerimaan tawaran cepat dan distribusi ke peserta serta pencatatan. Pilihan channel memengaruhi keterlambatan yang dilihat tiap pemakai.

**Ilustrasi tambahan.** Tampilkan tanda terima saat tawaran disimpan, lalu ukur waktu sampai papan lelang menampilkan urutan resmi. Dua indikator itu menjawab janji yang berbeda.

## Rangkuman belajar

- Nyatakan fakta, pemilik, dan titik saat sebuah pesan dianggap aman.
- Matikan handler sesudah commit dan sebelum ack, lalu periksa bahwa redelivery tidak menagih dua kali.
- Hubungkan visibilitas backlog dengan status pending yang dilihat pelanggan.

## Pertanyaan active recall

1. Apa yang terjadi bila handler mati sesudah commit tetapi sebelum ack?
2. Apa yang terjadi jika handler mengakui pesan sebelum menyimpan hasil dan kemudian berhenti?

## Jawaban singkat

1. Broker dapat mengirim ulang karena belum menerima ack. Efek bisnis bisa terulang. Pencatatan ID secara atomik bersama perubahan bisnis memungkinkan worker mengenali hasil lama.
2. Broker dapat menganggap pekerjaan selesai sedangkan perubahan bisnis belum committed. Atur titik ack setelah tahap aman dan tangani kemungkinan pengiriman ulang.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 15, hlm. 227–281. [Indeks materi](index.md).
