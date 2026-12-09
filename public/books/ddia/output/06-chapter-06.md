---
title: "6. Replication"
---

# 6. Replication

**Sumber:** *Designing Data-Intensive Applications*, Second Edition, Martin Kleppmann dan Chris Riccomini. Chapter 6, hlm. cetak 197–244 untuk materi dan rangkuman. Nomor halaman pada setiap bagian mengacu pada buku. Uraian mekanisme mengikuti sumber. Seluruh contoh aplikasi, angka simulasi, diagram teks, dan latihan di bawah merupakan penjelasan tambahan.

Contoh disampaikan dengan redaksi sendiri. Angka dan nama dalam simulasi digunakan untuk memperjelas mekanisme.

## Overview

**Konsep dari buku (hlm. 197).** Replikasi berarti menyimpan data yang sama di beberapa mesin dan meneruskan setiap perubahan ke salinan yang lain. Begitu aplikasi menerima tulisan baru, ada jeda antara saat perubahan dibuat dan saat perubahan itu dapat dibaca di tempat lain.

**Contoh.** Nama pelanggan sudah berubah di mesin yang menerima pembaruan. Mesin yang melayani halaman profil masih menampilkan nama sebelumnya.

### Lima tujuan yang sering tercampur (hlm. 197–198, 243)

**Konsep dari buku (hlm. 197–198).** Satu salinan tambahan dapat memenuhi beberapa tujuan yang berbeda. Ketersediaan berkaitan dengan kelanjutan layanan, durability dengan bertahannya data, dan latency dengan lamanya pengguna menunggu. Operasi offline dan pembagian trafik baca juga memerlukan mekanisme tersendiri.

**Contoh.** Salinan di kota terdekat mempercepat pembacaan katalog. Agar salinan itu juga bisa mengambil alih penjualan, aplikasi harus dapat mengalihkan permintaan tulis kepadanya dengan aman.

| Tujuan | Contoh kebutuhan | Apa yang harus dibuktikan? |
|---|---|---|
| High availability | Penjualan tiket tetap berjalan ketika satu server mati | Ada replica yang bisa mengambil alih dan aplikasi dapat menemukannya. |
| Durability | Pesanan yang sudah dikonfirmasi tetap ada setelah kehilangan mesin | Salinan yang bertahan benar-benar menyimpan write yang diakui. |
| Disconnected operation | Petugas lapangan dapat mencatat temuan saat offline | Perangkat dapat menulis lokal dan mendamaikan perubahan saat tersambung. |
| Latency | Pembeli di Jakarta dapat membuka katalog dari wilayah terdekat | Jalur baca lokal cukup cepat dan tingkat ketertinggalannya dapat diterima. |
| Read scalability | Banyak pengguna dapat melihat halaman konser secara paralel | Read dapat dibagi tanpa membuat seluruh pengguna tetap bergantung pada satu mesin. |

**Backups and Replication.** Misalnya perintah penghapusan yang keliru dijalankan pukul 10.00. Replica yang sehat ikut menerapkan penghapusan. Untuk mengembalikan tabel sebagaimana adanya pada 09.59, yang dibutuhkan adalah riwayat atau backup yang dapat dipulihkan ke titik tersebut. Sebaliknya, backup tadi malam mungkin mampu mengembalikan data, tetapi waktu pemulihannya terlalu lama untuk melayani checkout yang sedang berlangsung. Uji pemulihan data dan uji pengalihan layanan menjawab dua kebutuhan berbeda.

## Single-Leader Replication

**Konsep dari buku (hlm. 198–200).** Pada single-leader replication, satu mesin berwenang mengurutkan perubahan. Mesin lain, yang disebut follower, menerima urutan tersebut dan menerapkannya ke data lokal. Karena follower memproses urutan yang sama, ia dapat mengejar keadaan leader setelah sempat tertinggal.

**Contoh.** Ikuti satu perubahan alamat dari handler sampai pembaca melalui diagram berikut.

```text
PATCH alamat → leader: simpan perubahan #41
                  ├─ log #41 → follower A: terapkan ke database lokal
                  └─ log #41 → follower B: terapkan ke database lokal
GET alamat ──────────────────→ B: jawab dari posisi yang sudah diterapkan
```

**Membaca diagram.** Angka 41 adalah nomor urut ilustratif dalam satu riwayat. “Leader telah mengirim”, “follower telah menerima”, “follower telah menyimpan secara durable”, dan “nilai sudah terlihat oleh query” merupakan empat tonggak. Implementasi dapat mengakui tonggak yang berbeda. Saat menilai sebuah database, cari definisi acknowledgment yang dipakai oleh konfigurasi produksi.

### Synchronous Versus Asynchronous Replication

**Konsep dari buku (hlm. 200–201).** Sinkron dan asinkron membedakan kapan database boleh memberi tahu client bahwa penulisan berhasil. Pada mode sinkron, respons menunggu konfirmasi replica yang diwajibkan. Pada mode asinkron, pengiriman perubahan ke follower dapat selesai setelah client menerima respons.

