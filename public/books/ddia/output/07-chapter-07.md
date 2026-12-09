---
title: "7. Sharding"
---

# 7. Sharding

Sumber: 7Designing Data-Intensive Applications.pdf. Rujukan di bawah memakai halaman cetak.

Contoh disampaikan dengan redaksi sendiri. Angka dan nama dalam simulasi digunakan untuk memperjelas mekanisme.

## Overview

**Konsep dari buku (hlm. 251).** Sharding membagi sebuah dataset menjadi beberapa bagian dengan pemilik yang jelas. Kapasitas meningkat bila data dan pekerjaan dapat dibagi ke mesin berbeda. Karena itu pilihan key harus mempertimbangkan cara aplikasi mencari dan mengubah data.

**Contoh.** Dalam katalog konser, membagi daftar konser secara merata belum tentu membagi trafik penjualan secara merata.

## Pros and Cons of Sharding

**Konsep dari buku (hlm. 253).** Setiap shard menangani sebagian data dan permintaan. Manfaatnya muncul ketika pekerjaan dapat diselesaikan secara lokal. Operasi yang melibatkan beberapa shard perlu mengumpulkan hasil atau mengoordinasikan perubahan.

**Contoh.** Database 900 GB dapat dibagi menjadi beberapa shard agar tiap bagian muat di satu mesin. Berikut cara menghitungnya.

**Contoh kapasitas.** Dataset berukuran 900 GB dan satu node menyediakan ruang aman 400 GB setelah menyisihkan ruang pemulihan. Tiga salinan penuh tetap memerlukan 900 GB pada setiap node. Tiga shard yang sama besar memerlukan sekitar 300 GB per shard sebelum overhead. Jika setiap shard diberi dua replica, ada enam salinan *shard* untuk ditempatkan. Sekarang pisahkan dua pertanyaan saat review: apakah data muat saat sehat, dan apakah mesin yang tersisa sanggup menanggung trafik saat satu node mati?

## Sharding for Multitenancy

**Konsep dari buku (hlm. 254).** Multitenancy berarti satu layanan menangani beberapa pelanggan organisasi. Tenant ID dapat menjadi dasar pembagian jika sebagian besar query dan perubahan hanya menyangkut satu organisasi. Ukuran tenant yang berbeda membuat beban antar-shard perlu diperiksa.

**Contoh.** Riwayat kunjungan sebuah klinik cocok ditempatkan bersama. Laporan seluruh klinik mempunyai pola akses berbeda.

Satu klinik memiliki ribuan pasien. Bila query paling sering adalah daftar kunjungan sebuah klinik, tenant ID memberi locality yang baik. Namun laporan nasional harus membaca banyak shard. Bila satu jaringan klinik tumbuh sepuluh kali lebih besar, pertimbangkan membagi tenant tersebut menurut cabang. Sebelum migrasi, cari operasi yang mengasumsikan transaksi satu tenant selalu lokal, misalnya pemindahan jadwal antar-cabang. Memindahkan data tanpa mengubah asumsi kode itu dapat mengubah kegagalan sederhana menjadi commit parsial.

## Sharding of Key-Value Data

**Konsep dari buku (hlm. 255).** Pada penyimpanan key-value, aturan pemetaan menentukan shard yang menyimpan suatu key. Key gabungan dapat memakai satu bagian untuk memilih shard dan bagian lain untuk mengurutkan record di dalamnya.

**Contoh.** Dengan key toko dan waktu, aplikasi dapat langsung menuju satu toko sebelum membaca transaksi bulan Mei.

**Kunci gabungan.** Simpan transaksi dengan partition key toko dan sort key waktu. Permintaan “transaksi toko T selama Mei” memilih shard T lalu memindai rentang waktu lokal. Permintaan “semua transaksi bulan Mei” kehilangan keuntungan pertama karena toko tidak diketahui. Saat memilih schema, tulis dua query paling penting beserta parameter yang benar-benar dimiliki client sebelum query dimulai.

### Sharding by Key Range

**Konsep dari buku (hlm. 256).** Pada key-range sharding, satu shard memiliki interval key yang berurutan. Ini memudahkan pembacaan rentang, tetapi penulisan yang selalu bergerak ke ujung urutan bisa terkumpul pada shard terakhir.

**Contoh.** Pada contoh sensor dalam buku, data diurutkan menurut waktu. Membaca pengukuran satu jam mudah, tetapi semua sensor menulis ke rentang waktu terbaru. Menambahkan ID sensor sebagai awalan membagi trafik dengan konsekuensi query lintas sensor perlu digabungkan.

