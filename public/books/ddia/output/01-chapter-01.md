---
title: "1. Trade-Offs in Data Systems Architecture"
---

# 1. Trade-Offs in Data Systems Architecture

**Sumber:** 1.pdf, halaman cetak 1–31 (materi utama 1–26; references 26–31).

## Overview

**Isi buku:** Data-intensive application menjadikan pengelolaan data sebagai tantangan utama: volume, perubahan, concurrency, consistency, dan availability. Berbeda dari compute-intensive application yang terutama mengejar kemampuan komputasi, data-intensive system perlu memilih dan menggabungkan database, cache, search index, batch processing, dan stream processing sesuai karakter beban.

Tidak ada arsitektur universal. Empat sumbu keputusan chapter ini adalah jenis workload, kepemilikan operasi, distribusi antar-node, serta dampak terhadap manusia.

**Terminology: Frontends and Backends** (hlm. 3): frontend menangani interaksi pengguna, sedangkan backend melayani request dan mengelola data lintas pengguna. Backend yang stateless tidak menyimpan state request sebagai memori permanen; data yang diperlukan kembali harus berada di client atau data infrastructure.

**Ilustrasi tambahan.** Dua layar toko memakai data pesanan yang sama. Kasir perlu tahu apakah pesanan baru saja diterima. Manajer ingin tahu apakah penjualan bulan ini membaik. Satu kata, “pesanan”, menyembunyikan dua kebutuhan berbeda akan kecepatan, riwayat, dan ketepatan waktu.

## Operational Versus Analytical Systems

**Isi buku (hlm. 3–4):** Operational systems menciptakan serta memperbarui data sebagai bagian dari aktivitas aplikasi. Analytical systems membaca salinan data untuk memahami aktivitas tersebut dan memperoleh insight. Backend engineer, data engineer, analytics engineer, business analyst dan data scientist memiliki tanggung jawab berbeda; data engineer menghubungkan infrastruktur, sementara analytics engineer membentuk data agar mudah dianalisis.

**Contoh dari buku, diceritakan kembali.** Tabel 1-1 membandingkan pemeriksaan izin saat seseorang bertindak dengan pencarian pola penyalahgunaan pada riwayat tindakan. Yang pertama membutuhkan keputusan untuk satu tindakan sekarang, sedangkan yang kedua membutuhkan banyak peristiwa untuk menemukan pola.

**Ilustrasi tambahan.** Saat pembeli membayar, aplikasi mengubah status satu pesanan. Pada malam hari, analis mengelompokkan semua pembayaran menurut kota. Jika laporan gagal, pembayaran tetap sah. Jika pembayaran gagal, laporan yang akurat sekalipun tidak bisa menyelesaikan pesanan itu.

### Characterizing Transaction Processing and Analytics

**Isi buku (hlm. 5–6):** OLTP (online transaction processing) mengutamakan operasi interaktif terhadap sejumlah kecil record. OLAP (online analytical processing) mengutamakan scan dan agregasi dataset besar. Transaction di sini masih dipakai dalam pengertian longgar; jaminan transaksi dibahas pada Chapter 8.

| Dimensi | OLTP | OLAP |
|---|---|---|
| Fokus | Menjalankan aktivitas | Memahami aktivitas |
| Query | Lookup, perubahan record | Agregasi, analisis pola |
| Beban | Banyak operasi kecil | Relatif sedikit operasi berat |
| Pengguna | Aplikasi, end user | Analyst dan data scientist |
| Data | State mutakhir | Riwayat dan salinan lintas sistem |

Real-time/product analytics menggabungkan agregasi analitis dengan kebutuhan respons cepat untuk pengguna aplikasi; berbeda dari warehouse tradisional yang lebih mengutamakan throughput analisis.

**Ilustrasi tambahan.** Bayangkan tersedia indeks pada nomor pesanan. Menemukan pesanan 42 cukup dengan menelusuri satu kunci. Menghitung persentase retur semua pesanan tetap membutuhkan banyak nilai atau agregat yang sudah disiapkan. Menambah indeks nomor pesanan kedua tidak menyelesaikan masalah laporan.

