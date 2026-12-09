---
title: "8. Transactions"
---

# 8. Transactions

Sumber: 8Designing Data-Intensive Applications.pdf. Rujukan di bawah memakai halaman cetak.

Contoh disampaikan dengan redaksi sendiri. Angka dan nama dalam simulasi digunakan untuk memperjelas mekanisme.

## Overview

**Konsep dari buku (hlm. 277).** Transaksi menyatukan beberapa operasi agar aplikasi dapat memperlakukan keberhasilan, pembatalan, dan akses bersamaan menurut aturan yang diketahui. Untuk memilih jaminan yang tepat, mulai dari keadaan data yang dianggap sah setelah operasi selesai.

**Contoh.** Transfer dana melibatkan sedikitnya dua perubahan. Kesalahan dapat muncul ketika salah satunya gagal atau ketika laporan membaca keduanya pada waktu berbeda.

## What Exactly Is a Transaction?

**Konsep dari buku (hlm. 278).** Transaksi menetapkan batas pekerjaan yang diakhiri dengan commit atau abort. Commit menyatakan perubahan diterima. Abort membatalkan perubahan dalam cakupan transaksi dan memberi aplikasi kesempatan menilai apakah perlu mencoba kembali.

**Contoh.** Saat membuat pesanan dan memperbarui stok, tentukan apakah keduanya harus berhasil bersama sebelum pelanggan menerima konfirmasi.

### The Meaning of ACID

**Konsep dari buku (hlm. 279).** ACID adalah empat pertanyaan terpisah tentang transaksi. Atomicity membahas pembatalan, consistency membahas aturan data, isolation membahas akses bersamaan, dan durability membahas ketahanan hasil commit. Sebuah sistem dapat memberi perlindungan kuat pada satu dimensi sambil menawarkan beberapa pilihan pada dimensi lain.

**Contoh.** Empat percobaan di bawah memakai transfer yang sama agar terlihat kegagalan mana yang ditangani setiap sifat.

#### Atomicity — apa yang terjadi jika operasi berhenti separuh jalan?

**Konsep dari buku (hlm. 279–284).** Atomicity memberi satu batas pembatalan. Bila transaksi gagal sebelum commit, perubahan parsialnya tidak boleh tertinggal sebagai hasil final. Jaminan ini hanya mencakup operasi yang ikut dalam transaksi tersebut.

**Contoh.** Hentikan transfer setelah rekening pertama didebit tetapi sebelum rekening kedua dikredit.

Saldo awal Rani 100 dan Bima 30. Transfer 20 memerlukan debit pada Rani dan kredit pada Bima. Proses mati sesudah debit. Dengan kedua write dalam satu transaksi yang belum commit, recovery membatalkan efek parsial sehingga saldo kembali 100 dan 30. Bila commit berhasil, keduanya menjadi 80 dan 50. Jika debit dan kredit memakai dua transaksi terpisah, keberhasilan transaksi pertama sudah sah meskipun transaksi kedua gagal. **Uji:** hentikan proses di antara kedua write, lalu baca kedua rekening setelah recovery.

#### Consistency — aturan apa yang mendefinisikan keadaan sah?

**Konsep dari buku (hlm. 279–284).** Consistency berarti transaksi yang dimulai dari keadaan sah harus menghasilkan keadaan yang tetap mematuhi aturan data. Aturan yang harus selalu benar disebut invariant. Aplikasi dan constraint database bersama-sama menentukan apakah aturan itu terpelihara.

**Contoh.** Untuk transfer tanpa biaya, jumlah saldo kedua rekening harus tetap sama.

Untuk transfer internal tanpa biaya, tetapkan invariant bahwa jumlah kedua saldo tetap 130. Bug mendebit 20 tetapi mengkredit 19. Database bisa melakukan kedua update secara atomic dan hasil akhirnya 129. Agar invariant terjaga, program harus memakai jumlah yang sama dan melindungi kondisi yang dipakai dalam keputusan. Constraint seperti unique atau check membantu untuk aturan yang dapat diekspresikan engine. **Uji:** jalankan transfer dengan nominal bervariasi dan periksa invariant setelah commit. Huruf C di sini membahas validitas data menurut aturan aplikasi. Consistency antar-replica di Chapter 10 membahas hasil yang bisa diamati pembaca.