**Ikuti satu pencarian.** Misalkan batas shard adalah tanggal 1 April dan 1 Juli. Query 10–20 Mei membaca satu shard. Query 29 Juni–2 Juli membaca dua shard dan menggabungkan hasil menurut waktu. Pemecahan rentang Mei di tengah bulan mengurangi ukuran shard. Namun bila semua write baru masuk pada detik terkini, hanya ujung rentang terakhir yang sibuk. Pisahkan metrik ukuran dalam byte dan write per detik sebelum memilih titik split.

### Sharding by Hash of Key

**Konsep dari buku (hlm. 258).** Hash mengubah key menjadi angka yang menentukan shard. Key berdekatan bisa jatuh di mesin berbeda sehingga distribusi sering lebih merata, tetapi urutan asli tidak lagi bisa dipakai untuk satu scan rentang.

**Contoh.** Nama yang dimulai huruf A dapat tersebar di seluruh cluster. Sebaliknya, pencarian satu nama lengkap bisa langsung menghitung shard tujuannya.

**Mengapa tidak langsung memakai hash modulo jumlah server?** Untuk nilai hash 14, hasil modulo 3 adalah 2, sedangkan modulo 4 adalah 2 juga. Untuk hash 11, hasil berubah dari 2 menjadi 3. Ketika pembagi berubah, banyak key berpindah sekaligus. Alternatifnya, buat 128 shard logis yang dipetakan ke tiga server. Saat server keempat masuk, pindahkan sebagian shard berikut datanya dan perbarui peta pemilik. Client masih menghitung shard dari ruang 128 yang sama. Pada consistent hashing, node atau token memiliki interval dalam ruang hash. Perubahan pemilik memengaruhi interval tertentu. Distribusi perlu diukur karena interval berukuran sama belum tentu menerima trafik sama.

### Skewed Workloads and Relieving Hot Spots

**Konsep dari buku (hlm. 263).** Skew berarti beban terbagi tidak merata. Hot spot terjadi saat satu bagian menerima pekerjaan jauh lebih banyak daripada bagian lain. Hash yang merata untuk banyak key tetap mengirim setiap akses ke satu key tertentu ke lokasi yang sama.

**Contoh.** Seperti contoh unggahan selebritas dalam buku, satu post dapat menarik jutaan interaksi. Memecah counter menjadi beberapa bagian membagi write, tetapi pembaca harus menjumlahkan bagian itu untuk mengetahui total.

**Ilustrasi tambahan · Memecah penghitung acara populer**

![Memecah penghitung acara populer](visual/ch07-1.svg)

Suffix membagi pekerjaan tulis untuk satu konser. Pembaca perlu menjumlahkan semua bagian dan mempertimbangkan apakah angka dari tiap bagian diambil pada titik waktu yang sama.

**Contoh Java · [SplitCounter.java](java/SplitCounter.java)**

ID klik memilih salah satu dari tiga penghitung untuk konser yang sama. Tujuh klik dipakai agar pembagian mudah diperiksa. Dalam cluster, tiap bagian dapat disimpan di shard berbeda. Pengiriman ulang klik tetap perlu ditangani jika total harus persis.

```java
import java.util.*;

class SplitCounter {
    public static void main(String[] args) {
        int[] parts = new int[3];
        for (int clickId : new int[]{10, 11, 12, 13, 14, 15, 16}) {
            int bucket = Math.floorMod(clickId, parts.length);
            parts[bucket]++;
        }
        System.out.println("Bagian: " + Arrays.toString(parts));
        System.out.println("Klik konser: " + Arrays.stream(parts).sum());
    }
}
```

Dari folder `java/`, jalankan `java SplitCounter.java` dengan JDK 17 atau lebih baru. Hasilnya terlihat di bawah.

```text
Bagian: [2, 3, 2]
Klik konser: 7
```

### Operations: Automatic Versus Manual Rebalancing

**Konsep dari buku (hlm. 264).** Rebalancing memindahkan kepemilikan shard saat anggota atau beban cluster berubah. Penyalinan ini memakai resource yang juga dibutuhkan pengguna. Otomasi perlu membedakan kekurangan kapasitas yang menetap dari gangguan sementara.

**Contoh.** Node yang lambat dapat dianggap gagal. Memindahkan seluruh datanya saat disk sudah sibuk justru memperpanjang gangguan.