**Perspektif praktis:** Pada e-commerce, pembuatan order merupakan OLTP, sedangkan analisis total penjualan per kategori merupakan OLAP. Menjalankan laporan berat pada database transaksi yang sama dapat membuat checkout lambat. Pemisahan workload layak dipertimbangkan ketika contention benar-benar terukur.

### Data Warehousing

**Isi buku (hlm. 7–9):** Warehouse mengintegrasikan salinan dari berbagai operational databases sehingga analyst dapat melakukan query lintas sumber tanpa membebani jalur transaksi. Ia juga memungkinkan schema analitis dan pemisahan akses. ETL mengubah data sebelum loading; ELT melakukan transformasi setelah loading. Sumber eksternal SaaS dapat diambil melalui API.

Ilustrasi konseptual orisinal berdasarkan Figure 1-1 (hlm. 8):

```mermaid
flowchart TD
 O[Pesanan] --> P[Pipeline]
 I[Stok] --> P
 C[CRM] --> P
 P --> W[Warehouse]
 W --> R[Laporan]
```

HTAP (hybrid transactional/analytical processing) melayani kedua pola dalam satu sistem atau interface, tetapi tidak serta-merta menggantikan warehouse lintas organisasi. Spesialisasi muncul karena kebutuhan optimasi berbeda ketika skala meningkat.

**Ilustrasi tambahan.** Tim ingin menghitung pendapatan per pelanggan. Tabel pembayaran memakai ID akun, sedangkan CRM memakai ID pelanggan. Pipeline harus mencocokkan kedua identitas dan menyepakati arti “pendapatan”. Menyalin tabel ke satu tempat baru menyelesaikan persoalan lokasi.

#### From data warehouse to data lake

**Isi buku (hlm. 9–10):** Data lake menyimpan file dalam beragam format tanpa memaksakan satu schema relasional. Hal ini berguna untuk data mentah, gambar, teks, feature vectors dan kebutuhan ML yang membutuhkan transformasi khusus. Raw data bisa diproses kembali untuk beragam consumer; warehouse dapat menerima hasil transformasi dari lake. Feature engineering membentuk input yang efektif bagi model.

**Ilustrasi tambahan.** Simpan struk mentah sebelum mengekstrak harga dan mata uang. Saat ditemukan bug pada pembacaan tanda desimal, tim bisa menjalankan transformasi yang benar pada struk lama. Kemampuan itu hilang jika yang tersisa hanya total yang telanjur salah.

#### Beyond the data lake

**Isi buku (hlm. 10):** DataOps berfokus pada pengelolaan pipeline dan governance. Stream processing mengurangi jeda antara event dan hasil analisis dibanding job periodik. Reverse ETL mengirim hasil analitik kembali ke operational systems, misalnya rekomendasi dari model ML.

**Ilustrasi tambahan.** Skor rekomendasi baru tersedia pukul 09.00 di warehouse. Produk baru menggunakannya setelah pipeline mengirim skor ke layanan katalog. Ukur selisih waktu dari perilaku pengguna sampai rekomendasi berubah di layar, termasuk antrean pengiriman terakhir.

**Perspektif praktis:** Pilih batch jika laporan harian sudah memadai; pilih stream jika keterlambatan hasil menyebabkan kerugian nyata. Lake tanpa katalog, ownership dan aturan retensi dapat menjadi koleksi file yang sulit dipercaya.

### Systems of Record and Derived Data

**Isi buku (hlm. 10–12):** System of record menentukan data yang dianggap benar ketika salinan berbeda. Derived data berasal dari transformasi sumber tersebut, misalnya cache, index, materialized view atau model ML. Database tertentu tidak otomatis menjadi source of truth; perannya ditentukan oleh aliran data dalam arsitektur.

