---
title: "11. Batch Processing"
---

# 11. Batch Processing

Sumber: 11Designing Data-Intensive Applications.pdf. Rujukan di bawah memakai halaman cetak.

## Overview

Bagaimana mengolah input terbatas dan menerbitkan hasil yang bisa dihitung ulang?

**Konsep dari buku.** Sebuah batch memiliki batas input yang diketahui. Begitu seluruh input selesai dibaca, hasilnya dapat dinilai lengkap untuk input tersebut. Ini penting ketika memperbaiki bug. Jika data masukan dan logika dapat diidentifikasi, kita bisa mengulang perhitungan dan membandingkan hasil lama dengan hasil baru. **Contoh.** Untuk laporan hari Senin, tentukan file yang termasuk Senin. Menjalankan ulang query pada tabel yang masih berubah tidak menjamin pengulangan yang sama.

## Batch Processing with Unix Tools

**Konsep dari buku (hlm. 454).** Pipeline Unix memperlakukan input dan output sebagai stream record. Operator sederhana dapat disusun dan diperiksa terpisah sehingga transformasi mudah diulang.

**Contoh dari buku.** Satu alat mengeluarkan satu URL per baris, alat berikutnya mengurutkan baris, lalu alat ketiga menghitung URL yang bersebelahan. Setiap tahap menerima format sederhana dari tahap sebelumnya. Untuk menyelidiki angka yang aneh, hentikan aliran sesudah ekstraksi dan lihat apakah keluarannya benar-benar URL.

### Simple Log Analysis

**Konsep dari buku (hlm. 454).** Untuk mencari URL terpopuler, ekstrak field URL, kelompokkan nilai identik, hitung kemunculannya, lalu urutkan menurut jumlah. Pastikan parser memahami format log sebelum menghitung.

**Telusuri contoh buku dengan data kecil.** Misalnya hasil ekstraksi adalah `/a, /b, /a`. Sesudah diurutkan menjadi `/a, /a, /b`. Penghitungan sekarang hanya perlu mengingat nilai sebelumnya, sehingga menghasilkan `2 /a` dan `1 /b`. Ada dua pengurutan dengan tujuan berbeda. Yang pertama mendekatkan URL identik. Yang terakhir mengurutkan hasil hitung agar lima URL paling sering muncul dapat dipilih.

### Chain of Commands Versus Custom Program

**Konsep dari buku (hlm. 456).** Pipeline shell memudahkan inspeksi hasil antara. Program khusus dapat mengurangi parsing berulang dan memilih struktur data yang lebih sesuai dengan ukuran input.

**Contoh Java.** Buku menyelesaikan pekerjaan yang sama dengan program yang memelihara penghitung. Dalam versi Java di bawah, telusuri apa yang berubah di map ketika URL ketiga sama dengan URL pertama. Ini padanan contoh Python pada gambar yang Anda kirim.

**Java · TopUrls.** Jalankan dari direktori `java` dalam paket dengan JDK 17 atau lebih baru.

```sh
java TopUrls.java access.log
```

```java
import java.nio.file.*;
import java.util.*;

class TopUrls {
    public static void main(String[] args) throws Exception {
        var counts = new HashMap<String, Long>();                 // 1
        try (var lines = Files.newBufferedReader(Path.of(args[0]))) {
            String line;
            while ((line = lines.readLine()) != null) {
                String[] fields = line.strip().split("\\s+");     // 2
                if (fields.length < 7) throw new IllegalArgumentException(line);
                counts.merge(fields[6], 1L, Long::sum);           // 3
            }
        }
        var entries = new ArrayList<>(counts.entrySet());         // 4
        entries.sort(Map.Entry.<String, Long>comparingByValue().reversed()
                .thenComparing(Map.Entry.comparingByKey()));
        entries.stream().limit(5).forEach(entry ->                // 5
                System.out.println(entry.getValue() + " " + entry.getKey()));
    }
}
```

**Cara membaca kode**