**Contoh.** Jika leader mati sesudah pengguna melihat konfirmasi pesanan, yang menentukan nasib pesanan adalah replica mana yang sudah menyimpannya dan mana yang akan dipromosikan.

| Langkah | Percobaan asynchronous | Percobaan synchronous dengan satu follower durable |
|---|---|---|
| 1 | Leader menyimpan pesanan T17. | Leader menyimpan T17. |
| 2 | Client sudah menerima “berhasil”. Follower belum menerima T17. | Leader menunggu follower menyimpan T17. Client masih menunggu. |
| 3 | Leader hilang permanen. Follower lama dipromosikan. T17 hilang dari riwayat aktif. | Jika follower sudah mengakui T17 dan client menerima sukses, salinan itu memuat T17 saat dipromosikan. |
| Saat link ke follower putus | Leader masih dapat mengakui write baru sesuai kebijakan lokal. | Write yang membutuhkan follower tersebut menunggu atau gagal sampai syarat acknowledgment dapat dipenuhi. |

Perhatikan asumsi pada kolom kanan. Jika operator justru mempromosikan replica ketiga yang tertinggal, adanya satu follower durable belum cukup. Kebijakan acknowledgment dan kebijakan pemilihan pengganti harus cocok. Konfigurasi campuran dapat menunggu satu follower sambil memperbarui follower lain secara asynchronous. Biaya write ditentukan oleh peserta yang wajib menjawab pada jalur kritis.

### Setting Up New Followers

**Konsep dari buku (hlm. 201–203).** Follower baru membutuhkan keadaan awal yang utuh dan titik yang tepat untuk mulai mengikuti perubahan berikutnya. Snapshot memberi keadaan awal, sedangkan posisi log menunjukkan batas terakhir yang sudah tercakup.

**Contoh.** Selama salinan awal dibuat, transaksi pelanggan terus masuk. Snapshot dan log harus bisa disambungkan tanpa melewatkan transaksi di batas keduanya.

1. Ambil **snapshot konsisten** beserta posisi log yang tepat, misalnya 80. Snapshot sudah mencakup perubahan sampai posisi itu.
2. Salin snapshot ke mesin baru. Sementara itu leader terus menerima write 81, 82, dan seterusnya. Pertahankan log yang masih dibutuhkan.
3. Mulai replay dari perubahan setelah batas snapshot. Memulai di 83 melewatkan dua perubahan. Memulai terlalu awal dapat menerapkan operasi yang sudah tercakup untuk kedua kalinya jika mekanismenya tidak menangani duplikasi.
4. Izinkan trafik sesuai syarat freshness setelah follower mengejar posisi yang diperlukan. Jika laju replay lebih rendah dari laju write, jarak itu terus membesar walau penyalinan snapshot sudah selesai.

**Databases Backed by Object Storage.** Bila beberapa compute node dapat mengakses data durable di object storage yang sama, membentuk node baru tidak selalu membutuhkan penyalinan seluruh dataset antarmesin. Tetap periksa versi data yang terlihat dan state lokal yang perlu dipanaskan. Query pertama pada cache dingin dapat jauh lebih lambat daripada query setelah cache terisi.

### Handling Node Outages

**Konsep dari buku (hlm. 204).** Saat follower berhenti, leader biasanya tetap menerima perubahan dan follower dapat menyusul kemudian. Saat leader berhenti, sistem harus menentukan siapa yang kini berhak menerima write. Salah memilih atau membiarkan dua pemimpin aktif bisa mengubah riwayat yang telah dipercaya pengguna.

**Contoh.** Bandingkan pemulihan follower dari posisi 120 dengan pengalihan penjualan kursi A7 ke leader pengganti di bawah.

**Follower failure: Catch-up recovery (hlm. 204).** Follower mencatat posisi terakhir yang telah diproses. Sesudah restart ia meminta bagian log yang terlewat. Contoh: posisi lokal 120, leader sudah 150, maka follower membutuhkan 121–150. Bila log paling awal yang masih disimpan adalah 130, ada celah yang tidak dapat diperbaiki dengan replay log itu saja. Snapshot baru mungkin diperlukan. Retensi log dengan demikian menentukan berapa lama follower boleh offline sebelum pemulihannya berubah menjadi pekerjaan besar.

**Leader failure: Failover (hlm. 204–206).** Ada tiga pekerjaan berbeda. Pertama, peserta mencurigai leader lama tidak tersedia. Kedua, sistem memilih pengganti yang cukup mutakhir. Ketiga, client dan follower diarahkan ke pemimpin baru serta write dari pemimpin lama dihentikan. Timeout saja tidak membuktikan mesin mati. Ia mungkin hanya terisolasi dari sebagian cluster.

**Contoh insiden.** Leader lama masih menerima pesanan dari jaringan kantor. Leader baru melayani pembeli publik. Keduanya menganggap kursi A7 kosong dan menerbitkan konfirmasi kepada orang berbeda. Menyatukan log sesudah jaringan pulih tidak dapat menarik kembali dua janji yang sudah dikirim. Inilah biaya *split brain*. Dalam design review, tanyakan mekanisme konkret yang mencabut kewenangan leader lama dan bagaimana tujuan write menolak operasi dari generasi lama.