**Ilustrasi tambahan.** Harga pada halaman pencarian masih Rp90.000 saat katalog sudah mencatat Rp100.000. Tentukan komponen yang berwenang menetapkan harga checkout, lalu perbarui indeks dari sumber itu. Menyalin balik harga dari indeks justru dapat menghidupkan kembali nilai lama.

**Perspektif praktis:** Order DB menjadi otoritas status order; search index menjadi proyeksi untuk pencarian. Jika index tertinggal, jangan menganggap hasil pencarian sebagai kebenaran untuk validasi pembayaran. Tentukan freshness target, mekanisme replay/rebuild dan cara mendeteksi kegagalan sinkronisasi. Derived data hanya dapat direkonstruksi apabila input dan logika transformasinya tersedia.

**Ilustrasi tambahan · Harga katalog dan dua salinan**

![Harga katalog dan dua salinan](visual/ch01-1.svg)

Saat pelanggan membuka pencarian, indeks masih menampilkan harga lama. Checkout membaca sumber resmi. Setelah consumer menerapkan commit yang sama, kedua layar kembali sepakat.

**Contoh Java · [CatalogView.java](java/CatalogView.java)**

Dua map mewakili katalog dan indeks yang dipelihara terpisah. Setelah harga berubah, cek kedua jalur baca sebelum dan sesudah sinkronisasi. Pada sistem nyata, pengiriman perubahan perlu menangani kegagalan dan urutan versi.

```java
import java.util.*;

class CatalogView {
    public static void main(String[] args) {
        var catalog = new HashMap<>(Map.of("buku", 90_000));
        var search = new HashMap<>(catalog);
        catalog.put("buku", 100_000);
        System.out.println("Pencarian: " + search.get("buku"));
        System.out.println("Checkout: " + catalog.get("buku"));
        search.put("buku", catalog.get("buku"));
        System.out.println("Sesudah sinkronisasi: " + search.get("buku"));
    }
}
```

Dari folder `java/`, jalankan `java CatalogView.java` dengan JDK 17 atau lebih baru. Hasilnya terlihat di bawah.

```text
Pencarian: 90000
Checkout: 100000
Sesudah sinkronisasi: 100000
```

## Cloud Versus Self-Hosting

**Isi buku (hlm. 12):** Keputusan build versus buy berkaitan dengan kompetensi inti dan prioritas bisnis. Ada dua dimensi yang berbeda: siapa membuat software dan siapa mengoperasikannya. Self-hosting software pihak ketiga di VM cloud tetap merupakan self-hosting, bukan outsourcing operasi.

Spektrum keputusan (interpretasi Figure 1-2, hlm. 12):

- Custom software + operasi internal: kontrol maksimum, investasi besar.
- Software siap pakai + operasi internal: tim bertanggung jawab atas deployment dan pemeliharaan.
- Managed service/SaaS: sebagian besar operasi infrastruktur ditangani vendor; kontrol internal berkurang.

**Contoh dari buku, diceritakan kembali.** Mengunduh MySQL lalu memasangnya sendiri pada mesin sewaan tetap membuat tim bertanggung jawab atas pengoperasian database. Lokasi mesin dan pihak yang mengoperasikan database adalah dua keputusan terpisah.

**Ilustrasi tambahan.** Dua tim menjalankan database yang sama. Tim pertama mengatur disk, patch, dan failover sendiri. Tim kedua meminta penyedia mengelolanya. Kedua tim tetap harus menentukan apakah aplikasi boleh mengulangi transaksi setelah koneksi terputus.

### Pros and Cons of Cloud Services

**Isi buku (hlm. 13–14):** Managed service dapat mempercepat adopsi kemampuan baru, memanfaatkan keahlian vendor, dan menyesuaikan resource pada workload yang berfluktuasi. Self-hosting bisa lebih ekonomis apabila beban stabil dan tim sudah mampu mengoperasikannya. Cloud membatasi kustomisasi, akses debugging, kontrol terhadap perubahan produk, pemulihan outage vendor, dan pilihan migrasi. Vendor lock-in, risiko geopolitik, keamanan serta compliance juga perlu diperhitungkan.