1. Buat satu penghitung per URL dengan `HashMap`. RAM bertambah menurut banyaknya URL berbeda.
2. Baca file baris demi baris. Pada format access log contoh, path adalah field ke-7, sehingga indeks Java-nya 6. Program mengasumsikan format tetap dan menghentikan proses bila field kurang. Untuk log JSON atau format khusus, ganti parser sesuai kontrak log.
3. `merge` menyimpan 1 untuk URL baru atau menjumlahkan 1 dengan nilai sebelumnya. Setelah /a, /b, /a, map berisi /a=2 dan /b=1.
4. Urutkan entri berdasarkan frekuensi menurun. Jika frekuensinya seri, urutkan URL secara alfabetis supaya keluaran dapat diulang. Untuk U URL unik, tahap ini memerlukan waktu O(U log U).
5. Cetak paling banyak lima entri. File contoh hanya memiliki dua URL unik, sehingga program mencetak dua baris.

**Keluaran**

```text
2 /a
1 /b
```

### Sorting Versus In-Memory Aggregation

**Konsep dari buku (hlm. 456).** Hash map menampung counter per key sehingga kebutuhan RAM mengikuti jumlah key unik. External sort dapat menumpahkan data ke disk lalu menghitung key berdekatan dengan ruang kerja terbatas.

**Ilustrasi tambahan.** Satu miliar baris yang hanya berisi sepuluh URL memerlukan sepuluh penghitung. Sepuluh juta baris dengan sepuluh juta URL berbeda justru memerlukan sepuluh juta entri. Sebelum menambah RAM, ukur banyaknya *key* unik dan panjang key. Sort eksternal mengurutkan potongan yang muat di RAM lalu menggabungkan potongan di disk. Biayanya pindah ke I/O sementara dan ruang disk.

## Batch Processing in Distributed Systems

**Konsep dari buku (hlm. 457).** Job terdistribusi membagi input dan menjalankan task paralel. Waktu selesai dipengaruhi distribusi data, komunikasi antartask dan pemulihan pekerjaan yang gagal.

**Ilustrasi tambahan.** Pecah file harian menjadi 20 bagian. Sembilan belas task selesai dalam satu menit, tetapi hasil global masih harus menunggu bagian terakhir. Paralelisme membantu pekerjaan yang dapat dibagi. Nilai rata-rata CPU cluster tidak menunjukkan task mana yang menentukan waktu selesai.

### Distributed Filesystems

**Konsep dari buku (hlm. 458).** Distributed filesystem membagi file menjadi blok dan melindunginya dengan replica. Menjalankan compute dekat blok dapat mengurangi transfer jaringan.

**Contoh dari buku, disederhanakan.** Di HDFS, file dipecah menjadi blok besar. Layanan metadata memberi tahu klien node mana yang memegang blok, lalu klien membaca data dari node tersebut. Jika satu node mati dan replika lain masih tersedia, task dapat membaca dari lokasi lain. Penjadwalan dekat blok mengurangi byte yang melintasi jaringan.

### Object Stores

**Konsep dari buku (hlm. 460).** Object store memisahkan data durable dari worker sementara. Membaca dan menulis objek besar cocok untuk batch, tetapi pola akses dan biaya request berbeda dari filesystem lokal.

**Ilustrasi tambahan.** Dua job membaca file transaksi yang sama dari object store, lalu kedua cluster dimatikan. File masih tersedia bagi job besok karena umur data terpisah dari umur worker. Imbalannya, pemindaian berulang membayar transfer dan request lagi kecuali ada cache. Banyak file kecil juga bisa membuat overhead membuka objek mendominasi pekerjaan.

### Distributed Job Orchestration

**Konsep dari buku (hlm. 461).** Orchestrator menjadwalkan task menurut dependency, membatasi resource dan mengulangi pekerjaan gagal. Output parsial perlu dikelola agar retry tidak terlihat sebagai hasil final.