#### Isolation — apa yang dilihat transaksi lain selama pekerjaan berlangsung?

**Konsep dari buku (hlm. 279–284).** Isolation menentukan bagaimana transaksi yang berjalan bersamaan boleh saling melihat atau memengaruhi hasil. Pada tingkat terkuat yang dibahas di sini, hasilnya harus dapat dijelaskan oleh suatu urutan transaksi yang berjalan satu per satu.

**Contoh.** Laporan membaca dua saldo sementara transaksi lain memindahkan dana di antara keduanya.

Sebuah laporan membaca saldo Rani 100. Transfer lalu commit. Laporan melanjutkan dengan membaca saldo Bima 50. Ia melaporkan 150 walaupun tidak pernah ada keadaan committed dengan total tersebut. Pada read committed, kedua pembacaan individual bisa sah karena masing-masing melihat data committed pada waktu berbeda. Snapshot konsisten untuk seluruh laporan membuat pembaca melihat pasangan lama 100+30 atau pasangan baru 80+50. **Uji:** tahan laporan setelah SELECT pertama, commit transfer dari koneksi lain, lalu lanjutkan SELECT kedua.

#### Durability — setelah respons sukses, kegagalan apa yang boleh terjadi?

**Konsep dari buku (hlm. 279–284).** Durability berarti hasil commit harus dapat dipulihkan sesudah jenis kegagalan yang dijanjikan sistem. Mekanismenya dapat berupa catatan pemulihan pada storage tahan crash dan salinan pada mesin lain.

**Contoh.** Setelah aplikasi menerima sukses, matikan mesin sebelum semua halaman data di RAM sempat ditulis ke disk.

Misalkan transaksi mengembalikan sukses saat page data masih di RAM. Engine dapat mempertahankan janji durability dengan menyimpan informasi recovery secara durable terlebih dahulu. Setelah listrik padam, recovery menggunakan log itu untuk membangun kembali hasil commit. Jika disk beserta log hilang permanen, perlindungannya bergantung pada adanya salinan durable di failure domain lain. **Uji:** bedakan restart proses, kehilangan mesin, dan kehilangan wilayah. Sukses pada tes pertama belum membuktikan dua skenario berikutnya.

### Single-Object and Multi-Object Operations

**Konsep dari buku (hlm. 284).** Satu operasi atomic pada sebuah record menjaga record itu tetap utuh. Jika satu keputusan bisnis mengubah beberapa record, aplikasi memerlukan batas yang juga mencakup hubungan di antara record tersebut.

**Contoh.** Pesanan baru dan jumlah pesanan pelanggan berada pada dua record. Crash di antara keduanya membuat counter tertinggal.

Sebuah database dapat menjamin bahwa pembaca melihat dokumen JSON versi lama atau baru secara utuh. Sekarang tambahkan counter jumlah pesanan pelanggan pada record terpisah. Crash setelah insert pesanan dan sebelum increment counter meninggalkan dua fakta yang bertentangan. Satukan write dalam transaksi yang mencakup keduanya, atau jadikan counter sebuah projection yang bisa dibangun ulang dan nyatakan target freshness-nya. Jika transaksi abort karena benturan sementara, jalankan kembali seluruh keputusan. Jika penyebabnya input yang melanggar constraint permanen, retry tanpa perubahan hanya mengulangi kesalahan.

## Weak Isolation Levels

**Konsep dari buku (hlm. 288).** Isolation level menetapkan gangguan akibat concurrency yang harus dicegah database. Tingkat yang lebih lemah mengizinkan sebagian gangguan agar transaksi bisa berjalan dengan lebih sedikit koordinasi. Pilihan yang tepat bergantung pada apa yang dibaca dan keputusan apa yang dibuat berdasarkan pembacaan itu.

**Contoh.** Membaca satu deskripsi produk dan menyusun neraca dari banyak rekening memiliki kebutuhan pandangan data yang berbeda.

### Read Committed

**Konsep dari buku (hlm. 290).** Pada read committed, pembaca melihat perubahan yang sudah commit. Penulis juga dilindungi agar tidak menimpa perubahan transaksi lain yang belum selesai. Namun dua statement dalam transaksi yang sama dapat membaca keadaan committed dari waktu berbeda.