**Ilustrasi tambahan.** Untuk laporan yang hanya sibuk saat tutup bulan, hitung biaya kapasitas puncak, waktu menganggur, transfer data, dan jam kerja operator. Bandingkan dengan beban stabil sepanjang tahun. Kesimpulan biaya dapat berbalik meski ukuran dataset sama.

**Perspektif praktis:** Bandingkan total cost of ownership, bukan sekadar tarif server: masukkan biaya tenaga ahli, on-call, migrasi, downtime dan transfer data. Untuk workload yang tidak dapat memenuhi batas latency dengan managed service, kontrol infrastruktur lebih besar mungkin diperlukan.

### Cloud Native System Architecture

**Isi buku (hlm. 14–17):** Cloud native bukan sekadar menjalankan database konvensional di VM; sistem memanfaatkan layanan infrastruktur cloud sebagai building block. Tabel 1-2 membandingkan contoh database tradisional seperti PostgreSQL dan ClickHouse dengan contoh arsitektur cloud native seperti Aurora dan Snowflake.

**Ilustrasi tambahan.** Sekumpulan worker analitik boleh dihentikan setelah laporan selesai jika semua input dan hasil yang harus bertahan sudah tersimpan secara independen. File sementara yang hanya ada pada worker akan hilang saat worker diganti. Periksa asumsi itu sebelum mengaktifkan penskalaan otomatis.

#### Layering of cloud services

Layanan tingkat tinggi dibangun di atas abstraksi tingkat rendah. Object storage mengelola distribusi dan durability file di balik API. Layanan analitis dapat memanfaatkan storage tersebut tanpa mengelola disk sendiri. Abstraksi tinggi mengurangi beban implementasi jika cocok dengan kebutuhan; abstraksi rendah memberikan keleluasaan lebih besar.

**Ilustrasi tambahan.** Layanan laporan memakai warehouse, dan warehouse membaca object storage. Saat object storage melambat, menambah worker mungkin hanya menambah permintaan ke komponen yang sudah penuh. Ikuti jalur satu query sampai ke layanan terbawah untuk menemukan batas kapasitas.

#### Separation of storage and compute

Disk lokal mengikat data pada mesin, sementara virtual block device memungkinkan storage dipasang pada instance berbeda, tetapi membawa overhead jaringan. Arsitektur disaggregated memisahkan compute dari storage durable sehingga resource dapat diskalakan secara lebih independen. Object storage efektif untuk objek besar; record kecil memerlukan pengelolaan atau penggabungan menjadi blok yang lebih besar. Disk lokal dapat berfungsi sebagai cache sementara. Pemisahan ini meningkatkan fleksibilitas, tetapi menambah ketergantungan terhadap network.

Multitenancy membantu utilisasi hardware dan elastisitas, dengan syarat isolasi performa dan keamanan antar-tenant terjaga.

**Penjelasan tambahan:** Compute yang mudah diganti tidak berarti sistem bebas state. State tetap ada pada storage atau layanan metadata yang harus dipulihkan secara konsisten.

**Ilustrasi tambahan.** Dua tim membaca snapshot yang sama dengan cluster komputasi terpisah. Tim A dapat menambah worker tanpa menyalin seluruh riwayat untuk tim B. Namun keduanya masih memakai jaringan dan layanan penyimpanan yang sama. Isolasi CPU tidak otomatis mengisolasi semua sumber daya.

**Ilustrasi tambahan · Dua cluster, satu snapshot**

![Dua cluster, satu snapshot](visual/ch01-2.svg)

Ikuti dua pembaca snapshot S7. Cluster eksplorasi bisa dihentikan setelah analisis selesai karena umur snapshot terpisah dari umur worker.

### Operations in the Cloud Era