### Implementation of Replication Logs

**Konsep dari buku (hlm. 206–209).** Replication log adalah catatan yang memberi tahu follower cara membentuk keadaan baru. Isinya bisa berupa perintah yang dijalankan, perubahan fisik pada penyimpanan, atau perubahan logis pada baris. Pilihan format menentukan apa yang harus sama antara mesin pengirim dan penerima.

**Contoh.** Ketika harga naik sepuluh persen, follower dapat menerima rumus kenaikannya atau nilai akhir setiap produk. Mengulang rumus dan menerapkan nilai akhir memiliki akibat berbeda.

| Bentuk log | Apa yang direplikasi? | Mengapa pilihannya penting? |
|---|---|---|
| Statement-based | Instruksi untuk menjalankan perubahan | Follower harus mengeksekusi instruksi dengan efek sama. Untuk ekspresi berbasis waktu atau bilangan acak, input yang relevan harus dikendalikan agar hasil tidak menyimpang. |
| Write-ahead log shipping | Catatan perubahan internal yang dipakai storage engine untuk recovery | Follower dapat mengulang perubahan fisik dengan presisi. Ketergantungan pada format internal bisa membatasi pasangan versi yang kompatibel saat upgrade. |
| Logical, row-based | Identitas row dan informasi perubahan kolom yang diperlukan | Consumer dapat memahami bahwa harga produk tertentu berubah tanpa mengetahui letak page fisiknya. Ini juga berguna sebagai input sistem lain. |

Bayangkan produk A1 semula 100 dan hasilnya 110. Mengulang “kalikan dengan 1,1” dua kali menghasilkan 121. Mengatur harga menjadi 110 dua kali memberi angka sama, tetapi mengulang update versi lama setelah harga menjadi 120 tetap merusak hasil. Format row-based saja belum menyelesaikan urutan dan deduplikasi. Periksa bagaimana consumer menyimpan posisi replay.

### Problems with Replication Lag

**Konsep dari buku (hlm. 209–214).** Replication lag berarti sebuah replica belum menerapkan semua perubahan yang sudah diakui di tempat lain. Dampaknya bergantung pada hubungan antara pembacaan sekarang, tulisan pengguna sendiri, dan pembacaan sebelumnya.

**Contoh.** Pengguna yang baru mengubah nama memerlukan jaminan berbeda dari pembaca forum yang harus melihat pertanyaan sebelum jawaban.

| Jaminan | Jejak kejadian ketika jaminan dilanggar | Cara berpikir |
|---|---|---|
| Reading your own writes | Rina mengubah nama. PATCH sukses. Refresh profil menampilkan nama lama. | Read dalam sesi Rina harus mencakup write yang sudah ia lakukan. Pengguna lain bisa punya syarat berbeda. |
| Monotonic reads | Rina melihat status “dikirim” dari replica A, lalu “dikemas” dari B meski tidak ada koreksi status. | Setelah suatu posisi terlihat, read berikut dalam sesi yang sama tidak boleh mundur di riwayat itu. Rina tidak perlu menjadi penulis. |
| Consistent prefix reads | Forum menampilkan jawaban “Ya, masih ada” sebelum pertanyaan tentang ketersediaan kursi. | Perubahan yang bergantung pada perubahan lain perlu terlihat dalam urutan sebab-akibat, termasuk bila berada di jalur replikasi berbeda. |

**Regions and Availability Zones.** Dua zona dalam satu region dapat mengurangi ketergantungan pada satu lokasi fisik. Dua region yang berjauhan menambah waktu komunikasi dan pilihan layanan lokal. Ketika aplikasi mengalihkan pengguna ke region lain, affinity yang sebelumnya membantu menjaga urutan baca mungkin hilang.

**Ilustrasi tambahan · Membaca tulisan sendiri**

![Membaca tulisan sendiri](visual/ch06-1.svg)

Receipt membuktikan commit di leader. Sebelum menampilkan pembacaan yang bergantung pada P7, layanan dapat menunggu follower mencapai posisi 7 atau membaca dari leader.

**Contoh Java · [ReadYourWrites.java](java/ReadYourWrites.java)**

Receipt menyatakan posisi commit yang sudah diakui untuk sesi ini. Rute follower hanya dipilih bila semua perubahan sampai posisi itu sudah diterapkan. Contoh mengasumsikan satu log dengan posisi yang dapat dibandingkan dan leader yang masih sah.

```java
class ReadYourWrites {
    static String route(long required, long applied) {
        return applied >= required ? "follower" : "leader";
    }
    public static void main(String[] args) {
        long receipt = 7;
        System.out.println("Follower di posisi 6: " + route(receipt, 6));
        System.out.println("Follower di posisi 7: " + route(receipt, 7));
    }
}
```

Dari folder `java/`, jalankan `java ReadYourWrites.java` dengan JDK 17 atau lebih baru. Hasilnya terlihat di bawah.

```text
Follower di posisi 6: leader
Follower di posisi 7: follower
```

### Solutions for Replication Lag

