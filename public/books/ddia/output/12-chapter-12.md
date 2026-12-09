---
title: "12. Stream Processing"
---

# 12. Stream Processing

Sumber: 12Designing Data-Intensive Applications.pdf. Rujukan di bawah memakai halaman cetak.

## Overview

Bagaimana mempertahankan hasil ketika input terus datang, terlambat, atau harus diputar ulang?

**Konsep dari buku.** Sebuah stream tidak memiliki “baris terakhir” yang dapat dipakai untuk menunggu jawaban final. Hasil dibangun sedikit demi sedikit. Untuk menjawab “berapa penjualan per menit?”, sistem harus menentukan menit berdasarkan jam siapa, kapan hasil cukup lengkap untuk ditampilkan, dan apa yang terjadi saat transaksi lama baru dikirim.

## Transmitting Event Streams

**Konsep dari buku (hlm. 488).** Event merekam sesuatu yang sudah terjadi. Stream mengirim rangkaian event yang terus bertambah sehingga consumer dapat memperbarui hasil secara inkremental.

**Ilustrasi tambahan.** Ketika kasir mencatat pembayaran, produsen menerbitkan event dengan ID penjualan. Broker menampungnya sampai layanan laporan siap membaca. Pisahkan waktu kejadian, waktu dipublikasikan, dan waktu diproses. Jika produsen terputus dari jaringan, broker yang kosong sekalipun belum membuktikan semua pembayaran sudah tercatat.

### Messaging Systems

**Konsep dari buku (hlm. 489).** Broker memisahkan producer dari consumer. Buffer membantu menghadapi perbedaan kecepatan, tetapi backlog dapat tumbuh melampaui kapasitas atau batas retensi. Acknowledgment memengaruhi risiko hilang dan duplikasi.

**Contoh dari buku.** Pada *load balancing*, hanya satu anggota grup yang perlu mengerjakan setiap tugas. Pada *fan-out*, setiap pelanggan logis memerlukan salinan. Keduanya bisa digabung. Sistem gudang membutuhkan semua pesanan, tetapi dua worker di dalam gudang dapat membagi pekerjaan. Acknowledgment adalah bukti penyelesaian yang diketahui broker. Bila proses mati sebelum ack, pengiriman ulang mungkin terjadi setelah efek pertama sudah terlihat.

![Load balancing dan fan-out](visual/12-1.svg)

**Adaptasi Figure 12-1.** Load balancing dan fan-out. Grup gudang membagi m1 dan m2 antardua worker. Grup laporan secara independen menerima keduanya.

![Pengiriman ulang setelah crash](visual/12-2.svg)

**Adaptasi Figure 12-2.** Pengiriman ulang setelah crash. Dari sisi broker, m3 belum diakui. Dari sisi aplikasi, efek m3 mungkin sudah terjadi.

### Log-Based Message Brokers

**Konsep dari buku (hlm. 495).** Log menyimpan urutan record per partition. Offset menunjukkan posisi consumer dan memungkinkan replay selama record masih disimpan. Mengurutkan event untuk satu key membatasi paralelisme key tersebut.

**Contoh dari buku.** Tiap partisi menyerupai file yang terus ditambahi. Posisi record disebut offset. Dua grup dapat membaca file pada kecepatan berbeda. Jika grup laporan tertinggal, grup pemenuhan pesanan tetap maju. Retensi menentukan berapa lama posisi lama dapat dibaca kembali. Urutan yang dijamin dalam satu partisi tidak dengan sendirinya mengurutkan dua kejadian pada partisi berbeda.

![Log berpartisi](visual/12-3.svg)

**Adaptasi Figure 12-3.** Log berpartisi. Offset 1 pada partisi 0 dan offset 1 pada partisi 1 adalah dua posisi berbeda. Posisi grup yang lambat tidak menahan posisi grup lain.

## Databases and Streams

**Konsep dari buku (hlm. 500).** Database memiliki state saat ini, sedangkan stream dapat menyatakan perubahan yang membentuk state tersebut. Menghubungkannya membantu memelihara beberapa representasi data.

**Ilustrasi tambahan.** Database menjawab “berapa stok sekarang?”, sedangkan log dapat menjawab “perubahan apa yang membawa stok ke angka ini?”. Jika stok awal 10, penjualan 2 dan retur 1 menghasilkan 9. Jika yang tersimpan hanya angka 9, alasan perubahan tidak dapat dipulihkan dari angka itu saja.

### Keeping Systems in Sync

**Konsep dari buku (hlm. 501).** Dual write ke database dan index rentan jika salah satu berhasil dan yang lain gagal. Dua penulis concurrent juga dapat membuat kedua sistem menerapkan update dalam urutan berbeda.