**Isi buku (hlm. 17–18):** DevOps dan SRE menggeser fokus dari pemeliharaan mesin individual menuju delivery yang andal, automation, deployment berulang, pembelajaran insiden dan dokumentasi pengetahuan. Outsourcing operasi dasar tidak menghapus tanggung jawab customer atas integrasi, monitoring, keamanan aplikasi, penggunaan resource, quota, serta biaya.

**Ilustrasi tambahan.** Penyedia berhasil memulihkan instance database, tetapi aplikasi tetap gagal karena koneksi lama tidak diperbarui. Latihan pemulihan baru selesai saat pengguna kembali dapat menyimpan pesanan. Status instance saja belum membuktikannya.

**Perspektif praktis:** Tetapkan service owner, observability, budget alert, pengujian recovery dan quota review sebelum production. Managed database tidak otomatis menjamin availability dari keseluruhan aplikasi.

## Distributed Versus Single-Node Systems

**Isi buku (hlm. 19–20):** Distributed system terdiri dari node yang berkomunikasi melalui jaringan. Distribusi dapat menjadi kebutuhan bawaan (perangkat pengguna berbeda), konsekuensi pemakaian beberapa cloud service, atau pilihan untuk availability, scalability, latency geografis, elasticity dan hardware specialization. Data residency dan penjadwalan komputasi berdasarkan ketersediaan energi juga dapat memengaruhi penempatan node.

**Ilustrasi tambahan.** Jika seluruh dataset muat di satu mesin dan target pemulihan terpenuhi, mulai dengan mengukur batas mesin itu. Alasan membagi data bisa muncul kemudian, misalnya ketika satu lokasi tak lagi dapat melayani pengguna jauh dalam waktu yang dijanjikan.

### Problems with Distributed Systems

**Isi buku (hlm. 20–21):** Network call dapat gagal tanpa memberi tahu apakah operasi sebelumnya telah dijalankan. Network latency jauh lebih tinggi daripada pemanggilan fungsi lokal. Transfer data besar bisa menghilangkan manfaat parallelism; memindahkan komputasi mendekati data kadang lebih efisien. Observability, termasuk distributed tracing, membantu menghubungkan gejala dan request lintas service. Consistency antar-database milik service berbeda tidak lagi otomatis dijamin oleh satu database. Single-node database dapat lebih sederhana dan murah pada banyak workload.

**Ilustrasi tambahan.** Layanan A meminta B menyimpan pesanan. B berhasil, tetapi balasan terputus. A hanya melihat timeout dan tidak tahu hasilnya. ID pesanan yang stabil memberi B cara mengenali pengulangan, sehingga penanganan kegagalan tidak bergantung pada tebakan A.

**Perspektif praktis — failure scenario:** Payment service melakukan debit tetapi koneksi terputus sebelum response diterima order service. Retry tanpa perlindungan berisiko mendebit dua kali. Idempotency key yang disimpan secara durable dan mekanisme rekonsiliasi dapat mengurangi risiko tersebut. Timeout adalah ketidakpastian hasil, bukan bukti bahwa operasi gagal.

### Microservices and Serverless

**Isi buku (hlm. 21–22):** Microservices mengemas fungsi dengan API dan ownership tim yang jelas. Independent deployment dan alokasi resource per service membantu tim bergerak tanpa banyak koordinasi. Database yang dibagi lintas service dapat membuat schema menjadi kontrak publik yang sulit diubah serta menyebabkan contention. Banyak service juga meningkatkan beban testing, deployment, monitoring, dan API evolution.

Serverless/FaaS menyerahkan alokasi resource eksekusi kepada penyedia layanan. Billing berbasis penggunaan dan scaling otomatis bermanfaat untuk workload tidak stabil, tetapi ada batas durasi eksekusi, runtime, dan kemungkinan cold start. Serverless tetap menggunakan server; lokasi instance dapat berubah antar-eksekusi.

**Ilustrasi tambahan.** Checkout memanggil stok dan pembayaran. Memisahkannya memberi tiap tim jadwal rilis sendiri, tetapi kegagalan pembayaran kini dapat terjadi setelah stok direservasi. Tentukan siapa yang melepaskan reservasi dan kapan, termasuk saat worker berhenti.