**Konsep dari buku (hlm. 214–215).** Untuk membatasi dampak lag, sistem perlu mengetahui perubahan minimum yang harus sudah terlihat oleh suatu pembacaan. Pembaca kemudian diarahkan ke replica yang memenuhi syarat atau menunggu sampai replica menyusul.

**Contoh.** Jika pengguna sudah menerima konfirmasi perubahan nomor 41, angka itu dapat menjadi batas minimum bagi pembacaan berikutnya dalam riwayat yang sama.

**Batas solusi.** Mengikat satu pengguna pada satu replica membantu monotonic reads selama replica itu terus maju. Bila replica mati dan sesi berpindah, penerus masih perlu memenuhi posisi minimum yang telah dilihat pengguna. Untuk consistent prefix lintas shard, nomor 41 dari shard X tidak otomatis dapat dibandingkan dengan nomor 41 dari Y. Sistem memerlukan cara mempertahankan dependensi, misalnya menempatkan rangkaian perubahan terkait pada jalur terurut yang sama. Persyaratan semakin mahal saat invariant melintasi batas kepemilikan data.

## Multi-Leader Replication

**Konsep dari buku (hlm. 215–216).** Pada multi-leader replication, beberapa mesin boleh menerima penulisan. Masing-masing meneruskan perubahan ke mesin lain. Keuntungan menulis secara lokal membawa kewajiban menyelesaikan perbedaan saat dua pemimpin mengubah data sebelum saling menerima kabar.

**Contoh.** Dua kantor bisa terus mencatat perubahan saat sambungan antarkota putus. Setelah tersambung, keduanya harus menyepakati hasil akhir.

### Geographically Distributed Operation

**Konsep dari buku (hlm. 216–220).** Memasang leader di setiap wilayah memperpendek jalur tulis dan memungkinkan pekerjaan lokal terus berlangsung saat wilayah terpisah. Jeda penyelarasan menjadi penting jika beberapa wilayah berwenang menjanjikan sumber daya yang sama.

**Contoh.** Dua loket konser bisa menerima pesanan secara mandiri. Menjual kursi bernomor memerlukan aturan kepemilikan yang lebih ketat daripada mencatat komentar pengunjung.

```text
loket Barat → leader Barat  ── log Barat ──→ leader Timur ← loket Timur
                       ↑                      │
                       └──── log Timur ────────┘
```

**Performance.** Write lokal tidak perlu menunggu perjalanan bolak-balik antarkota jika replikasi lintas wilayah asynchronous. **Regional outages.** Jika satu wilayah gagal, wilayah lain masih dapat menangani transaksi yang dapat diputuskan dari state lokalnya. **Network problems.** Saat link putus, kedua wilayah dapat terus bekerja dan mengantrekan perubahan. **Consistency.** Selama putus, keduanya dapat menjual kursi yang sama. Tiga keuntungan pertama hanya layak untuk keputusan bisnis yang dapat ditunda penyelarasannya atau yang kewenangannya sudah dibagi.

**Contoh pembagian kewenangan.** Berikan Barat hak menjual kursi A1–A50 dan Timur A51–A100. Keduanya tetap bisa menjual saat link putus tanpa memperebutkan kursi yang sama. Harganya terlihat ketika semua pelanggan datang ke Barat sementara kursi Timur masih banyak. Memindahkan kuota antarloket membutuhkan protokol yang mencegah kuota yang sama digunakan dua kali.

**Topologi.** Dalam ring atau star, satu perubahan dapat melalui perantara. Node perantara yang terputus menghambat pengiriman ke node berikutnya. Dalam all-to-all, ada lebih banyak jalur, tetapi perubahan yang bergantung pada perubahan lain bisa tiba melalui jalur yang kecepatannya berbeda. Bila A membuat produk lalu B mengedit produk sesudah melihatnya, C bisa menerima edit dari B sebelum menerima pembuatan dari A. Protokol harus mengenali dependensi itu. Identitas perubahan atau asalnya juga membantu mencegah perubahan terus berputar.

### Sync Engines and Local-First Software

**Konsep dari buku (hlm. 220–222).** Sync engine mengikuti perubahan pada perangkat dan server. Pada aplikasi local-first, pengguna bekerja pada salinan lokal, sehingga hasil edit tetap dapat disimpan saat perangkat tidak tersambung. Sinkronisasi kemudian perlu menangani pengiriman ulang serta perubahan dari perangkat lain.

**Contoh.** Catatan inspeksi yang sudah terlihat di ponsel petugas bisa saja belum sampai ke server atau ke rekan satu tim.

Bagi pengguna, ada tiga keadaan yang berbeda: **tersimpan di perangkat**, **sudah diterima server**, dan **sudah terlihat oleh rekan**. Satu ikon centang untuk semua keadaan itu dapat memberi janji yang terlalu kuat. Pengguna yang menghapus aplikasi sebelum sinkronisasi dapat kehilangan satu-satunya salinan. Pada kolaborasi realtime, jalur ini perlu cepat saat online. Pada aplikasi offline-first, pengalaman mengedit tetap harus masuk akal setelah putus lama. Local-first juga menempatkan salinan lokal sebagai bagian utama cara pengguna memiliki dan mengakses datanya.