**Contoh dari buku.** Dua permintaan menulis nilai A dan B untuk item yang sama. Database menerima A lalu B, tetapi jaringan mengantarkan pembaruan ke indeks dalam urutan B lalu A. Semua panggilan bisa sukses. Database tetap berakhir pada B dan indeks pada A. Retry terhadap kegagalan saja tidak menemukan penyimpangan ini.

![Dual write](visual/12-4.svg)

**Adaptasi Figure 12-4.** Dual write. Dua permintaan yang sama berakhir dengan dua nilai akhir berbeda karena urutan kedatangan di setiap tujuan berbeda.

### Change Data Capture

**Konsep dari buku (hlm. 503).** CDC mengambil perubahan dari log database dan menyebarkannya ke consumer. Snapshot awal harus dipasangkan dengan posisi log agar transisi ke perubahan live tidak meninggalkan celah.

**Contoh dari buku.** Database memutuskan urutan commit sekali, kemudian consumer membaca urutan itu untuk memelihara indeks atau cache. Untuk memulai dari tabel besar, ambil snapshot konsisten yang terkait posisi log tertentu. Terapkan perubahan setelah posisi itu. Celah di antara snapshot dan log dapat menghilangkan satu perubahan walau proses selanjutnya sehat.

![CDC](visual/12-5.svg)

**Adaptasi Figure 12-5.** CDC. Semua perubahan untuk X mengikuti urutan commit database. Consumer boleh tertinggal, lalu mengejar log dari posisinya.

### State, Streams, and Immutability

**Konsep dari buku (hlm. 508).** State dapat diperoleh dengan melipat event secara berurutan. Log menjaga sejarah dan memungkinkan projection baru, tetapi retensi data serta penghapusan informasi pribadi memerlukan keputusan eksplisit.

**Contoh dari buku.** Dalam log nilai terkini per video, dua record K=3 lalu K=8 berarti pemutaran terakhir yang diketahui berjumlah 8. Log compaction boleh membuang nilai lama untuk membangun state terkini. Jika record sebenarnya berupa tambahan +3 lalu +8, membuang +3 akan merusak hasil. Pada event sourcing, kejadian bisnis juga membawa maksud, misalnya pembatalan reservasi. CDC atas tabel mungkin hanya memperlihatkan perubahan kolom status.

![Log compaction](visual/12-6.svg)

**Adaptasi Figure 12-6.** Log compaction. K=3 hilang dari riwayat yang dipadatkan, tetapi pembaca tetap bisa membangun state akhir J=5 dan K=8. Offset lama tidak diberi nomor baru.

![Hubungan event dengan state](visual/12-7.svg)

**Adaptasi Figure 12-7.** Hubungan event dengan state. Dari nol, tambah empat lalu kurangi satu menghasilkan tiga. Keadaan akhir saja tidak mengungkap dua kejadian pembentuknya.

## Processing Streams

**Konsep dari buku (hlm. 513).** Stream processor menjaga state ketika query membutuhkan riwayat, misalnya hitungan per pelanggan. Berbeda dari batch terbatas, hasil dapat terus berubah saat event baru tiba.

**Ilustrasi tambahan.** Hitungan kumulatif hanya membutuhkan satu penghitung per toko. Pertanyaan “berapa pembeli unik selama 30 menit terakhir?” membutuhkan identitas atau ringkasan pembeli serta aturan kedaluwarsa. State operator adalah informasi masa lalu yang harus tetap tersedia agar event berikutnya bisa diproses dengan benar.

### Uses of Stream Processing

**Konsep dari buku (hlm. 514).** Pola pemakaian meliputi alert berbasis aturan, agregasi realtime dan pemeliharaan materialized view. Tentukan apakah output berupa notifikasi sekali kirim atau nilai yang terus diperbarui.

**Contoh, mengikuti tiga kegunaan buku.** Pencocokan pola mencari rangkaian kejadian, misalnya beberapa percobaan bayar gagal diikuti perubahan alamat. Analitik menghitung statistik per interval. Materialized view memelihara hasil query agar cepat dibaca. Perbedaan output penting saat replay. Menghitung ulang angka aman jika hasil lama diganti, sedangkan mengirim ulang peringatan yang sama dapat membingungkan operator.

### Reasoning About Time

**Konsep dari buku (hlm. 518).** Event time adalah waktu kejadian, processing time adalah waktu pengolahan. Event terlambat dapat mengubah hasil window. Watermark memperkirakan kemajuan waktu dan memerlukan kebijakan koreksi atau penutupan window.