**Contoh.** Sebuah email baru dan counter email belum dibaca diperbarui bersama. Menampilkan email yang transaksinya masih mungkin abort merupakan dirty read.

**Dirty read.** T1 menetapkan tiket A7 menjadi terjual, T2 membacanya, lalu T1 abort. T2 sempat bertindak berdasarkan penjualan yang tidak pernah sah. **Dirty write.** T1 mengisi pemilik tiket tetapi belum commit, lalu T2 menimpa pemilik itu. Jika T1 abort, engine menghadapi pertanyaan versi mana yang harus dipulihkan. Engine dapat menahan penulis kedua dengan lock sambil memberikan versi committed sebelumnya kepada pembaca. Perlindungan ini masih memungkinkan dua SELECT milik transaksi yang sama melihat waktu berbeda.

### Snapshot Isolation and Repeatable Read

**Konsep dari buku (hlm. 293).** Snapshot isolation memberi transaksi pandangan data dari satu titik logis. Engine biasanya menyimpan beberapa versi record sehingga pembaca lama dapat terus memakai versi yang sesuai sementara penulis membuat versi baru. Nama repeatable read pada produk berbeda perlu diperiksa terhadap perilaku sebenarnya.

**Contoh.** Laporan yang sudah mulai sebelum transfer tetap membaca kedua saldo lama walaupun transfer commit di tengah pembuatan laporan.

Dengan MVCC, perubahan menciptakan versi record baru. Ketika laporan dimulai, engine menentukan transaksi yang hasilnya terlihat dalam snapshot. Jika sebuah row diperbarui kemudian, versi lama harus tetap dapat ditemukan, termasuk jika akses melalui index. Karena itu transaksi baca sangat panjang dapat menghambat pembersihan versi lama. Untuk laporan keuangan, pilih umur snapshot yang mencakup semua SELECT dan ukur dampaknya terhadap retention. Nama isolation level di produk perlu dikonfirmasi melalui semantik dan percobaan dua koneksi.

### Preventing Lost Updates

**Konsep dari buku (hlm. 299).** Lost update terjadi ketika dua transaksi membaca nilai lama yang sama, menghitung perubahan masing-masing, lalu salah satunya menimpa hasil yang lain. Kedua transaksi bisa menerima sukses meski satu perubahan tidak tercermin dalam nilai akhir.

**Contoh.** Dua pembeli mengurangi stok awal 10. Bila kedua handler menghitung di aplikasi lalu menulis angka 9, hanya satu pengurangan yang tersimpan.

Dua handler membaca stok 10. Keduanya menulis 9, padahal dua unit keluar sehingga seharusnya 8. Pilihan pertama adalah satu statement pengurangan yang dieksekusi di database. Pilihan kedua adalah compare-and-set: ubah nilai jika versi masih 17, naikkan versi, dan periksa jumlah row yang cocok. Penulis kedua yang memperoleh nol row harus membaca ulang dan menilai lagi apakah stok masih cukup. Untuk conditional decrement, validasi batas stok bersama perubahan dalam operasi atomic. Lock eksplisit juga dapat dipakai bila semua jalur penulisan mengikuti protokol yang sama.

### Write Skew and Phantoms

**Konsep dari buku (hlm. 303).** **Write skew** terjadi ketika dua transaksi membaca keadaan yang sama, membuat keputusan yang masing-masing sah, lalu menulis ke record berbeda. Setelah kedua commit, suatu aturan yang menghubungkan record-record itu dilanggar. Karena objek yang ditulis berbeda, pemeriksaan yang hanya mencari dua penulis pada row yang sama dapat melewatkannya.

**Phantom** berkaitan dengan *himpunan* hasil pencarian. Transaksi mengambil keputusan berdasarkan semua row yang memenuhi suatu syarat, termasuk kesimpulan bahwa belum ada row seperti itu. Transaksi lain kemudian membuat, menghapus, atau mengubah row sehingga keanggotaan himpunan tersebut berubah. Pada snapshot isolation, SELECT yang diulang dalam snapshot tetap dapat memberi hasil lama yang sama. Bahayanya muncul ketika transaksi memakai hasil lama itu untuk mengizinkan write baru. Sebagian kasus write skew melibatkan phantom, sementara kasus lain cukup melibatkan dua row yang sudah ada.