### Dealing with Conflicting Writes

**Konsep dari buku (hlm. 222–229).** Konflik tulis terjadi ketika dua perubahan yang dibuat secara mandiri menyentuh data atau aturan bisnis yang sama. Deteksi konflik memberi tahu bahwa satu perubahan belum memperhitungkan perubahan lain. Kebijakan penyelesaian menentukan nilai apa yang akhirnya dipakai.

**Contoh.** Dua editor mengganti judul dokumen yang sama saat offline. Memilih satu judul mudah dilakukan mesin, tetapi keputusan itu bisa membuang maksud salah satu editor.

| Strategi | Contoh langkah konkret | Harga yang dibayar |
|---|---|---|
| Conflict avoidance | Semua edit satu dokumen diarahkan ke satu pemilik. | Saat pemilik tidak dapat dihubungi, edit perlu ditunda atau ditampung sebagai usulan. |
| Last write wins (LWW) | Ambil nilai dengan timestamp tertinggi, gunakan pemecah seri deterministik. | Semua replica dapat sepakat dengan membuang satu edit. Jam yang meleset dapat memenangkan edit yang lebih lama secara fisik. |
| Manual resolution | Simpan kedua versi dan tampilkan kepada editor yang berwenang. Ia mengirim versi hasil keputusan. | Informasi selamat, tetapi ada pekerjaan pengguna dan state konflik yang harus ditangani UI. |
| Automatic resolution | Untuk kumpulan label, gabungkan penambahan label berbeda sehingga keduanya bertahan. | Aturan harus mendefinisikan juga remove, duplikasi, dan operasi yang concurrent. Penggabungan string sembarang tidak otomatis menghasilkan judul yang baik. |

**CRDT.** *Conflict-free replicated datatype* memasukkan aturan rekonsiliasi ke definisi tipe. Contoh sederhana adalah counter yang hanya boleh bertambah. Setiap replica menaikkan komponennya sendiri. Dari awal (A=0,B=0), A melakukan dua increment sehingga state lokalnya (2,0), sementara B melakukan satu sehingga (0,1). Merge mengambil maksimum **per komponen**, menghasilkan (2,1) dengan total 3. Menerima salinan state B lagi tetap menghasilkan (2,1). Jika kita hanya mengirim “total lokal” dan menjumlahkannya berulang, retry dapat menghitung kontribusi yang sama dua kali. Counter contoh ini tidak mendukung decrement atau batas stok tanpa mekanisme tambahan.

**Operational transformation (OT).** Operasi editor teks memiliki konteks posisi. Pada teks awal “AB”, seseorang menyisipkan “X” sebelum A, sementara orang lain menghapus B pada posisi kedua. Sesudah penyisipan, B berada di posisi ketiga. Aturan transformasi menyesuaikan posisi operasi penghapusan terhadap sisipan agar karakter yang dimaksud tetap terhapus. Implementasi kolaboratif memerlukan aturan konsisten juga untuk operasi yang bertabrakan di posisi sama.

**Types of conflict.** Konflik bisa melintasi record. Dua proposal pemesanan ruangan mungkin mempunyai ID unik masing-masing, tetapi keduanya memakai ruang dan jam yang sama. Merge yang mempertahankan kedua record menjamin konvergensi sambil melanggar aturan penjadwalan. Sebelum memilih algoritme merge, tulis invariant dalam bahasa bisnis dan tentukan siapa yang berhak menjanjikannya.

**Ilustrasi tambahan · Dua edit ketika perangkat offline**

![Dua edit ketika perangkat offline](visual/ch06-2.svg)

Kedua edit bermula dari A tanpa mengetahui edit lawannya. Waktu kedatangan di server tidak memberitahu judul mana yang dimaksud oleh pengguna.

## Leaderless Replication

**Konsep dari buku (hlm. 229–230).** Pada leaderless replication, beberapa replica menerima operasi tanpa satu pemimpin permanen yang mengurutkan semua write. Pembacaan ke beberapa mesin membantu menemukan salinan yang tertinggal dan menyediakan dasar untuk memperbaikinya.

**Contoh.** Bila dua mesin memberi versi baru dan satu mesin memberi versi lama, pembaca memerlukan informasi versi untuk mengetahui apakah perubahan baru menggantikan yang lama.

### Writing to the Database When a Node Is Down

**Konsep dari buku (hlm. 229–235).** Write dapat dianggap selesai setelah cukup banyak replica mengonfirmasi, meskipun satu replica tidak tersedia. Ketika mesin itu kembali, data yang terlewat harus dikirim atau diperbaiki. Status mesin sehat hanya menjelaskan kemampuannya melayani request saat ini.

**Contoh.** Pada diagram tiga replica berikut, perhatikan perbedaan antara C selesai restart dan C selesai mengejar nilai terbaru.

```text
                A      B      C
awal            v1     v1     v1
write v2        v2     v2     offline   → dua acknowledgment
restart         v2     v2     v1
read B dan C           v2     v1        → bandingkan metadata versi
perbaiki C                    v2
```