**Konsep dari buku, diperinci.** Tumbling window membagi waktu menjadi interval yang tidak tumpang tindih. Hopping window berukuran tetap tetapi dapat tumpang tindih. Sliding window mengaitkan peristiwa yang berjarak paling banyak durasi tertentu. Session window mengelompokkan aktivitas sampai ada jeda cukup panjang. **Contoh.** Pembelian pukul 10.00.58 yang tiba 10.02.09 masuk menit 10.00 jika memakai waktu kejadian. Watermark adalah perkiraan kemajuan, sehingga perlu kebijakan untuk menghitung ulang, mengirim koreksi, atau merekonsiliasi event yang lebih terlambat.

![Dampak pilihan jam terhadap window](visual/12-8.svg)

**Adaptasi Figure 12-8.** Dampak pilihan jam terhadap window. Dua penjualan terjadi pada menit yang sama. Antrean atau koneksi lambat memisahkannya bila menit dihitung dari waktu pemrosesan.

**Java · WindowSales.** Jalankan dari direktori `java` dalam paket dengan JDK 17 atau lebih baru.

```sh
java WindowSales.java
```

```java
import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.*;

class WindowSales {
    record Sale(String id, Instant eventTime, long amount) {}
    public static void main(String[] args) {
        var a = new Sale("A", Instant.parse("2026-01-01T10:00:12Z"), 40);
        var b = new Sale("B", Instant.parse("2026-01-01T10:00:58Z"), 60);
        var seen = new HashSet<String>();
        var totals = new HashMap<Instant, Long>();
        for (Sale sale : List.of(a, b, b)) {                      // 1
            if (!seen.add(sale.id())) continue;                   // 2
            Instant start = sale.eventTime().truncatedTo(ChronoUnit.MINUTES); // 3
            long total = totals.merge(start, sale.amount(), Long::sum);
            System.out.println(start + " total=" + total);        // 4
        }
    }
}
```

**Cara membaca kode**

1. Urutan kedatangan adalah A, B, lalu kiriman ulang B. Waktu kejadian B tetap 10.00.58 meski diterima terlambat.
2. Simpan ID yang pernah diterapkan. Percobaan ulang dengan ID yang sama dilewati. Contoh mengasumsikan satu ID selalu mempunyai isi identik.
3. Bulatkan waktu kejadian ke awal menit UTC. Kedua transaksi jatuh di window yang sama. Jumlah 40 berubah menjadi 100.
4. Cetak nilai pengganti untuk window itu. Dashboard harus mengganti 40 dengan 100. Menjumlahkan dua pesan keluaran akan menghasilkan 140. Contoh menerima semua keterlambatan dan menyimpan seluruh ID di RAM. Pada layanan persisten, tetapkan retensi dan pulihkan ID, total, serta posisi baca secara konsisten.

**Keluaran**

```text
2026-01-01T10:00:00Z total=40
2026-01-01T10:00:00Z total=100
```

### Stream Joins

**Konsep dari buku (hlm. 523).** Stream–stream join menyimpan event kedua sisi selama interval pencocokan. Stream–table join membutuhkan versi lookup yang sesuai. Table–table join memelihara hasil ketika salah satu sisi berubah.

**Tiga contoh dari pola buku.** Pada stream–stream join, cocokkan tayangan hasil pencarian dengan klik pengguna yang sama dalam interval tertentu. Kedua sisi perlu disimpan hingga batas pencocokan lewat. Pada stream–table join, lengkapi klik dengan profil lokal yang dipelihara dari changelog. Tentukan apakah kota harus sesuai waktu klik atau waktu pemrosesan. Pada table–table join, perubahan profil maupun perubahan relasi dapat memperbarui tampilan gabungan meski tidak ada klik baru. Biaya penyimpanan dan arti “versi terbaru” berbeda pada ketiganya.

### Fault Tolerance

**Konsep dari buku (hlm. 526).** Checkpoint mengaitkan state operator dengan posisi input sehingga recovery dapat mengulang dari batas konsisten. Untuk efek eksternal, exactly-once memerlukan transaksi dengan sink atau write idempotent.

**Ilustrasi tambahan.** Worker menambahkan 60 ke total lalu mati sebelum menyimpan offset. Setelah restart, record yang sama dibaca lagi. Checkpoint yang memulihkan state beserta posisi input dapat melindungi state internal. Untuk total di database lain, simpan ID event dan perubahan total dalam transaksi yang sama atau gunakan operasi pengganti yang aman terhadap pengulangan dan urutan lama. Microbatch membatasi pemulihan pada batch kecil, sedangkan checkpoint menyimpan titik pemulihan untuk proses yang terus berjalan.

## Summary