**Contoh.** **1. Dokter jaga — write skew pada row yang sudah ada.** Aturannya minimal satu dokter tetap bertugas. Dina dan Eko masing-masing membaca dua dokter aktif. Dina menonaktifkan row Dina, Eko menonaktifkan row Eko. Setelah keduanya commit, jumlah dokter aktif nol. Jika berjalan bergiliran, dokter kedua akan membaca jumlah satu dan tetap berjaga.

**2. Reservasi ruangan — write skew yang melibatkan phantom.** Dua transaksi mencari reservasi ruang R antara pukul 10 dan 11. Hasil keduanya kosong. Masing-masing lalu menyisipkan reservasi dengan ID berbeda. Tidak ada row awal yang bisa dikunci lewat hasil SELECT kosong tadi. Yang perlu dilindungi adalah syarat “tidak ada reservasi yang waktunya bertumpang tindih untuk R”. Pilih transaksi serializable yang benar-benar mencakup pemeriksaan dan insert, atau serialkan pemeriksaan melalui row penjaga untuk ruang R. Jika transaksi dibatalkan, ulangi pemeriksaan ketersediaan sebelum mencoba insert lagi.

**Ilustrasi tambahan · Dua dokter membaca snapshot yang sama**

![Dua dokter membaca snapshot yang sama](visual/ch08-1.svg)

Tidak ada baris yang ditulis oleh kedua transaksi. Konfliknya terletak pada keputusan yang bergantung pada himpunan dokter jaga. Invariant itu dapat rusak meski setiap transaksi melihat snapshot yang sah.

**Contoh Java · [OnCallSnapshot.java](java/OnCallSnapshot.java)**

Dua keputusan pertama membaca snapshot awal dan mengubah baris berbeda. Bandingkan dengan urutan serial ketika Bima melihat kondisi sesudah Dina keluar. Program menyimulasikan keputusan secara deterministik. Untuk memverifikasi database sungguhan, jalankan dua transaksi pada isolation level yang hendak diuji.

```java
class OnCallSnapshot {
    record Roster(boolean dina, boolean bima) {}
    public static void main(String[] args) {
        var start = new Roster(true, true);
        boolean dinaLeaves = start.bima();
        boolean bimaLeaves = start.dina();
        var after = new Roster(!dinaLeaves, !bimaLeaves);
        System.out.println("Sesudah dua commit: " + after);
        var afterDina = new Roster(!dinaLeaves, start.bima());
        boolean bimaMayLeaveAfterDina = afterDina.dina();
        var serial = new Roster(false, !bimaMayLeaveAfterDina);
        System.out.println("Jika diproses berurutan: " + serial);
    }
}
```

Dari folder `java/`, jalankan `java OnCallSnapshot.java` dengan JDK 17 atau lebih baru. Hasilnya terlihat di bawah.

```text
Sesudah dua commit: Roster[dina=false, bima=false]
Jika diproses berurutan: Roster[dina=false, bima=true]
```

## Serializability

**Konsep dari buku (hlm. 308).** Serializability menjamin bahwa hasil transaksi yang tumpang tindih sama dengan hasil suatu urutan eksekusi satu per satu. Untuk memeriksa sebuah hasil, coba cari urutan serial yang bisa menghasilkannya.

**Contoh.** Pada dua dokter yang sama-sama keluar jadwal, urutan Dina dahulu dan urutan Eko dahulu sama-sama mengharuskan dokter kedua tetap bertugas. Hasil nol dokter membuktikan riwayat itu tidak serializable.

### Actual Serial Execution

**Konsep dari buku (hlm. 309).** Cara paling langsung memperoleh urutan serial adalah menjalankan satu transaksi lengkap sebelum mengambil transaksi berikutnya. Pendekatan ini praktis bila pekerjaan singkat, data cepat diakses, dan transaksi tidak menunggu pengguna atau jaringan terlalu lama.

**Contoh.** Prosedur pemesanan menerima semua parameter sekaligus, memeriksa slot, lalu langsung mencatat reservasi.