**Tiga cara mengejar write yang terlewat.**

- **Read repair.** Pembaca menerima v2 dari B dan v1 dari C, lalu C diperbarui setelah ditentukan bahwa v2 menggantikan v1. Key populer sering diperiksa. Key yang tidak dibaca bisa tertinggal lama.
- **Hinted handoff.** Sebuah node menyimpan perubahan sementara beserta informasi replica tujuan yang tidak tersedia. Ketika tujuan pulih, node itu menyerahkannya. Keberhasilan bergantung pada hint tetap tersedia dan tujuan dapat dihubungi lagi.
- **Anti-entropy.** Proses latar belakang membandingkan isi atau ringkasan bagian dataset antarreplika dan mengirim perbedaan. Ia mencakup key dingin dengan biaya pemindaian, bandwidth, serta waktu perbaikan. Ketiga teknik bisa dipakai bersama.

**Quorum dari prinsip pertama.** N adalah jumlah replica pemilik key. W adalah jumlah acknowledgment yang diperlukan write. R adalah jumlah respons yang diperlukan read. Untuk N=3, W=2, R=2, andaikan write sukses di A dan B. Semua pilihan read dua node adalah AB, AC, atau BC. Ketiganya menyentuh sedikitnya satu anggota AB. Secara umum, dua himpunan berukuran W dan R tidak bisa saling lepas di dalam N anggota jika W+R>N. Pilihan W=1, R=2 menghilangkan bukti itu: write di A dapat lolos dari read BC.

**Apa tepatnya yang dibuktikan?** Hanya adanya irisan anggota untuk himpunan replica yang sama. Agar read mengambil nilai yang benar, data harus tetap tersedia dan protokol harus dapat menentukan hubungan versinya. Pertimbangkan write yang baru mencapai A ketika client timeout. Read AB dapat menemukan nilai baru dari A, sedangkan read BC setelahnya dapat menemukan nilai lama. Operasi yang dilaporkan gagal karena kekurangan acknowledgment tidak otomatis batal di semua replica. Begitu pula dua write concurrent dapat menghasilkan dua kandidat yang sama-sama sah. Aturan quorum tidak memilih maksud pengguna.

**Sloppy quorum.** Jika A dan B tidak terjangkau, sistem tertentu mengizinkan node cadangan di luar himpunan pemilik menerima write sementara. Manfaatnya adalah write dapat diterima selama gangguan. Namun hitungan R dan W dari dua kelompok fisik berbeda menghilangkan dasar pembuktian irisan di atas. Hinted handoff membantu membawa data kembali setelah koneksi pulih.

**Monitoring staleness.** Dalam single-leader, selisih posisi replay memberi sinyal yang relatif langsung dalam satu riwayat. Dalam leaderless, tiap key dapat memiliki riwayat berbeda. CPU sehat dan semua node online tidak membuktikan setiap key mutakhir. Pantau keberhasilan repair dan ukur gejala dari client. Misalnya tulis key uji berversi lalu ukur kapan versi itu terlihat dari jalur read yang benar-benar digunakan.

### Single-Leader Versus Leaderless Replication Performance

**Konsep dari buku (hlm. 235–236).** Perbandingan performa perlu memperhitungkan jumlah mesin yang mengerjakan satu operasi dan jumlah respons yang ditunggu pengguna. Memindahkan koordinasi dari satu pemimpin ke beberapa replica mengubah biaya jalur baca maupun tulis.

**Contoh.** Saat satu dari tiga replica lambat, read yang cukup dengan satu respons dan read yang membutuhkan dua respons dapat mengalami waktu tunggu berbeda.

**Keputusan benchmark.** Uji campuran read/write produksi yang sama, ukuran record yang sama, dan syarat durability/freshness yang sebanding. Ukur p99 saat cluster sehat *dan* saat satu replica melakukan pemulihan. Jika konfigurasi pertama membayar koordinasi di write sementara konfigurasi kedua membayarnya di read, satu angka throughput gabungan menyembunyikan siapa yang sebenarnya menunggu.

### Multi-Region Operation

**Konsep dari buku (hlm. 236–237).** Pada sistem lintas wilayah, syarat keberhasilan dapat berlaku untuk anggota lokal, untuk semua wilayah secara gabungan, atau untuk tiap wilayah. Jaminan yang diperoleh bergantung pada apakah kelompok penulis dan kelompok pembaca benar-benar beririsan.

**Contoh.** Dua mayoritas lokal di dua wilayah dapat sama sekali tidak berbagi anggota. Sebuah write sukses di Barat belum tentu terlihat oleh read lokal di Timur.

Untuk katalog konser, produk mungkin menerima beberapa saat ketika deskripsi lama masih tampil. Untuk konfirmasi pembayaran yang tak boleh hilang saat seluruh Barat hilang, tanyakan apakah ada salinan durable di luar Barat **sebelum** client menerima sukses. Dengan WAN terputus, syarat tersebut dapat menghalangi konfirmasi. Pilihan ini layak dibedakan per operasi meskipun keduanya berada dalam aplikasi yang sama.