**Ilustrasi tambahan.** Scheduler cluster memilih worker untuk tiap task ekstraksi. Workflow orchestrator memutuskan bahwa job laporan baru boleh mulai setelah ekstraksi pesanan dan pembayaran sama-sama terbit. Task sukses di mesin tertentu dan dataset siap dipakai adalah dua kejadian berbeda. Simpan versi input/output dan buat penerbitan hasil menjadi satu langkah yang bisa diperiksa.

## Batch Processing Models

**Konsep dari buku (hlm. 466).** Model eksekusi menentukan kapan data dipindahkan, dimaterialisasi, atau dapat dialirkan langsung ke tahap berikut.

**Ilustrasi tambahan.** Filter lalu ekstrak URL bisa berjalan dalam satu task karena setiap record dapat diproses sendiri. Menggabungkan semua kemunculan URL yang sama memerlukan pertemuan antarbagian. Perubahan kebutuhan dari lokal ke lintas-partisi inilah yang membentuk batas tahap dan biaya jaringan.

### MapReduce

**Konsep dari buku (hlm. 466).** Mapper menghasilkan pasangan key-value. Shuffle mengirim nilai dengan key sama ke reducer yang mengagregasinya. Output durable membantu retry tetapi dapat menambah I/O di antara job.

**Contoh dari buku, dengan URL baru.** Tiap mapper membaca satu shard dan mengeluarkan pasangan URL dengan nilai 1. Partitioner menentukan reducer dari URL. Karena fungsi yang sama dipakai semua mapper, seluruh kontribusi untuk satu URL bertemu. Reducer menjumlahkannya. Tiga file keluaran kini memuat hitungan per URL. Untuk menemukan lima terbesar secara global masih diperlukan pemilihan lintas keluaran.

![MapReduce dengan tiga mapper dan tiga reducer](visual/11-1.svg)

**Adaptasi Figure 11-1.** MapReduce dengan tiga mapper dan tiga reducer. Ikuti /a dari M1, M2 dan M3 sampai R0. Garis hanya ditampilkan untuk partisi yang berisi data pada contoh Java.

**Java · Shuffle.** Jalankan dari direktori `java` dalam paket dengan JDK 17 atau lebih baru.

```sh
java Shuffle.java
```

```java
import java.util.*;

class Shuffle {
    public static void main(String[] args) {
        var shards = List.of(List.of("/a", "/b"), List.of("/a", "/c"),
                             List.of("/b", "/a"));
        var reducers = List.of(new TreeMap<String, Integer>(),
                new TreeMap<String, Integer>(), new TreeMap<String, Integer>());
        for (var shard : shards) {                                // 1
            for (var url : shard) {
                int partition = Math.floorMod(url.hashCode(), reducers.size()); // 2
                reducers.get(partition).merge(url, 1, Integer::sum);           // 3
            }
        }
        for (int i = 0; i < reducers.size(); i++) {
            System.out.println("R" + i + " " + reducers.get(i));  // 4
        }
    }
}
```

**Cara membaca kode**

1. Setiap daftar adalah satu shard input. Sebuah URL mewakili pasangan (URL, 1) dari satu mapper.
2. Semua mapper memakai hash dan jumlah partisi yang sama. `floorMod` menjaga nomor partisi dalam rentang 0–2, termasuk untuk hash negatif.
3. Tiap map tujuan mensimulasikan satu reducer. Dalam cluster nyata terdapat pengiriman, pengurutan atau pengelompokan, dan pemulihan task. Di sini perutean dan agregasi dijalankan dalam satu proses agar mudah diikuti.
4. /a muncul di tiga shard tetapi semua kontribusinya berakhir pada R0. Urutan keluaran berdasarkan nomor partisi. Untuk peringkat global, hitungan ini masih harus dibandingkan lintas partisi.

**Keluaran**

```text
R0 {/a=3}
R1 {/b=2}
R2 {/c=1}
```

### Dataflow Engines

