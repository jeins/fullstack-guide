---
title: "10. Consistency and Consensus"
---

# 10. Consistency and Consensus

Sumber: 10Designing Data-Intensive Applications.pdf. Rujukan di bawah memakai halaman cetak.

Contoh disampaikan dengan redaksi sendiri. Angka dan nama dalam simulasi digunakan untuk memperjelas mekanisme.

## Overview

**Konsep dari buku (hlm. 401).** Chapter ini membahas cara beberapa mesin mempertahankan satu keputusan yang dapat dipercaya client walaupun pesan terlambat atau mesin gagal. Ada dua hal yang perlu dihubungkan: perilaku yang boleh dilihat pengguna dan cara replica mengambil keputusan bersama.

**Contoh.** Dua pengguna meminta nama akun yang sama. Kita perlu aturan tentang hasil yang sah dan protokol yang menjaga hasil itu setelah failover.

## Linearizability

**Konsep dari buku (hlm. 402).** Linearizability membuat operasi atas satu objek tampak berlaku pada satu titik di antara mulai dan selesainya operasi. Jika satu operasi telah selesai sebelum operasi berikutnya dimulai, urutan tersebut harus dihormati oleh semua pembaca.

**Contoh.** Dalam contoh skor pertandingan pada buku, pengguna yang melihat hasil baru lalu meminta temannya me-refresh berharap temannya tidak kembali melihat hasil lama.

### What Makes a System Linearizable?

**Konsep dari buku (hlm. 404).** Untuk menguji riwayat, tempatkan satu titik efek pada setiap operasi. Titik itu harus berada di dalam interval operasi dan semua hasil harus cocok dengan satu urutan titik yang sama. Operasi yang waktunya bertumpang tindih memberikan pilihan urutan, tetapi hasil yang sudah terlihat membatasi pilihan itu.

**Contoh.** Jika A terlebih dahulu membaca nilai baru dan B mulai sesudah A selesai, B tidak dapat membaca nilai lama tanpa ada write lain.

Mulai dengan x=0. Write x=1 berlangsung dari t=2 sampai t=8. Read A pada t=3–4 mengembalikan 1. Read B pada t=5–6 kemudian mengembalikan 0. Kedua read bertumpang tindih dengan write, tetapi A selesai sebelum B dimulai. Tidak ada satu titik efek write yang sekaligus menjelaskan A melihat 1 dan B kembali melihat 0. Menguji setiap read hanya terhadap interval write secara terpisah akan melewatkan pelanggaran ini.

**Ilustrasi tambahan · Pembacaan sesudah write selesai**

![Pembacaan sesudah write selesai](visual/ch10-1.svg)

Read yang baru dimulai setelah write selesai harus menghormati urutan waktu nyata. Untuk operasi yang tumpang tindih, seluruh jawaban tetap harus cocok dengan satu urutan global yang sah.

### Relying on Linearizability

**Konsep dari buku (hlm. 408).** Sistem memerlukan linearizability ketika keputusan harus dibuat dari state terbaru pada satu objek bersama. Untuk persaingan mengambil hak, pemeriksaan kondisi dan perubahan state juga harus menjadi satu operasi atomic.

**Contoh.** Dua pendaftaran dapat sama-sama membaca nama kosong. Create-if-absent membuat keputusan kepemilikan dalam satu langkah.

Sebuah client mengunggah gambar lalu mengirim pesan melalui antrean terpisah agar worker membuat thumbnail. Pesan dapat sampai sebelum replica tempat worker membaca gambar selesai mengejar write. Dua jalur komunikasi memunculkan dependency yang tidak diketahui storage. Jika operasi baca harus langsung melihat gambar, gunakan jalur yang menjamin visibilitas atau sertakan versi minimum dan tangani keadaan belum tersedia. Lock dan constraint unik memerlukan operasi baca-ubah-tulis bersyarat yang juga atomic.

### Implementing Linearizable Systems

**Konsep dari buku (hlm. 411).** Replikasi linearizable membutuhkan aturan untuk write dan read. Replica yang menjawab harus dapat menunjukkan bahwa ia tidak melewatkan keputusan yang sudah wajib terlihat oleh pemanggil.

**Contoh.** Leader lama yang terpisah mungkin masih memiliki database lokal lengkap sampai kemarin. Menjawab read dari sana dapat menyembunyikan write yang baru saja diakui leader baru.

### The Cost of Linearizability

**Konsep dari buku (hlm. 413).** Menjaga urutan waktu nyata membebankan koordinasi, bahkan saat jaringan sehat. Ketika jaringan terbelah, sebagian peserta tidak memiliki bukti yang dibutuhkan untuk memberi jawaban terbaru.

**Contoh.** Bila A mengonfirmasi perubahan dan B tidak dapat berkomunikasi dengan A, B harus menunggu atau menolak sebagian operasi agar tidak memberikan jawaban usang.