### Detecting Concurrent Writes

**Konsep dari buku (hlm. 237–243).** Dua write disebut concurrent bila keduanya tidak mengetahui hasil satu sama lain. Metadata versi mencatat perubahan mana yang telah diamati, sehingga sistem dapat membedakan nilai yang sudah tergantikan dari dua nilai yang masih harus digabungkan.

**Contoh.** Dua perubahan pada hari berbeda tetap bisa concurrent bila perangkat kedua masih mengedit salinan lama saat offline.

**Version vector langkah demi langkah.** Gunakan pasangan counter (A,B) untuk merangkum perubahan asal A dan B yang diketahui sebuah versi. Angka ini merupakan ilustrasi dua peserta, bukan timestamp.

| Langkah | Kejadian | Vektor |
|---|---|---|
| 1 | Kedua replica memulai dari daftar kosong. | (0,0) |
| 2 | Offline, A menambah “pena”. Ia hanya menaikkan counter A. | (1,0) |
| 3 | Tanpa melihat A, B menambah “tas”. | (0,1) |
| 4 | Kedua versi dipertemukan. Tidak satu pun lebih besar atau sama pada **semua** komponen. | Keduanya concurrent. |
| 5 | Aplikasi mempertahankan kedua item dan mencatat konteks kedua perubahan. | Konteks gabungan (1,1). |
| 6 | A mengedit berdasarkan hasil gabungan, lalu menaikkan counter lokal. | (2,1), yang mencakup kedua penambahan awal. |

Aturan perbandingannya bisa Anda uji sendiri. (2,1) mencakup (1,0) karena kedua komponennya minimal sama dan satu lebih besar. Membandingkan (2,0) dengan (1,3) tidak memberi pemenang karena masing-masing unggul di komponen berbeda. Mengambil nilai maksimum per komponen merangkum **apa yang diamati**. Memilih isi keranjang tetap membutuhkan aturan domain. Jika satu operasi menghapus pena sementara operasi lain menambahnya kembali, metadata kausal membantu mengenali kasusnya dan kebijakan add-wins atau remove-wins menentukan hasil yang diinginkan. Istilah *version vector* pada konteks versi data berkerabat dengan *vector clock* untuk hubungan kausal antarperistiwa. Tujuan utamanya di sini adalah membedakan versi yang sudah tercakup dari versi saudara yang masih membutuhkan resolusi.

## Summary

**Isi buku, hlm. 243–244.** Replikasi memberi lima manfaat: layanan tetap tersedia saat mesin gagal, data bertahan ketika perangkat hilang, aplikasi dapat bekerja saat terputus, pengguna membaca dari lokasi dekat, dan trafik baca dapat dibagi. Kesulitan muncul karena salinan terus berubah ketika jaringan atau node bisa berhenti merespons.

Pada single-leader, satu node menentukan urutan write lalu follower mengikuti log. Pada multi-leader, beberapa lokasi menerima write dan saling menyebarkan perubahan. Pada leaderless, operasi melibatkan beberapa replica untuk menemukan dan memperbaiki perbedaan state. Satu leader menyederhanakan pengurutan. Dua pendekatan lainnya memberi lebih banyak cara melayani permintaan selama gangguan, dengan tambahan tanggung jawab menyelesaikan konflik.

Replikasi synchronous dan asynchronous memiliki konsekuensi berbeda pada acknowledgment dan failover. Follower asynchronous yang dipromosikan bisa kehilangan write terbaru. Saat follower tertinggal, aplikasi dapat menjanjikan bahwa pengguna melihat write sendiri, urutan baca tidak mundur, atau hasil baca mempertahankan urutan sebab-akibat. Ketiganya melindungi pengalaman yang berbeda.

Untuk mencapai konvergensi, sistem dapat mendeteksi write concurrent dengan version vector, lalu memakai aturan seperti CRDT, last-write-wins, atau resolusi manual. Analisis chapter ini mengasumsikan replica memegang seluruh dataset. Ketika satu mesin tidak lagi cukup, data perlu dibagi menjadi shard.

### Ilustrasi tambahan — Kapan kuitansi boleh ditampilkan?

Kuitansi hanya dapat dipercaya jika syarat pemberian respons sukses sesuai dengan kebijakan pemilihan replica pengganti.

```text
waktu   leader                 follower                aplikasi
t1      commit pesanan P       tertinggal               menunggu
t2      kirim respons sukses   belum menyimpan P        tampilkan kuitansi P
t3      mesin hilang           dipromosikan             cari P → kosong
```

Dari t2 ke t3, pelanggan menyimpan bukti yang lebih baru daripada riwayat database aktif. Jika kuitansi adalah janji final, syarat keberhasilan harus mencakup penyimpanan durable di failure domain yang diperlukan dan promosi replica yang memuat P. Menunggu follower setelah pelanggan telanjur menerima kuitansi sudah terlambat untuk menegakkan syarat itu.

### Perspektif praktis — Cara memimpin design review replikasi

Mulailah dari satu janji yang benar-benar dibaca pengguna. Misalnya **“Kursi A7 sudah menjadi milik Anda.”** Uraikan janji itu menjadi pertanyaan yang bisa diuji.