Jika transaksi singkat dikirim sebagai prosedur lengkap, satu executor dapat menyelesaikan transaksi sebelum mengambil berikutnya. Waktu pulang-pergi untuk meminta input pengguna di tengah transaksi akan membuat semua pekerjaan lain menunggu. Pisahkan pengumpulan input dari eksekusi atomik. Bila workload terbagi menurut toko, serial execution per shard membantu paralelisme, tetapi transfer lintas toko kembali memerlukan koordinasi.

### Two-Phase Locking

**Konsep dari buku (hlm. 313).** Two-phase locking mengatur hak baca dan tulis memakai lock. Beberapa pembaca dapat berbagi lock, sedangkan perubahan membutuhkan hak eksklusif. Lock pada rentang juga dapat melindungi calon record yang belum ada.

**Contoh.** Pembaca yang masih memegang lock atas rentang reservasi dapat membuat penulis reservasi baru harus menunggu.

T1 membaca stok dengan shared lock. T2 ingin menulis stok yang sama dan menunggu exclusive lock. Sekarang bayangkan T1 juga menunggu resource yang sudah dikunci T2. Siklus tunggu menyebabkan deadlock. Engine dapat memilih korban, abort, lalu aplikasi melakukan retry. Penguncian predikat atau pendekatan index-range memperluas perlindungan ke row yang belum ada. Harga jaminan ini tampak pada p99 ketika transaksi panjang menahan banyak penunggu.

### Serializable Snapshot Isolation

**Konsep dari buku (hlm. 317).** Serializable snapshot isolation menjalankan transaksi secara optimistis di atas snapshot. Engine melacak hubungan antara pembacaan dan penulisan concurrent, kemudian membatalkan percobaan yang dapat menghasilkan keputusan yang tidak bisa diurutkan secara serial.

**Contoh.** Dalam kasus dokter, pembacaan Dina bergantung pada row Eko dan pembacaan Eko bergantung pada row Dina. Dependency silang inilah yang penting meski mereka menulis row berbeda.

SSI memulai pembaca dari snapshot, lalu mengingat hubungan ketika suatu transaksi membaca keadaan yang kemudian diubah penulis concurrent. Pada kasus dua dokter, keputusan masing-masing bergantung pada row yang diubah pihak lain. Engine mencari pola dependency yang berbahaya dan dapat membatalkan salah satu transaksi. Pendekatan optimistis menguntungkan saat konflik jarang. Pada satu jadwal sangat populer, banyak percobaan yang bekerja lalu abort bisa lebih mahal dari antrean eksplisit per jadwal.

## Distributed Transactions

**Konsep dari buku (hlm. 323).** Transaksi terdistribusi mempunyai peserta pada lebih dari satu node atau sistem. Agar atomicity berlaku untuk keseluruhan operasi, semua peserta harus sampai pada keputusan akhir yang sama, termasuk setelah crash.

**Contoh.** Pembelian yang mengubah stok pada shard A dan order pada shard B tidak boleh berakhir dengan satu peserta commit permanen dan peserta lain abort.

### Two-Phase Commit

**Konsep dari buku (hlm. 324).** Two-phase commit membagi keputusan menjadi tahap persiapan dan tahap keputusan. Peserta yang menjawab prepared berjanji dapat mengikuti keputusan akhir setelah restart. Coordinator hanya boleh memilih commit bila semua peserta yang diperlukan siap.

**Contoh.** Jika P sudah menerima commit tetapi Q kehilangan koneksi, Q tidak bisa memutuskan abort sendiri ketika timeout.

**Telusuri log.** P dan Q membalas prepared setelah mencatat janji durable. Coordinator mencatat COMMIT, mengirim keputusan ke P, lalu crash sebelum Q menerimanya. P boleh menampilkan hasil commit. Q tidak boleh memutuskan abort hanya karena timer habis. Saat coordinator pulih, keputusan yang telah dicatat dikirim ulang. Hilangnya log coordinator berbeda dari restart biasa karena bukti keputusan bisa ikut hilang. Three-phase commit menambah tahap dengan asumsi timing tertentu. Dalam jaringan dengan delay tak berbatas, timeout tetap tidak membuktikan peserta lain gagal.

**Ilustrasi tambahan · Mengapa peserta yang sudah siap bisa menunggu**

![Mengapa peserta yang sudah siap bisa menunggu](visual/ch08-2.svg)