Saat dua wilayah terputus dan A mengonfirmasi write baru, B tidak memiliki bukti nilai terbaru. Jika B wajib merespons semua read lokal dengan nilai biasa, ada riwayat yang melanggar linearizability. Jika B menunggu komunikasi pulih, sebagian operasi kehilangan availability. Inilah situasi partition dalam pembahasan CAP. Saat jaringan sehat pun, round trip lintas wilayah tetap muncul pada latency operasi yang menuntut koordinasi.

## ID Generators and Logical Clocks

**Konsep dari buku (hlm. 417).** ID dapat memiliki tiga sifat berbeda: unik, terurut sesuai sebab-akibat, dan terurut sesuai waktu nyata. Database perlu memilih sifat yang memang dipakai oleh logika aplikasi.

**Contoh.** Nomor pesan unik cukup untuk deduplikasi. Jika UI mengurutkan balasan sebelum pertanyaan berdasarkan ID, keunikan saja tidak cukup untuk urutan percakapan.

### Logical Clocks

**Konsep dari buku (hlm. 420).** Logical clock memberi penanda urutan berdasarkan peristiwa dan pertukaran pesan. Lamport clock menjamin bahwa kejadian yang menjadi sebab mendapat angka lebih kecil daripada akibatnya. Dua angka yang berlainan saja tidak membuktikan hubungan sebab-akibat.

**Contoh.** Jika A mengirim pesan bernomor 7, B harus memajukan counter sebelum menandai penerimaan pesan itu.

Lamport clock memajukan counter sebelum event dan, saat menerima pesan, melanjutkan dari maksimum nilai lokal dan nilai kiriman. A mengirim dengan angka 7. B dengan counter 3 dapat menerima dan maju ke 8. Urutan 7 sebelum 8 cocok dengan aliran pesan itu. Tetapi counter 8 di C juga bisa muncul tanpa pernah mendengar A. Hybrid logical clock menggabungkan komponen waktu fisik dan logis sehingga dekat dengan waktu kalender sekaligus menghormati kausalitas. Version vector menyimpan lebih banyak konteks sehingga dapat membedakan lebih banyak kasus concurrent.

**Ilustrasi tambahan · Pesan membawa waktu logis**

![Pesan membawa waktu logis](visual/ch10-2.svg)

Saat menerima pesan, B mengambil maksimum jam lokal dan timestamp pesan, lalu menambah satu. Dua kejadian berlabel 1 dapat berlangsung independen. Angka Lamport saja tidak membuktikan hubungan sebab-akibat.

**Contoh Java · [LamportClock.java](java/LamportClock.java)**

A menyertakan nilai jam pada pesan. B mencatat satu kejadian lokal sebelum menerima pesan, kemudian memakai max(lokal, pesan) + 1. Kenaikan ini mempertahankan urutan sebab-akibat. Untuk memutus seri antar-node diperlukan aturan tambahan, dan urutan angka saja tidak menunjukkan dua kejadian saling memengaruhi.

```java
class LamportClock {
    private long time;
    long tick() {
        return ++time;
    }
    long receive(long incoming) {
        time = Math.max(time, incoming) + 1;
        return time;
    }
    public static void main(String[] args) {
        var a = new LamportClock();
        var b = new LamportClock();
        long message = a.tick();
        System.out.println("A kirim: " + message);
        System.out.println("B lokal: " + b.tick());
        System.out.println("B terima: " + b.receive(message));
        System.out.println("B lanjut: " + b.tick());
    }
}
```

Dari folder `java/`, jalankan `java LamportClock.java` dengan JDK 17 atau lebih baru. Hasilnya terlihat di bawah.

```text
A kirim: 1
B lokal: 1
B terima: 2
B lanjut: 3
```

### Linearizable ID Generators

**Konsep dari buku (hlm. 423).** Generator ID linearizable memberi nomor yang menghormati urutan permintaan yang tidak bertumpang tindih. Agar beberapa mesin bisa memberi jaminan itu, mereka membutuhkan koordinasi atau mekanisme dengan asumsi waktu yang cukup kuat.

**Contoh.** Jika permintaan 101 selesai sebelum permintaan berikutnya mulai, memberi nomor 1 pada permintaan kedua melanggar urutan waktu nyata meski semua ID tetap unik.

Misalkan server A memegang blok ID 1–100 dan B memegang 101–200. B mengembalikan 101 lalu, setelah client pertama selesai, A memproses request berikutnya dan memberi 1. ID tetap unik tetapi urutan numerik bertentangan dengan urutan waktu nyata. Batching membuat alokasi lokal murah. Jika sistem benar-benar memerlukan urutan global waktu nyata, ukur biaya koordinasi dan perilaku generator saat leader hilang. Jika hanya butuh identitas record, persyaratan urutan itu dapat dilepas.