| Pertanyaan | Keputusan yang perlu dibuat | Percobaan pembuktian |
|---|---|---|
| Siapa boleh mengalokasikan A7? | Satu otoritas per kursi atau pembagian hak yang tidak tumpang tindih. | Putuskan link antarwilayah lalu coba jual A7 di keduanya. Periksa berapa konfirmasi final yang terbit. |
| Kapan sukses boleh dikirim? | Tentukan jumlah dan lokasi salinan durable serta aturan promosi. | Hilangkan leader tepat setelah sukses. Pastikan pengganti yang diizinkan masih memiliki pesanan. |
| Apa yang harus terlihat setelah membeli? | Receipt memberi jalur baca yang mencakup write pelanggan. | Arahkan refresh ke follower tertinggal. Catat jawaban serta waktu tunggunya. |
| Bagaimana jika respons write hilang? | Gunakan ID operasi stabil dan hasil yang bisa dicari kembali. | Ulangi request yang sama setelah timeout dan periksa jumlah pesanan. |
| Bagaimana memulihkan kesalahan manusia? | Siapkan backup dan jalur restore yang diuji. | Pulihkan salinan terisolasi ke titik sebelum penghapusan, lalu periksa referensi antartabel. |

Pilihan yang masuk akal untuk contoh ini adalah satu otoritas alokasi kursi, sementara katalog dibaca dari follower lokal. Jika bisnis justru wajib berjualan offline, pembagian kuota kursi mengubah keputusan apa yang dapat dibuat secara lokal. Kedua rancangan dapat dipertahankan selama janji, biaya, dan perilaku saat gangguan dijelaskan dengan jelas.

### Key takeaways

1. Untuk setiap write, telusuri urutan **diterima → tersimpan durable → diterapkan → terlihat oleh pembaca**. Letakkan acknowledgment pada langkah yang sesungguhnya dijanjikan.
2. Untuk setiap read, nyatakan state minimum yang boleh dilihat pengguna. Pengalaman setelah write sendiri, urutan read dalam sesi, dan urutan sebab-akibat adalah kebutuhan berbeda.
3. Gambarkan quorum sebagai himpunan node konkret. Irisan adalah langkah awal pembuktian. Versi concurrent, write parsial, dan node pengganti membutuhkan analisis tersendiri.
4. Pisahkan deteksi konflik dari keputusan merge. Metadata dapat menunjukkan bahwa dua perubahan independen. Arti penghapusan item, perubahan judul, atau penjualan kursi berasal dari domain aplikasi.

### Active recall — coba jawab sebelum membuka bagian berikut

1. Follower menerima write tetapi belum menerapkannya. Apakah query lokal pasti sudah melihat nilai baru?
2. Profil terbaru muncul setelah satu detik. Mengapa timeout satu detik tidak cukup sebagai implementasi read-your-writes?
3. Dua pengguna melakukan write dengan selisih satu hari. Kapan keduanya masih concurrent?
4. Dengan N=5, W=3, berapa R minimum yang menjamin irisan? Apakah sistem bisa mengakui write baru ketika hanya dua replica pemilik terjangkau?
5. Untuk N=3, buat contoh read yang melewatkan write yang hanya mencapai satu replica.
6. Mengapa sebuah key yang tidak pernah dibaca dapat memerlukan anti-entropy?
7. Sebuah CRDT menggabungkan semua reservasi tanpa kehilangan satu record pun. Apakah kapasitas ruangan pasti terjaga?
8. Apa pengujian berbeda untuk kehilangan leader dan penghapusan tabel yang keliru?

### Jawaban singkat

1. Belum tentu. Receipt log dan visibilitas hasil query memiliki batas berbeda.
2. Lag tidak berbatas tetap. Gunakan bukti posisi atau jalur baca yang memberikan jaminan yang diminta.
3. Jika tidak ada yang mengamati atau secara transitif bergantung pada hasil yang lain.
4. R=3 karena 3+3>5. Dengan aturan fixed quorum W=3, dua replica saja tidak cukup mengakui write.
5. Write mencapai A saja. Read BC mendapat dua nilai lama. Timeout write tidak menarik kembali perubahan di A.
6. Read repair dipicu oleh pembacaan. Anti-entropy menjadwalkan pemeriksaan juga untuk key yang tidak aktif.
7. Belum tentu. Semua replica bisa sepakat pada sebelas reservasi untuk sepuluh kursi. Perlu aturan alokasi yang menjaga kapasitas.
8. Untuk failover, hilangkan leader sesudah acknowledgment dan amati state pengganti. Untuk penghapusan, uji restore ke titik sebelum kesalahan serta verifikasi kelengkapan data.

## References

Untuk menelusuri alasan di balik keputusan di atas, kembali ke hlm. 200–209 untuk acknowledgment dan failover, 209–215 untuk jaminan baca, 222–229 untuk resolusi konflik, serta 229–243 untuk quorum dan kausalitas. Daftar rujukan penelitian dan implementasi dalam PDF dimulai pada hlm. 244.