Setelah memilih siap, B harus menghormati keputusan global. Jika pesan keputusan terlambat, B tidak dapat menyimpulkan abort hanya dari timeout.

### Distributed Transactions Across Different Systems

**Konsep dari buku (hlm. 328).** Transaksi antarproduk membutuhkan protokol bersama, identitas transaksi yang dikenali semua peserta, serta informasi recovery yang tetap tersedia. Kerumitan operasi meningkat ketika setiap produk memiliki pengelola dan siklus pemulihan berbeda.

**Contoh.** Broker dan database yang mendukung XA dapat mengaitkan acknowledgment pesan dengan perubahan row melalui satu transaction manager.

Dengan XA, transaction manager berkoordinasi dengan resource manager melalui protokol bersama. Contohnya pembaruan database dan acknowledgment pesan pada broker yang sama-sama mendukung transaksi itu. Peserta prepared dapat menahan lock ketika coordinator tidak tersedia. Periksa bagaimana tim menemukan transaksi in-doubt, siapa menyimpan keputusan durable, dan apakah recovery tetap bekerja sesudah salah satu sistem diganti. Untuk gateway email atau pembayaran yang tidak ikut protokol, gunakan identitas operasi dan proses rekonsiliasi di batas tersebut.

### Database-Internal Distributed Transactions

**Konsep dari buku (hlm. 333).** Pada transaksi internal database terdistribusi, satu produk mengendalikan protokol antarpeserta, replikasi, dan pemulihan. Atomic commit menyatukan keputusan antar-shard, sementara replikasi menjaga keputusan masing-masing shard tetap tersedia setelah node gagal.

**Contoh.** Untuk transfer antardua shard yang masing-masing memiliki tiga replica, enam mesin menyimpan data tetapi hanya ada dua kelompok shard yang harus sepakat atas hasil transaksi.

### Exactly-Once Message Processing Revisited

**Konsep dari buku (hlm. 334).** Exactly-once processing membahas efek yang terlihat pada hasil akhir. Consumer yang crash mungkin harus menerima pesan yang sama lagi. Efek ganda dapat dicegah jika pencatatan pesan selesai dan perubahan datanya commit bersama, atau jika tujuan mengenali pengulangan operasi.

**Contoh.** Setelah transaksi penagihan P commit tetapi acknowledgment ke broker hilang, consumer menerima P lagi. Jika database menyimpan P sebagai ID unik bersama debit, percobaan kedua dapat mengembalikan hasil sebelumnya.

## Summary

**Isi buku, hlm. 335–337.** Transaksi memberi aplikasi satu batas keberhasilan atau pembatalan untuk pekerjaan yang dapat rusak akibat crash atau concurrency. Semakin banyak record dan representasi turunan yang harus selaras, semakin besar manfaat batas tersebut. Aplikasi perlu membedakan abort yang dapat dicoba ulang dari kesalahan permanen.

Read committed mencegah pembacaan data belum committed. Hampir semua implementasi transaksi juga mencegah penimpaan write yang masih belum committed. Read skew masih dapat terjadi bila beberapa pembacaan melihat waktu berbeda. Snapshot isolation memberi pandangan tetap, biasanya melalui MVCC. Ia menghindari perubahan hasil pencarian di dalam snapshot, tetapi keputusan menulis berdasarkan predikat tersebut masih dapat terlibat dalam write skew. Pencegahan lost update pada snapshot bergantung pada implementasi atau perlindungan eksplisit. Dengan serializability, hasil seluruh transaksi setara dengan suatu urutan serial.

Tiga keluarga implementasi serializable menempatkan biaya di tempat berbeda. Eksekusi serial membatasi concurrency pekerjaan yang saling terkait. Two-phase locking mengatur akses dengan lock serta dapat membuat peserta saling menunggu. Serializable snapshot isolation mengamati dependency dan membatalkan percobaan yang berpotensi melanggar urutan serial.

Untuk transaksi yang menjangkau beberapa peserta, atomic commit memastikan mereka mengambil keputusan akhir yang sama. Pada two-phase commit, peserta yang sudah prepared dapat tertahan bila keputusan coordinator belum diketahui. Keterlibatan semua komponen dan kemampuan recovery menentukan apakah sebuah alur pemrosesan pesan memperoleh efek tepat satu kali.