**Isi buku, hlm. 529–531.** Stream processing menerapkan transformasi terus-menerus pada masukan yang belum berakhir. Broker berbasis antrean cocok untuk pembagian tugas dengan acknowledgment per pesan. Broker berbasis log menyimpan record per partisi dan memberi consumer posisi baca sendiri. Dengan retensi yang cukup, consumer dapat mengulang input dan membangun ulang hasil.

Aktivitas pengguna, pembacaan sensor, dan perubahan database dapat menjadi stream. CDC menangkap perubahan penyimpanan, sementara event sourcing merekam kejadian secara eksplisit. Log yang dipadatkan dapat mempertahankan nilai terkini per key. Dari aliran itu, sistem dapat memelihara indeks, cache, view, dan hasil analitik, serta mencari pola kejadian.

Waktu kejadian dan waktu pemrosesan dapat berbeda. Window yang tampak selesai masih mungkin mendapat data terlambat. Join dua aliran aktivitas, pengayaan event dari tabel, dan pemeliharaan hasil join dua tabel memiliki kebutuhan state berbeda. Karena stream terus menerbitkan hasil, pemulihan harus memiliki batas lebih kecil daripada keseluruhan job. Microbatch, checkpoint, transaksi dan penulisan idempoten memberi cara berbeda untuk menentukan batas itu.

## Bedah kasus — Angka dashboard berubah setelah jam tutup

**Penjelasan tambahan untuk hlm. 495–508 dan 518–529.** Dashboard menghitung transaksi per menit berdasarkan waktu penjualan. Sebuah kasir offline mengirim transaksi sesudah koneksinya pulih. Ada dua urutan yang sama-sama sah.

| ID | Waktu penjualan | Waktu diterima | Nilai |
|---|---|---|---:|
| A | 10.00.12 | 10.00.13 | 40 |
| B | 10.00.58 | 10.02.09 | 60 |

Pada 10:01, processor baru mengetahui A. Ia dapat menerbitkan 40 sebagai angka sementara, lalu menerbitkan **nilai pengganti 100** atau **koreksi +60** setelah B tiba. Producer dan dashboard harus sepakat mana arti pesan tersebut. Jika dashboard menjumlahkan dua pesan berisi nilai pengganti, ia menampilkan 140. Watermark membantu menentukan kapan sistem menganggap sebuah window cukup lengkap untuk dipublikasikan. Untuk kasir yang bisa offline berjam-jam, keputusan menerima koreksi, menutup window, atau mengirim event ke rekonsiliasi adalah kebijakan produk yang perlu dinyatakan.

**Coba hentikan consumer pada batas yang berbeda.** Misalnya B ada di offset 81. Worker memperbarui database dashboard, lalu mati sebelum menyimpan offset. Setelah restart ia membaca 81 lagi. Bila operasinya “tambah 60”, total menjadi 160. Menyimpan offset sebelum write menciptakan celah kebalikannya, yaitu transaksi hilang dari dashboard. Solusi untuk satu database dapat berupa pencatatan ID event unik dan perubahan total dalam transaksi yang sama. Pada sink berbeda, periksa apakah sink mendukung transaksi terkoordinasi atau upsert berversi yang dapat diulang. Checkpoint internal processor hanya mencakup state yang memang ikut protokolnya.

**Join yang bergantung waktu.** Apabila komisi transaksi B dihitung menggunakan tarif toko, lookup ke tarif saat ini dapat menghasilkan angka berbeda setelah replay. Simpan versi tarif efektif pada event, atau pertahankan sejarah tarif yang bisa di-query menurut event time. Ini menambah state dan kebijakan retensi, tetapi membuat perhitungan lama dapat dijelaskan.

**Latihan keputusan.** Consumer lag nol, apakah dashboard penjualan sudah lengkap? **Pembahasan.** Lag nol menyatakan consumer telah mengejar record yang tersedia pada broker. Transaksi yang masih berada di kasir offline belum tercermin dalam metrik itu. Pantau keterlambatan sumber dan lakukan rekonsiliasi dengan catatan penjualan.


### Key takeaways

- Event merekam sesuatu yang sudah terjadi.
- State dapat diperoleh dengan melipat event secara berurutan.
- Checkpoint mengaitkan state operator dengan posisi input sehingga recovery dapat mengulang dari batas konsisten.

**Perspektif praktis.** Untuk dashboard transaksi per jam, tentukan apakah event terlambat merevisi angka lama. Simpan posisi input bersama state agar replay sesudah crash bisa diperiksa.

### Active recall

1. Apa beda event time dan processing time?
2. Apa yang membatasi replay log?

### Jawaban singkat

1. Waktu kejadian dan waktu pemrosesan oleh sistem.
2. Retensi record dan ketersediaan posisi awal serta state yang sesuai.

## References

Daftar pustaka pada akhir PDF memuat rujukan asli untuk pendalaman.