Rebalancing sendiri memakai bandwidth dan I/O. Misalkan node lambat karena compaction. Jika otomasi sekaligus memindahkan tiga shard dari node itu, penyalinan harus membaca disk yang sedang sibuk. Sinyal overload bisa makin buruk dan memicu migrasi tambahan. Batas migrasi serentak, rate limit, dan ambang pembatalan menjadikan tindakan otomatis dapat dikendalikan. Peta kepemilikan juga harus dapat dipulihkan setelah restart di tengah migrasi.

## Request Routing

**Konsep dari buku (hlm. 265).** Request routing adalah proses menemukan pemilik shard dan menyampaikan operasi kepadanya. Karena pemilik bisa berubah, sistem membutuhkan peta penempatan yang dapat diperbarui dan cara menghadapi peta lama.

**Contoh.** Client mengirim permintaan untuk shard 12 ke A sesudah shard itu pindah ke B. Penerima harus dapat mengarahkan client atau mengembalikan informasi agar permintaan diulang dengan benar.

**Tiga lintasan.** Client dapat menghitung tujuan sendiri dari metadata, mengirim ke router yang mengetahui peta, atau menghubungi node mana pun yang lalu meneruskan request. Yang pertama menghemat satu hop tetapi membuat refresh metadata menjadi urusan setiap client. Router memusatkan pengetahuan itu dengan ongkos tambahan pada jalur request. Dalam semua pilihan, uji client yang masih percaya shard 12 berada di A sesudah dipindahkan ke B.

## Sharding and Secondary Indexes

**Konsep dari buku (hlm. 268).** Secondary index membantu menemukan record memakai atribut selain key utamanya. Dalam database yang terbagi, tim harus memilih apakah index mengikuti lokasi record atau dibagi menurut nilai atribut pencarian.

**Contoh.** Iklan mobil disimpan berdasarkan ID, tetapi pengguna mencari mobil merah. Lokasi daftar ID untuk warna merah menentukan biaya pencarian dan update.

### Local Secondary Indexes

**Konsep dari buku (hlm. 268).** Pada index lokal, setiap shard menyimpan daftar kecocokan hanya untuk record miliknya. Write dapat memperbarui record dan index pada shard yang sama. Query tanpa shard key perlu menggabungkan jawaban seluruh shard yang mungkin memiliki hasil.

**Contoh.** Shard A memiliki mobil merah 11, shard B memiliki mobil merah 52. Pencarian merah yang hanya memeriksa A melewatkan mobil 52.

### Global Secondary Indexes

**Konsep dari buku (hlm. 270).** Pada index global, entri dibagi berdasarkan nilai yang dicari. Semua ID untuk satu nilai dapat ditemukan pada shard index yang sesuai. Memperbarui atribut dapat menyentuh shard data serta shard index yang berbeda.

**Contoh.** Saat mobil 11 berubah dari merah menjadi biru, keluarkan ID itu dari daftar merah dan masukkan ke daftar biru. Bila pemutakhiran tertunda, pembaca bisa memperoleh daftar yang belum sesuai dengan record utama.

Misalkan pencarian “kota Bandung” menemukan 80 ID konser dari satu shard index. Jika API hanya merespons ID, lookup sudah selesai. Jika UI meminta stok, harga, dan nama penyelenggara, 80 record utama mungkin tersebar di beberapa shard. Ukur biaya pengambilan detail juga. Untuk index asynchronous, pembaruan kota bahkan dapat tiba sesudah pencarian berikutnya. Buat keputusan eksplisit mengenai toleransi hasil usang untuk pencarian dibandingkan keputusan final checkout.

**Ilustrasi tambahan · Rute tulis dan baca pada indeks global**

![Rute tulis dan baca pada indeks global](visual/ch07-2.svg)

Pencarian warna langsung menuju partisi indeks yang tepat. Bila data dan indeks diperbarui asinkron, produk baru bisa sudah tersimpan tetapi belum muncul dalam pencarian.

## Summary

**Isi buku, hlm. 271–272.** Sharding memungkinkan dataset dan pekerjaan pemrosesannya dibagi ketika satu mesin mencapai batas. Hasilnya bergantung pada distribusi beban, kemampuan menghindari hot spot, dan cara memindahkan kepemilikan ketika kapasitas berubah.