**Konsep dari buku (hlm. 468).** Dataflow engine membentuk DAG operator. Tahap yang kompatibel dapat dipipeline tanpa menulis semua hasil antara ke storage, dengan konsekuensi sebagian pekerjaan mungkin dihitung ulang saat gagal.

**Ilustrasi tambahan.** Dalam alur baca → filter → proyeksi → kelompokkan, tiga operasi pertama dapat menyampaikan record langsung ke operasi berikutnya. Saat harus mengelompokkan key, data berpindah worker. Jika hasil sementara hilang, engine dapat merekonstruksinya dari input dan transformasi terdahulu. Manfaat itu bergantung pada input yang masih tersedia dan transformasi yang dapat diulang.

### Shuffling Data

**Konsep dari buku (hlm. 469).** Shuffle merutekan record berdasarkan key antarworker. Key sangat populer membebani satu worker meskipun total data terbagi pada banyak mesin.

**Telusuri shuffle.** Jika M1 dan M2 sama-sama menemukan /a, menyimpan hasil lokal belum menjawab jumlah globalnya. Data untuk partisi tujuan dibagi oleh mapper dan diambil di sisi reducer. Satu URL dominan masih dapat menumpuk pada satu reducer. Untuk penjumlahan, subtotal lokal memperkecil transfer tanpa mengubah hasil. Untuk median, median lokal saja tidak cukup untuk merekonstruksi median global.

### Joins and Grouping

**Konsep dari buku (hlm. 471).** Join dapat mengelompokkan kedua input berdasarkan key atau menyiarkan sisi kecil ke setiap worker. Broadcast menghemat shuffle selama sisi kecil muat pada tiap worker.

**Contoh dari buku.** Log aktivitas menyimpan ID pengguna, sedangkan profil menyimpan tahun lahir. Untuk menganalisis aktivitas menurut umur, keduanya harus bertemu pada ID yang sama. Pada sort-merge join, kedua input dipartisi dengan fungsi yang sama. Pengurutan lokal dapat menempatkan profil di depan aktivitas dalam tiap grup sehingga reducer cukup menyimpan profil saat membaca aktivitas berikutnya. Jika satu sisi sangat kecil, menyalinnya ke tiap mapper merupakan pilihan lain.

![Join aktivitas dengan profil](visual/11-2.svg)

**Adaptasi Figure 11-2.** Join aktivitas dengan profil. ID u7 adalah titik temu. Tahun lahir berasal dari profil dan path berasal dari log aktivitas.

![Sort-merge join](visual/11-3.svg)

**Adaptasi Figure 11-3.** Sort-merge join. Kedua mapper merutekan u7 ke grup yang sama. Pengelompokan menjamin keduanya bertemu, sedangkan pengurutan lokal membuat profil tersedia sebelum klik dibaca.

### Query Languages

**Konsep dari buku (hlm. 473).** Bahasa deklaratif menyatakan filter, join dan agregasi. Optimizer dapat mengubah urutan atau algoritme eksekusi sambil mempertahankan hasil.

**Ilustrasi tambahan.** Query menghitung klik pengguna aktif bulan ini. Optimizer bisa mendorong filter tanggal sebelum join sehingga record bulan lain tidak ikut shuffle. Periksa rencana eksekusi dan jumlah byte yang benar-benar berpindah. Dua query yang mengembalikan angka sama dapat mempunyai biaya fisik sangat berbeda.

### DataFrames

**Konsep dari buku (hlm. 475).** DataFrame menawarkan transformasi tabel melalui API program. Operasi yang dikenali engine lebih mudah dioptimalkan daripada fungsi pengguna yang bersifat opaque.

**Ilustrasi tambahan.** Memilih kolom kota dan menjumlahkan penjualan per kota menghasilkan tabel baru. API DataFrame lazimnya menyusun rencana transformasi lebih dulu. Jika filter dinyatakan melalui ekspresi bawaan, engine dapat mengenali kolom yang diperlukan. Jika disembunyikan di dalam fungsi umum, peluang untuk menghapus pembacaan kolom atau memindahkan filter bisa menyusut.