## Consensus

**Konsep dari buku (hlm. 425).** Consensus adalah proses menyepakati satu keputusan di antara beberapa peserta. Peserta yang berhasil memutuskan tidak boleh memilih nilai yang saling bertentangan. Untuk membuat kemajuan, protokol memerlukan kondisi seperti cukup banyak peserta yang dapat berkomunikasi.

**Contoh.** Jika replica sepakat pada isi tiap posisi log, semuanya dapat menjalankan urutan perubahan yang sama.

### The Many Faces of Consensus

**Konsep dari buku (hlm. 427).** Berbagai masalah koordinasi memiliki bagian yang sama: beberapa peserta mengusulkan hasil yang bersaing, lalu sistem harus memilih satu hasil yang mengikat. Operasi dan batas kemampuan masing-masing primitive tetap perlu diperiksa.

**Contoh.** CAS pada nilai yang semula kosong dapat memilih satu usulan. Shared log menerapkan pemilihan berulang untuk tiap posisi.

**CAS.** Dua peserta mengusulkan nilai dengan compare-and-set dari kosong ke usulan masing-masing. Hanya perubahan pertama berhasil. Peserta lain membaca nilai yang sudah dipilih. **Shared log.** Untuk antrean keputusan berulang, peserta perlu sepakat pada isi tiap posisi log, sehingga semua state machine memproses urutan yang sama. **Atomic commit.** Keputusan transaksi memiliki syarat tambahan: commit hanya sah jika semua peserta siap. 2PC dengan coordinator tunggal dapat terhenti setelah coordinator gagal. **Fetch-and-add.** Memberi nomor urut secara atomic cukup untuk bentuk consensus dua peserta, tetapi primitive itu sendiri tidak menyelesaikan consensus untuk jumlah peserta sembarang.

### Consensus in Practice

**Konsep dari buku (hlm. 433).** Protokol consensus praktis mengatur pemilihan pemimpin, penetapan entri committed, dan perpindahan kepemimpinan. Quorum yang beririsan dan aturan kemutakhiran log mencegah pemimpin baru menghapus keputusan final.

**Contoh.** Jika A mati setelah menulis E hanya ke disk lokal, E belum tentu committed. Saat tepat memberi respons sukses memengaruhi apa yang dijanjikan ke client.

Tiga node A, B, C mereplikasi log. A adalah leader dan baru memiliki entri E secara lokal. Jika A mati sebelum mencapai syarat commit, leader berikutnya mungkin tidak mempertahankan E. Membalas sukses pada titik itu akan melanggar janji. Untuk protokol seperti Raft, aturan pemilihan berdasarkan kemutakhiran log, term, serta aturan commit menjaga agar entri yang sudah committed bertahan. Ketika A pulih dengan term lama, pesan lama harus ditolak. Mayoritas secara aritmetis membantu hanya bersama aturan protokol tersebut.

### Coordination Services

**Konsep dari buku (hlm. 437).** Coordination service menyimpan sedikit metadata penting dengan jaminan kuat dan menyediakan operasi seperti lease atau pemberitahuan perubahan. Client tetap harus menangani koneksi putus dan memperbarui pandangannya tentang state.

**Contoh.** Ketika worker kembali tersambung sesudah perpindahan shard, ia membaca ulang penugasan sebelum meneruskan pekerjaan lama.

Sebagai contoh, gunakan layanan koordinasi untuk menyimpan siapa pemilik shard dan versi penugasannya. Worker mengamati perubahan metadata lalu mengambil pekerjaan. Watch memudahkan pemberitahuan, tetapi setelah disconnect client perlu membaca kembali state otoritatif. Jika worker lama mengirim hasil sesudah kepemilikan beralih, storage tujuan tetap perlu memeriksa generasi atau fencing token. Konsensus di layanan metadata tidak otomatis membuat semua side effect di luar layanan itu aman.

## Summary

**Isi buku, hlm. 440–443.** Linearizability membuat operasi teramati seolah satu salinan data berubah secara atomik sesuai urutan waktu nyata. Jaminan ini berguna untuk membaca keputusan terbaru dan menyelesaikan persaingan atas satu resource, tetapi koordinasi menjadi mahal ketika delay jaringan besar. Replikasi sendiri belum menjamin perilaku tersebut.

Pada generator ID, counter tunggal mudah diurutkan tetapi bergantung pada satu mesin. Banyak generator terdistribusi menjamin keunikan tanpa memberikan urutan waktu nyata. Lamport clock dan hybrid logical clock menghormati sebab-akibat tanpa otomatis memberi linearizability.