Key range mempertahankan urutan sehingga scan rentang murah. Rentang yang tumbuh dapat dipecah, tetapi key yang berdekatan dan terus ramai dapat memusatkan trafik. Hash menyebarkan key berbeda dengan mengorbankan urutan asli. Shard logis dapat disiapkan lebih dahulu lalu dipindahkan antarnode, atau interval hash dipecah. Kunci gabungan memungkinkan sistem memilih shard dengan satu bagian key dan menjaga urutan lokal memakai bagian berikutnya.

Routing menghubungkan request dengan pemilik shard, sering dengan bantuan metadata koordinasi. Secondary index lokal mengikuti penempatan record sehingga write tetap lokal dan pencarian tersebar. Global index menempatkan entri berdasarkan nilai yang dicari sehingga postings list dapat dibaca secara terarah, meski record hasilnya mungkin tersebar. Kemandirian shard mendukung scaling sekaligus menimbulkan persoalan baru ketika sebagian write lintas shard berhasil dan sebagian gagal.

## Ilustrasi tambahan — Bedah kasus — Satu konser menghabiskan kapasitas satu shard

Beban sebuah shard ditentukan oleh jumlah pekerjaan yang menuju ke sana.

**Penjelasan tambahan untuk hlm. 253–270.** Platform tiket melayani banyak konser. Hampir semua query checkout membawa ID konser sehingga menempatkan satu konser pada satu shard memudahkan transaksi lokal. Ketika konser populer mulai dijual, delapan shard tersedia tetapi antrean write tumbuh hanya pada satu shard. Rata-rata CPU seluruh cluster bisa terlihat rendah.

```text
hash(concert_id)        konser K → shard 3 → seluruh kursi K
hash(concert_id, blok)  K/A → shard 3    K/B → shard 6
                        K/C → shard 1    K/D → shard 4
```

Memindahkan K dari shard 3 ke shard 5 mengubah *lokasi* antrean. Memecah K menurut blok mengubah *unit kerja*. Jika satu pesanan selalu memilih kursi di blok yang sama, pengecekan ketersediaan dan pemesanan tetap bisa dilakukan di satu shard. Jika pesanan harus memperoleh empat kursi di dua blok secara all-or-nothing, tim baru saja menciptakan transaksi lintas shard. Minta product owner menetapkan apa yang boleh terjadi bila hanya separuh kursi tersedia.

**Hitung biaya baca.** Misalkan katalog mengizinkan pencarian semua konser berdasarkan kota. Dengan delapan local secondary index, satu pencarian mungkin mengirim delapan request paralel. Waktu pengguna ditentukan oleh respons terakhir yang dibutuhkan. Global index pada kota memperkecil fan-out pencarian. Ketika penyelenggara mengganti kota, data utama dan entri index kini bisa berada pada mesin berbeda. Jika index diperbarui asynchronous, pencarian kota lama dapat sementara menampilkan konser itu. Checkout tetap perlu memvalidasi record otoritatif.

**Saat memindahkan shard.** Petakan pemilik lama dan baru, salin data, kejar write yang masuk selama penyalinan, lalu pindahkan hak menerima write. Client dengan cache routing lama bisa datang sesudah perpindahan. Rancang redirect atau retry dengan versi routing dan ID operasi stabil. Jika kedua pemilik sama-sama menerima pemesanan independen, salinan lengkap di awal migrasi tidak melindungi kursi dari penjualan ganda.

**Latihan keputusan.** Grafik apa yang membedakan kekurangan kapasitas total dari satu hot key? **Pembahasan.** Bandingkan antrean, throughput dan p99 antar-shard, lalu pecah shard terpadat menurut key. Jika satu key mendominasi, menambah node membantu hanya bila pekerjaan untuk key tersebut bisa dibagi.

### Key takeaways

- Sharding membagi kepemilikan data sehingga kapasitas dan throughput dapat bertambah.
- Hash tidak membagi satu hot key.
- Global index membagi entri berdasarkan term pencarian.

**Perspektif praktis.** Untuk sistem tiket konser, hash ID konser tetap mengarahkan semua pembelian konser populer ke satu shard. Pisahkan inventori ke kelompok kursi jika aturan pemesanan mengizinkan.

### Active recall

1. Mengapa hash tidak menyelesaikan hot key?
2. Apa biaya local secondary index bagi pembaca?

### Jawaban singkat

1. Semua request untuk key identik memilih shard sama.
2. Query tanpa shard key perlu menggabungkan jawaban beberapa shard.

## References

Daftar pustaka pada akhir PDF memuat rujukan asli untuk pendalaman.