## Ilustrasi tambahan — Bedah kasus — Dua transaksi sukses, satu aturan bisnis rusak

Snapshot menjaga pandangan tiap transaksi. Aturan yang melibatkan beberapa baris tetap perlu perlindungan terhadap write skew.

**Penjelasan tambahan untuk hlm. 293–323.** Jadwal malam mensyaratkan sedikitnya satu dokter siaga. Ada dua row aktif, Dina dan Eko. Masing-masing handler menjalankan SELECT COUNT, kemudian menonaktifkan row miliknya jika jumlah dokter lebih dari satu. Kodenya benar bila dipanggil bergantian. Coba jalankan keduanya pada snapshot isolation.

```text
waktu    transaksi Dina                  transaksi Eko
1        baca {Dina, Eko}: jumlah 2
2                                        baca {Dina, Eko}: jumlah 2
3        tulis Dina = off
4                                        tulis Eko = off
5        commit                          commit
hasil    jumlah dokter aktif = 0
```

Kedua pembacaan konsisten dengan snapshot masing-masing. Tidak ada row yang ditulis oleh kedua transaksi, sehingga pemeriksaan benturan write atas row yang sama dapat meloloskan keduanya. Namun dalam urutan serial mana pun, transaksi kedua seharusnya membaca jumlah satu dan menolak permintaan. Kontradiksi dengan *semua* urutan serial menunjukkan write skew. Lost update memiliki jejak berbeda, yaitu dua penulis menimpa nilai pada objek yang sama.

**Dua perbaikan dengan biaya berbeda.** Pada isolation serializable, jalankan pengecekan dan perubahan dalam transaksi yang sama. Engine dapat menunggu atau membatalkan transaksi untuk mencegah riwayat di atas. Handler harus mengulang keseluruhan transaksi setelah serialization failure, termasuk SELECT. Mengulang UPDATE saja menggunakan keputusan lama. Alternatifnya, buat satu row penjaga per jadwal, kunci row itu terlebih dahulu dan periksa keadaan terbaru menggunakan semantik baca yang sesuai dengan engine. Semua jalur modifikasi harus mengikuti protokol yang sama. Row penjaga memudahkan penalaran namun membuat semua perubahan satu jadwal mengantre.

**Mengapa dua fase punya dua nama?** Two-phase locking mengatur kapan transaksi mengambil dan melepas lock demi isolasi. Two-phase commit mengatur keputusan commit atau abort lintas peserta. Jika satu peserta sudah menjawab *prepared*, ia harus mampu melaksanakan keputusan akhir setelah restart. Saat coordinator menghilang, peserta tidak dapat menyimpulkan abort hanya dari timeout karena peserta lain mungkin sudah menerima commit. Sebuah sistem dapat menggunakan kedua protokol untuk dua masalah yang berbeda.

**Latihan keputusan.** Di mana meletakkan pengiriman SMS setelah dokter keluar jadwal? **Pembahasan.** Mengirim di dalam callback transaksi yang dapat diulang dapat mengirim SMS dua kali, bahkan untuk percobaan yang akhirnya abort. Simpan intent pengiriman bersama commit bisnis, lalu proses terpisah dengan identitas stabil dan kebijakan deduplikasi.

### Key takeaways

- Transaksi mengelompokkan operasi menjadi unit dengan jaminan tertentu.
- Serializability mensyaratkan hasil setara dengan suatu urutan transaksi serial.
- Jika update database dan pencatatan konsumsi pesan dapat commit bersama, crash tidak meninggalkan salah satunya saja.

**Perspektif praktis.** Tuliskan invariant jadwal dokter sebelum memilih isolation level. Uji dua transaksi paralel yang mengubah row berbeda tetapi membaca himpunan dokter yang sama.

### Active recall

1. Mengapa snapshot saja bisa gagal menjaga jadwal?
2. Kapan peserta two-phase commit harus menunggu?

### Jawaban singkat

1. Kedua transaksi bisa lolos validasi pada snapshot masing-masing.
2. Setelah menjanjikan commit ketika keputusan akhir belum diketahui.

## References

Daftar pustaka pada akhir PDF memuat rujukan asli untuk pendalaman.