**Perspektif praktis:** Untuk tim kecil, modular monolith dengan batas domain yang jelas merupakan titik awal yang masuk akal. Pisahkan service ketika independent ownership, kebutuhan scaling, atau isolasi kegagalan membenarkan overhead jaringan dan consistency.

### Cloud Computing Versus Supercomputing

**Isi buku (hlm. 23):** HPC mengutamakan throughput komputasi ilmiah dan komunikasi berkecepatan tinggi pada node yang berdekatan. Job dapat dipulihkan dari checkpoint ketika cluster harus berhenti. Cloud online service lebih mengutamakan keberlangsungan layanan meskipun sebagian node gagal, isolasi tenant, keamanan jaringan dan kemungkinan distribusi geografis. HPC dapat memakai RDMA dan topologi jaringan khusus; cloud datacenter sering mengandalkan jaringan IP/Ethernet dengan topologi berbandwidth tinggi.

Perbedaan ini bukan aturan mutlak; sistem analitis skala besar dapat mengambil teknik dari kedua pendekatan.

**Ilustrasi tambahan.** Pada simulasi yang harus menunggu semua bagian di tiap iterasi, satu worker lambat menahan seluruh iterasi. Pada toko daring, banyak pembeli bisa berjalan independen. Ukuran sukses kedua sistem pun berbeda, yakni waktu selesai simulasi dan kualitas layanan per permintaan.

## Data Systems, Law, and Society

**Isi buku (hlm. 24–25):** Arsitektur data berdampak pada individu, tidak hanya perusahaan. Data dapat memengaruhi keputusan tentang pekerjaan, layanan keuangan, informasi publik dan keselamatan. Buku memperkenalkan konteks regulasi privasi dan AI serta kesulitan menghapus data dari immutable logs dan derived datasets. Data minimization mempertanyakan manfaat menyimpan data yang belum memiliki tujuan jelas; biaya penyimpanan juga mencakup potensi kebocoran, reputasi dan risiko hukum. Buku juga menyinggung audit PCI dan SOC Type 2.

**Ilustrasi tambahan.** Penghapusan profil di aplikasi masih menyisakan salinan di indeks pencarian dan ekspor analitik. Petakan jalur salinan, pemiliknya, serta apa yang terjadi saat backup lama dipulihkan. Ini mengubah pertanyaan abstrak tentang privasi menjadi perilaku sistem yang bisa diuji.

**Perspektif praktis:** Dokumentasikan tujuan pengumpulan data, pemilik, retensi, lokasi salinan, dan alur penghapusan termasuk derived data. Jangan berasumsi bahwa menghapus record pada primary database otomatis menghapus semua salinan. Untuk implementasi nyata, persyaratan hukum perlu dinilai oleh pihak berkompeten; catatan ini merangkum buku, bukan nasihat hukum atau penilaian compliance.

## Summary

**Isi buku (hlm. 25–26).** Keputusan arsitektur bergantung pada pekerjaan yang harus dilayani. Sistem operasional mencatat tindakan saat terjadi. Sistem analitis membantu orang mencari pola di banyak tindakan. Perbedaan pembaca, data, dan pola akses menjelaskan mengapa data dari beberapa sistem operasional disalurkan ke warehouse atau lake, serta mengapa penyimpanan fisiknya bisa berbeda.

Pilihan antara layanan cloud dan pengelolaan sendiri bergantung pada keadaan organisasi. Cloud juga mengubah rancangan internal, misalnya dengan memisahkan kapasitas komputasi dari penyimpanan. Distribusi diperlukan untuk sebagian kebutuhan, tetapi membawa jaringan dan kegagalan parsial ke dalam rancangan. Selama satu mesin masih memenuhi kebutuhan, ada alasan untuk mempertahankan kesederhanaannya.