## Batch Use Cases

**Konsep dari buku (hlm. 476).** Satu dataset dapat menghasilkan berbagai produk turunan. Batch paling mudah diulang bila input dan versi transformasi dapat diidentifikasi.

**Ilustrasi tambahan.** Satu snapshot transaksi bisa memasok laporan keuangan, fitur rekomendasi dan indeks katalog. Masing-masing memiliki satuan keberhasilan berbeda. Laporan menuntut rekonsiliasi total, model menuntut fitur historis yang tersedia pada waktu prediksi, dan indeks menuntut publikasi konsisten kepada pembaca.

### Extract–Transform–Load

**Konsep dari buku (hlm. 476).** ETL mengekstrak data sumber, menyesuaikan bentuk dan kualitasnya, lalu memuat hasil. Ulangi transformasi pada snapshot yang sama untuk menguji koreksi.

**Ilustrasi tambahan.** Sumber menyimpan harga dalam sen, warehouse memakai satuan mata uang utama. Konversi adalah transformasi yang perlu diuji dengan record bernilai 125 sen. Jadwalkan ulang job pada snapshot yang sama dan periksa bahwa hasil tetap 1,25 serta tidak bertambah menjadi dua baris.

### Analytics

**Konsep dari buku (hlm. 477).** Agregasi lintas riwayat memberi jawaban untuk analisis bisnis. Partition pruning dan pemilihan kolom relevan mengurangi data yang harus dibaca.

**Ilustrasi tambahan.** Agregat harian per kota membuat dashboard murah. Ketika analis kemudian meminta rincian per jam, angka harian tidak bisa dipecah kembali secara tepat. Pertahankan input pada granularitas yang dibutuhkan untuk pertanyaan lanjutan dan pertimbangkan biayanya.

### Machine Learning

**Konsep dari buku (hlm. 478).** Persiapan fitur dan training memproses banyak contoh bersama. Catat versi dataset agar hasil atau regresi model dapat ditelusuri.

**Ilustrasi tambahan.** Fitur untuk memprediksi pembatalan pada Senin pagi harus dibangun dari informasi yang sudah tersedia Senin pagi. Memasukkan status retur hari Rabu menghasilkan evaluasi historis terlalu bagus. Menyimpan snapshot dan aturan pemilihan waktu memungkinkan tim mengulang dan memeriksa eksperimen.

### Serving Derived Data

**Konsep dari buku (hlm. 479).** Hasil batch seperti search index dapat dibangun di lokasi baru lalu dipublikasikan sebagai satu versi. Jika pembangunan gagal, versi lama tetap tersedia.

**Ilustrasi tambahan.** Bangun indeks katalog versi 42 sambil pembaca memakai versi 41. Verifikasi dokumen dan partisinya, lalu alihkan pointer aktif. Bila pembangunan terhenti, pengguna tetap dapat mencari pada versi lengkap yang lama. Konsekuensinya adalah kebutuhan ruang untuk dua versi selama peralihan.

## Summary

**Isi buku, hlm. 481–482.** Alat Unix menunjukkan operasi dasar pemrosesan batch melalui pengurutan dan penghitungan. Pada cluster, gagasan yang sama bekerja pada input terbatas yang bisa dibaca ulang. Penyimpanan menjaga dataset, orkestrasi menentukan kapan serta di mana pekerjaan berjalan, dan lapisan komputasi melakukan transformasi. File system terdistribusi dan object store mengambil pendekatan berbeda terhadap lokasi data dan akses worker. Scheduler task mengalokasikan sumber daya, sementara orkestrasi workflow mengatur ketergantungan antar-job.

MapReduce menjelaskan perpindahan data melalui map, shuffle, dan reduce. Dataflow engine memperluasnya dengan rangkaian operator yang lebih fleksibel. SQL dan DataFrame memungkinkan engine memilih rencana fisik dari tujuan yang dinyatakan pengembang. Pola ini melayani ETL terjadwal, analitik terencana maupun ad hoc, penyiapan data pelatihan, serta pembangunan hasil yang disajikan ke pengguna. Batas input memungkinkan satu pekerjaan selesai. Bab berikutnya melepas asumsi itu.