Consensus memungkinkan peserta menyepakati satu keputusan. Keputusan berulang membentuk log terurut yang dapat diproses replica sebagai state machine. Masalah seperti CAS, lock atau lease, uniqueness, shared log, dan atomic commit berhubungan dengan pemilihan hasil bersama. Fetch-and-add mempunyai batas khusus jika dipakai sendiri sebagai primitive consensus.

Leader tunggal dapat membuat keputusan selama masih tersedia. Protokol consensus seperti Raft dan Paxos menyediakan mekanisme pergantian pemimpin dengan aturan yang menjaga keputusan committed. Quorum memberi dasar untuk koordinasi tersebut, dengan biaya latency serta ketergantungan pada peserta yang cukup. Layanan seperti ZooKeeper dan etcd menggunakan consensus untuk metadata, kepemilikan, dan notifikasi. Bila aplikasi dapat menerima hasil lebih lemah, multi-leader atau leaderless dapat menawarkan trade-off availability dan performance yang lebih sesuai.

## Ilustrasi tambahan — Bedah kasus — Apakah nama pengguna benar-benar berhasil dipesan?

Kepemilikan nama memerlukan satu keputusan atomic yang menguji dan menetapkan pemilik.

**Penjelasan tambahan untuk hlm. 402–416 dan 425–439.** Dua client mencoba mendaftarkan nama yang sama. API mula-mula menjalankan GET lalu PUT. Bahkan bila masing-masing operasi linearizable, dua GET dapat sama-sama melihat nama kosong sebelum salah satu PUT berjalan. Aturan “satu nama satu pemilik” membutuhkan satu operasi bersyarat yang mencakup pemeriksaan dan klaim, misalnya create-if-absent pada penyimpanan dengan jaminan yang sesuai.

```text
awal nama kosong
A: [ create_if_absent("nara", A) ------ sukses ]
B:       [ create_if_absent("nara", B) -------- ditolak ]
C: sesudah A menerima sukses → baca pemilik → A
```

Bayangkan setiap operasi mempunyai satu titik efek di dalam interval pemanggilannya. Untuk hasil di atas kita dapat menaruh titik A sebelum B. Jika B juga sukses, tidak ada urutan legal yang menjelaskan keduanya. Jika C mulai setelah respons A dan memperoleh “kosong”, read C juga tidak dapat ditempatkan pada titik yang sah, selama tidak ada penghapusan. Pemeriksaan interval membuat istilah konsistensi dapat dibahas lewat hasil yang benar-benar dilihat pengguna.

**Mengapa leader saja belum cukup?** Bayangkan lima replica terbelah menjadi kelompok dua dan tiga. Leader lama ada di kelompok dua. Mayoritas dapat memilih leader baru menurut aturan protokol dan mencatat klaim A. Leader lama belum mendengar pergantian itu. Jika ia bebas mengonfirmasi klaim B atau menjawab bahwa nama kosong, client memperoleh riwayat yang saling bertentangan. Consensus menggabungkan pemilihan leader, aturan log, dan quorum commit. Jalur read perlu bukti tersendiri bahwa node yang menjawab masih berwenang dan telah menerapkan state yang relevan.

**Keputusan desain.** Tempatkan koordinasi pada operasi yang menegakkan kepemilikan. Halaman saran nama dapat memakai index tertinggal selama UI memperlakukan hasil sebagai indikasi sementara dan menyampaikan hasil create-if-absent sebagai keputusan akhir. Saat partition, respons “belum dapat memastikan” lebih akurat daripada konfirmasi yang tidak dapat dipertahankan.

**Latihan.** Apakah mengganti nama dengan UUID menyelesaikan benturan dua pengguna yang memilih “nara”? **Pembahasan.** UUID bisa mengidentifikasi kedua akun dengan aman. Constraint masih melekat pada atribut nama. Tim harus menentukan siapa yang berhak memberi keputusan tunggal untuk atribut tersebut.

### Key takeaways

- Linearizability memberi ilusi satu salinan yang memperbarui tiap objek pada satu saat di antara pemanggilan dan respons.
- Lamport clock memajukan counter lokal dan memperhitungkan counter pesan masuk.
- Layanan koordinasi mengelola metadata kecil seperti membership, kepemilikan dan konfigurasi.

**Perspektif praktis.** Pada reservasi nama akun, tempatkan keputusan kepemilikan pada operasi conditional write yang linearizable. Pisahkan keputusan itu dari pencarian profil yang boleh tertinggal.

### Active recall

1. Apa beda ID unik dan ID terurut waktu nyata?
2. Mengapa minority partition tidak bebas memilih keputusan?

### Jawaban singkat

1. Keunikan hanya menghindari tabrakan.
2. Keputusan tanpa quorum bisa bertentangan dengan keputusan mayoritas.

## References

Daftar pustaka pada akhir PDF memuat rujukan asli untuk pendalaman.