Keputusan terakhir menyangkut orang yang datanya disimpan. Hak privasi memberi batas pada arsitektur, termasuk ketika menerjemahkan kebutuhan penghapusan atau pembatasan penggunaan menjadi perilaku teknis di banyak salinan.

### Ilustrasi tambahan — Mengapa omzet pukul 10.00 tampak kurang?

Pembayaran diterima pukul 09.59.58. Pipeline menyalin transaksi setiap lima menit, dan dashboard membaca hasil salinan terakhir. Pukul 10.00, kasir menemukan bukti pembayaran tetapi analis belum melihatnya. Kedua layar dapat bekerja sesuai rancangan.

| Pertanyaan | Bukti yang dicari | Keputusan |
|---|---|---|
| Apakah pembayaran diterima? | ID dan status di sistem pembayaran | Gunakan sumber transaksi untuk memberi jawaban kepada pembeli. |
| Sampai kapan laporan sudah lengkap? | Batas waktu data sumber yang selesai diproses | Tampilkan waktu cakupan pada dashboard. |
| Apa yang terjadi pukul 10.06? | ID pembayaran pada sumber dan hasil pipeline | Jika batas waktu sudah melewati transaksi dan ID masih hilang, selidiki pemrosesan data. |

Persyaratan desainnya bergantung pada keputusan pengguna. Selisih lima menit mungkin dapat diterima untuk analisis tren. Selisih yang sama menjadi persoalan berbeda jika petugas langsung mengirim ulang tagihan berdasarkan dashboard.

### Key takeaways

- Mulai dari workload dan kebutuhan pengguna, bukan merek database.
- Bedakan source of truth dari proyeksi yang dapat dibangun ulang.
- Perlakukan cloud sebagai keputusan arsitektur dan operasional, bukan sekadar lokasi deployment.
- Jangan menambah network boundary bila kebutuhan dapat dipenuhi dengan solusi lebih sederhana.
- Masukkan risiko data terhadap pengguna ke dalam keputusan penyimpanan dan integrasi.

### Active recall

1. Apa perbedaan utama pola akses OLTP dan OLAP?
2. Mengapa warehouse masih diperlukan jika ada HTAP?
3. Apa perbedaan ETL dan ELT?
4. Kapan cache dapat dianggap derived data?
5. Kapan self-hosting bisa lebih masuk akal daripada managed service?
6. Apa keuntungan dan biaya separation of storage and compute?
7. Mengapa timeout pada payment request tidak aman untuk langsung diulang?
8. Kapan microservices memberi nilai yang cukup untuk kompleksitasnya?
9. Mengapa data minimization perlu dipertimbangkan dalam desain pipeline?

### Jawaban singkat

1. OLTP menangani perubahan dan lookup kecil; OLAP memindai serta mengagregasi banyak record.
2. Warehouse mengintegrasikan data dari banyak sistem operasional yang independen.
3. ETL melakukan transformasi sebelum load; ELT sesudahnya.
4. Ketika isinya dapat direkonstruksi dari sumber otoritatif.
5. Jika workload stabil, keahlian internal tersedia, atau kontrol khusus dibutuhkan.
6. Scaling dan lifecycle resource lebih independen; biaya komunikasi serta ketergantungan jaringan meningkat.
7. Debit mungkin sudah terjadi meski response tidak diterima.
8. Ketika benefits independent ownership, deployment atau scaling melebihi overhead distribusi.
9. Salinan tambahan meningkatkan risiko paparan dan menyulitkan retensi serta penghapusan.

## References

Daftar pustaka asli berada pada hlm. 26–31. Tidak disalin lengkap karena berfungsi sebagai rujukan, bukan materi konseptual tambahan. Untuk pendalaman, lihat referensi [7] tentang data warehousing, [24] dan [26] tentang cloud-native databases, [33] tentang SRE, [45] tentang biaya scalability, serta [60] tentang dampak privacy regulation pada database. Referensi tersebut diidentifikasi dari buku, bukan diperiksa secara eksternal.