## Bedah kasus — Mengapa job laporan berhenti di 99 persen?

**Penjelasan tambahan untuk hlm. 454–479.** Buat laporan omzet per toko dari file transaksi harian. Satu record berisi ID transaksi, toko, dan nominal. Tetapkan dulu arti satu baris input. Jika file juga memuat pembatalan, menjumlahkan nominal setiap baris akan menghasilkan laporan cepat dengan definisi omzet yang keliru. Setelah definisi benar, bentuk aliran fisiknya.

| Input | Subtotal lokal | Hasil setelah shuffle |
|---|---|---|
| A · T1=5, T1=7 | T1=12 | R untuk T1 menggabungkan 12 dan 3 menjadi 15. |
| B · T1=3, T2=9 | T1=3, T2=9 | R untuk T2 menerima 9. |

Shuffle mengusahakan agar semua kontribusi bagi satu key bertemu. Jika T1 menyumbang separuh transaksi, mengirim setiap row membuat satu reducer menerima pekerjaan jauh lebih banyak. Mapper boleh membuat subtotal lebih dulu karena penjumlahan dapat digabungkan kembali. Untuk rata-rata, kirim pasangan jumlah dan banyaknya record. Merata-ratakan rata-rata dua file memberi bobot sama pada kedua file, bahkan jika yang satu berisi sepuluh kali lebih banyak transaksi.

**Ketika perlu join.** Laporan lalu meminta nama wilayah dari tabel toko. Bila tabel toko kecil, pekerja dapat menerima salinannya dan melakukan lookup lokal. Jika tabel itu tumbuh melampaui memori setiap worker, broadcast yang kemarin efisien dapat menyebabkan spill atau crash. Alternatifnya adalah mempartisi kedua input berdasarkan ID toko dan membayar biaya jaringan. Periksa ukuran sisi kecil *setelah filter*, byte shuffle per worker, spill ke disk, dan rentang waktu selesai task. Menambah worker tidak mempercepat reducer tunggal yang kebagian hot key.

**Publikasi dan pemulihan.** Tulis hasil ke versi baru berdasarkan snapshot input. Jika satu task gagal di tengah, orkestrator dapat mengulang partition itu. Pembaca tetap diarahkan ke versi lama sampai manifest versi baru lengkap dan pointer publikasi berpindah secara atomik. Reproducibility juga menuntut versi tabel toko. Memakai nama wilayah “terbaru” saat retry bulan depan bisa mengubah laporan historis.

**Latihan keputusan.** Task mana perlu diperiksa ketika CPU rata-rata cluster rendah tetapi satu job tertahan? **Pembahasan.** Bandingkan volume input reducer terakhir dengan median, lalu cek spill dan distribusi key. Angka cluster dapat menyembunyikan satu partition yang menentukan waktu selesai seluruh job.


### Key takeaways

- Pipeline Unix memperlakukan input dan output sebagai stream record.
- Dataflow engine membentuk DAG operator.
- Hasil batch seperti search index dapat dibangun di lokasi baru lalu dipublikasikan sebagai satu versi.

**Perspektif praktis.** Sebelum menerbitkan index baru, bandingkan jumlah dokumen hasil dengan snapshot input. Alihkan pembaca setelah seluruh partition versi baru siap.

### Active recall

1. Kapan broadcast join menarik?
2. Mengapa retry membutuhkan batas publikasi yang jelas?

### Jawaban singkat

1. Bila salah satu input cukup kecil untuk disalin ke setiap worker.
2. Pembaca bisa melihat hasil setengah jadi atau ganda bila task gagal di tengah.

## References

Daftar pustaka pada akhir PDF memuat rujukan asli untuk pendalaman.
