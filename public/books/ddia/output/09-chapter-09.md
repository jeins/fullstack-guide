---
title: "9. The Trouble with Distributed Systems"
---

# 9. The Trouble with Distributed Systems

Sumber: 9Designing Data-Intensive Applications.pdf. Rujukan di bawah memakai halaman cetak.

Contoh disampaikan dengan redaksi sendiri. Angka dan nama dalam simulasi digunakan untuk memperjelas mekanisme.

## Overview

**Konsep dari buku (hlm. 345).** Sistem terdistribusi terdiri dari proses yang memperoleh informasi tentang proses lain melalui jaringan. Informasi itu dapat terlambat atau hilang. Akibatnya, apa yang terjadi di mesin tujuan dan apa yang diketahui pemanggil sering berbeda.

**Contoh.** Aplikasi pembayaran dapat mengalami timeout setelah bank mencatat pembayaran tetapi sebelum balasan diterima.

## Faults and Partial Failures

**Konsep dari buku (hlm. 346).** Partial failure berarti sebagian komponen gagal atau melambat sementara komponen lain tetap bekerja. Perilaku lokal yang normal belum cukup untuk menyimpulkan keadaan seluruh layanan.

**Contoh.** Metadata foto sudah tersimpan ketika worker thumbnail berhenti. Pengguna lain masih dapat mengunggah foto.

Ambil operasi unggah foto. Metadata berhasil ditulis, permintaan membuat thumbnail tersendat, dan client hanya melihat timeout. Proses utama masih dapat melayani foto lain. Untuk memulihkan foto ini, simpan identitas pekerjaan dan state yang dapat diperiksa kembali. Restart serentak semua layanan berisiko mengganggu pekerjaan sehat tanpa menjawab apakah thumbnail tadi sebenarnya sudah selesai.

## Unreliable Networks

**Konsep dari buku (hlm. 347).** Jaringan menyampaikan pesan dengan kemungkinan kehilangan dan penundaan. Kegagalan pada perjalanan pergi, proses di tujuan, atau perjalanan balasan dapat terlihat sama bagi pengirim.

**Contoh.** Jika konfirmasi pesanan tidak muncul, lihat dua kemungkinan: permintaan belum sampai, atau pesanan sudah dibuat tetapi balasannya hilang.

### The Limitations of TCP

**Konsep dari buku (hlm. 348).** TCP mengatur aliran byte agar diterima berurutan pada koneksi. Konfirmasi transport menyangkut penerimaan byte oleh stack jaringan. Untuk mengetahui apakah operasi bisnis berhasil, pengirim memerlukan konfirmasi dari aplikasi pada tahap yang relevan.

**Contoh.** Mesin dapat mengakui byte lalu crash sebelum database menulis order.

Ikuti satu pesan sampai tujuannya. TCP pada host tujuan dapat mengakui penerimaan byte sebelum aplikasi membacanya. Aplikasi dapat membacanya lalu crash sebelum commit. Aplikasi juga dapat commit lalu crash sebelum membalas. Hanya keadaan terakhir menghasilkan efek durable, tetapi ketiganya bisa berakhir dengan putus koneksi. Jawaban pada level aplikasi harus menyatakan pencapaian yang dibutuhkan pemanggil, misalnya ID transaksi committed.

### Network Faults in Practice

**Konsep dari buku (hlm. 350).** Gangguan jaringan dapat terbatas pada jalur tertentu atau hanya satu arah. Diagnosis perlu mencatat siapa mencoba menghubungi siapa dan apakah kegagalan tetap terjadi dari lokasi lain.

**Contoh.** A gagal menghubungi B, tetapi C dapat melakukan query ke B. Ini alasan untuk memeriksa jalur A–B sebelum menyatakan B mati.

Dari node A, B tidak dapat dijangkau. Dari node C, B masih melayani request. Mencatat “B mati” menghilangkan informasi penting tentang arah pemeriksaan. Catat pasangan asal–tujuan, waktu mulai, deadline, dan lokasi balasan terakhir terlihat. Perbandingan lintas jalur membantu membedakan masalah endpoint dari gangguan link atau perutean.

### Fault Detection

**Konsep dari buku (hlm. 351).** Failure detector memakai pengamatan seperti heartbeat untuk memperkirakan apakah peserta masih tersedia. Detektor harus mengambil tindakan atas informasi yang belum lengkap, sehingga dapat salah mencurigai proses yang sehat.

**Contoh.** Tiga heartbeat yang hilang dapat memulai pemilihan leader. Mekanisme terpisah harus memastikan leader lama tidak bisa terus mengonfirmasi write.

Misalkan B mengirim heartbeat tiap detik. A tidak menerima tiga heartbeat berturut-turut. A boleh memulai prosedur failover menurut kebijakannya, tetapi keputusan keselamatan memerlukan mekanisme terpisah untuk mencegah B lama tetap berwenang. Kasus yang lebih sulit adalah node yang masih mengirim heartbeat sambil hampir tidak mampu menyelesaikan query. Probe yang menempuh jalur pekerjaan nyata membantu mendeteksi degradasi seperti ini.

### Timeouts and Unbounded Delays

**Konsep dari buku (hlm. 352).** Timeout adalah batas menunggu yang dipilih aplikasi. Waktu respons sebenarnya mencakup waktu jaringan, antrean dan kerja server. Dalam jaringan tanpa batas delay yang diketahui, timeout memberi alasan berhenti menunggu, bukan bukti operasi belum berjalan.

**Contoh.** Request dengan kerja CPU 5 ms tetap bisa timeout setelah mengantre 600 ms.

Misalkan request membutuhkan 5 ms CPU, tetapi menunggu 600 ms di antrean. Timeout 200 ms menghasilkan retry sebelum request pertama diproses. Jika keduanya tetap bekerja, antrean makin panjang dan lebih banyak client mengulang. Ukur waktu antre terpisah dari waktu eksekusi. Gunakan deadline menyeluruh, batas retry, backoff dan identitas request stabil agar pemulihan client tidak menghabiskan kapasitas server.

**Ilustrasi tambahan · Dua riwayat dengan timeout yang sama**

![Dua riwayat dengan timeout yang sama](visual/ch09-1.svg)

Dari sisi klien, kedua riwayat berakhir dengan gejala sama. Mengulang permintaan secara aman membutuhkan identitas operasi atau cara memeriksa hasil sebelumnya.

### Synchronous Versus Asynchronous Networks

**Konsep dari buku (hlm. 355).** Jaringan sinkron memiliki batas waktu pengiriman yang dapat diandalkan menurut modelnya. Pada jaringan asinkron, protokol tidak boleh bergantung pada batas seperti itu. Pemakaian kapasitas secara bersama membuat durasi antrean berubah sesuai beban.

**Contoh.** Slot yang dicadangkan untuk satu panggilan dapat menjaga waktu kirim stabil. Paket pada jaringan bersama perlu menunggu paket pengguna lain saat link penuh.

Pada jaringan dengan kapasitas dan slot waktu yang dicadangkan, sebuah aliran mendapat bagian terjadwal bahkan ketika pemakai lain sibuk. Slot kosong pada aliran yang sedang diam dapat menjadi kapasitas terbuang. Packet switching membiarkan aliran lain memakai kapasitas itu, sehingga paket sewaktu-waktu harus mengantre. Pilihan ekonomi ini menjelaskan mengapa janji delay maksimum jauh lebih berat daripada target p99.

## Unreliable Clocks

**Konsep dari buku (hlm. 358).** Clock lokal mengukur waktu dengan tingkat kesalahan tertentu. Dua mesin dapat berbeda walaupun keduanya rutin melakukan sinkronisasi. Urutan nilai jam saja bisa berbeda dari urutan sebab-akibat.

**Contoh.** Pengguna B mengubah data setelah melihat edit A. Bila jam B tertinggal, timestamp B bisa lebih kecil.

### Monotonic Versus Time-of-Day Clocks

**Konsep dari buku (hlm. 359).** Time-of-day clock memberi perkiraan waktu kalender. Monotonic clock memberi urutan lokal yang cocok untuk mengukur waktu berlalu. Koreksi waktu kalender dapat memajukan atau memundurkan pembacaan pada mesin yang sama.

**Contoh.** Jika pukul 10:00:02 dikoreksi menjadi 10:00:01, pengurangan dua waktu kalender memberi durasi negatif.

Timer mencatat pukul 10:00:02 lalu pukul 10:00:01 setelah penyesuaian clock. Pengurangan memberi durasi negatif. Ukur durasi satu proses dengan monotonic clock. Untuk mencocokkan log lintas host, simpan waktu kalender bersama request ID dan urutan operasi. Dua nilai monotonic dari host berbeda memiliki titik awal lokal dan tidak dapat langsung dibandingkan.

### Clock Synchronization and Accuracy

**Konsep dari buku (hlm. 360).** Sinkronisasi clock memperkirakan selisih terhadap sumber waktu menggunakan pesan yang juga mengalami delay. Akurasi bergantung pada perangkat, jaringan dan berapa lama mesin berjalan sejak sinkronisasi terakhir.

**Contoh.** Jika perjalanan pergi dan pulang sangat berbeda, membagi round trip menjadi dua dapat menghasilkan estimasi offset yang keliru.

### Relying on Synchronized Clocks

**Konsep dari buku (hlm. 362).** Algoritme yang memakai jam untuk mengurutkan write atau mengambil snapshot membutuhkan batas kesalahan waktu. Dua estimasi yang rentangnya bertumpang tindih tidak selalu dapat diurutkan berdasarkan waktu fisik.

**Contoh.** Untuk rentang [100,110] ms dan [106,116] ms, ada kemungkinan A lebih dulu maupun B lebih dulu.

Anggap timestamp A memiliki interval ketidakpastian [100,110] ms dan B [106,116] ms. Interval beririsan, sehingga timestamp saja tidak menentukan mana kejadian lebih awal. Jika B berada di [112,120], urutan fisik dapat disimpulkan selama batas ketidakpastian valid. Sistem yang memakai waktu untuk snapshot global harus mempertahankan asumsi itu atau menunggu sampai ketidakpastian terlewati. Monitoring sinkronisasi menjadi bagian dari jaminan data.

### Process Pauses

**Konsep dari buku (hlm. 366).** Proses dapat berhenti dijadwalkan untuk sementara dan kemudian meneruskan baris kode berikutnya. Selama jeda itu, peserta lain mungkin sudah mengganti pemilik resource atau mengakhiri lease.

**Contoh.** Worker dapat berhenti sesudah memeriksa lease tetapi sebelum sempat mengirim write.

Proses yang menjalani garbage collection panjang tidak sempat mengirim heartbeat atau memperbarui lease. Saat ia berjalan lagi, baris kode berikutnya tetap dieksekusi. Membandingkan waktu sebelum write masih menyisakan celah karena pause berikutnya bisa terjadi di antara pemeriksaan dan pengiriman. Lihat diagram fencing setelah Summary untuk kasus yang juga berlaku ketika paket, bukan proses, tertunda.

## Knowledge, Truth, and Lies

**Konsep dari buku (hlm. 371).** Node hanya mengetahui kejadian lokal dan pesan yang diterimanya. Keputusan yang memerlukan kewenangan bersama harus ditetapkan oleh protokol yang tetap aman meski pengamatan peserta berbeda.

**Contoh.** A merasa masih leader karena belum menerima pesan pergantian. Di sisi lain jaringan, mayoritas sudah memilih B.

### The Majority Rules

**Konsep dari buku (hlm. 372).** Keputusan mayoritas mengandalkan perpotongan dua himpunan yang masing-masing berisi lebih dari separuh anggota tetap. Peserta dalam irisan harus menyimpan informasi dan mengikuti aturan protokol agar keputusan lama dihormati.

**Contoh.** Dua kelompok berukuran tiga di cluster lima node tidak dapat sepenuhnya terpisah.

Dalam cluster lima anggota tetap, mayoritas berisi tiga. Kelompok {A,B,C} dan {C,D,E} beririsan pada C. Agar irisan itu bermanfaat, C harus mengikuti aturan protokol dan mengingat keputusan yang wajib bertahan setelah restart. Dengan konfigurasi anggota yang bebas berubah, mayoritas lama dan baru bisa tidak beririsan. Perubahan keanggotaan sendiri perlu prosedur yang menjaga kesinambungan keputusan.

### Distributed Locks and Leases

**Konsep dari buku (hlm. 373).** Distributed lock memberi satu pemilik hak memakai resource. Lease membatasi hak itu sampai masa berlakunya habis. Tujuan write perlu cara mengenali pemilik lama yang masih mengirim operasi sesudah masa tersebut.

**Contoh.** Storage dapat menolak write bertoken 7 jika sudah menerima write dari pemilik bertoken 8.

**Ilustrasi tambahan · Storage menolak penulis lama**

![Storage menolak penulis lama](visual/ch09-2.svg)

Perlindungan berada di titik tulis. Setelah menerima token 8, storage menolak token 7 meskipun proses lama masih merasa memiliki lease.

**Contoh Java · [FencedStore.java](java/FencedStore.java)**

Storage menyimpan token terbesar yang pernah diterima. Pemeriksaan token dan perubahan nilai berlangsung dalam satu operasi. Di sini synchronized hanya melindungi satu objek JVM. Dalam layanan durable, simpan token dan nilai secara atomik serta gunakan penerbit token yang menjamin urutan per resource.

```java
class FencedStore {
    private long highest = -1;
    private String value = "awal";

    synchronized boolean write(long token, String next) {
        if (token < highest) return false;
        highest = token;
        value = next;
        return true;
    }
    public static void main(String[] args) {
        var store = new FencedStore();
        System.out.println("Token 8 diterima: " + store.write(8, "baru"));
        System.out.println("Token 7 diterima: " + store.write(7, "lama"));
        System.out.println("Nilai akhir: " + store.value);
    }
}
```

Dari folder `java/`, jalankan `java FencedStore.java` dengan JDK 17 atau lebih baru. Hasilnya terlihat di bawah.

```text
Token 8 diterima: true
Token 7 diterima: false
Nilai akhir: baru
```

### Byzantine Faults

**Konsep dari buku (hlm. 377).** Byzantine fault berarti peserta dapat menyimpang dari protokol dengan memberi informasi salah atau bertentangan kepada peserta berbeda. Protokol untuk proses yang hanya berhenti biasanya tidak tahan terhadap perilaku itu.

**Contoh.** Satu pengirim melaporkan keputusan X ke A dan keputusan Y ke B untuk langkah yang sama.

Node yang crash berhenti menjawab. Node Byzantine dapat menyampaikan nilai X kepada A dan nilai Y kepada B untuk langkah yang sama. Mengulang request ke pengirim itu tidak menyelesaikan perbedaan kesaksian. Nyatakan siapa yang dipercaya dan kerusakan apa yang perlu ditoleransi. Checksum dapat mendeteksi sebagian korupsi acak. Ia sendiri tidak memberi kesepakatan antarpeserta yang menerima laporan berbeda.

### System Model and Reality

**Konsep dari buku (hlm. 380).** System model menyatakan asumsi tentang kegagalan, waktu, komunikasi, dan penyimpanan. Safety mendefinisikan hasil yang dilarang, sedangkan liveness menyatakan kapan sistem harus dapat melanjutkan pekerjaan.

**Contoh.** Storage yang selalu menolak write mencegah write usang tetapi tidak pernah menyelesaikan pekerjaan pengguna.

Contoh safety: dua generasi worker tidak boleh membuat hasil lama menggantikan hasil baru. Contoh liveness: sesudah jaringan stabil, suatu worker akhirnya menyelesaikan pekerjaan. Menolak semua write memenuhi properti pertama secara hampa dan melanggar tujuan kedua. Dalam review, nyatakan setelah gangguan apa kemajuan diharapkan kembali dan state apa yang diasumsikan tetap durable setelah crash.

### Formal Methods and Randomized Testing

**Konsep dari buku (hlm. 384).** Formal methods memeriksa rancangan melalui spesifikasi dan kemungkinan urutan kejadian. Randomized testing menjelajahi berbagai jadwal atau gangguan pada implementasi. Keduanya menilai lapisan yang berbeda dari klaim correctness.

**Contoh.** Kasus dua worker dan satu lease dapat dimodelkan dahulu, kemudian diuji dengan sengaja menahan pesan dari worker lama.

Model checking mengeksplorasi urutan kejadian pada model kecil, misalnya dua worker, satu lease dan pesan tertunda. Fault injection menjalankan implementasi sambil memutus koneksi atau menghentikan proses. Simulasi deterministik mengendalikan waktu dan penjadwalan agar seed yang sama dapat mengulang insiden. Sebuah counterexample dari model menguji desain. Sebuah trace produksi menguji asumsi apakah implementasi dan dunia nyata mengikuti model.

## Summary

**Isi buku, hlm. 388–389.** Komunikasi, pengukuran waktu, dan eksekusi proses memiliki ketidakpastian masing-masing. Paket dan balasan bisa terlambat atau hilang. Jam mesin dapat berbeda atau dikoreksi secara tiba-tiba. Proses dapat berhenti sementara, dianggap mati oleh pihak lain, lalu melanjutkan pekerjaan lama.

Partial failure membuat sebagian sistem tetap hidup sementara status komponen lain tidak jelas. Timeout membantu mengambil tindakan tetapi tidak membedakan node mati dari jaringan terganggu. Node yang hidup namun terlalu lambat bahkan lebih sulit dideteksi. Karena mesin berbagi informasi hanya melalui komunikasi, keputusan penting sering memerlukan bukti dari beberapa peserta, misalnya quorum.

Satu mesin menghindari sebagian besar masalah ini bila kapasitas dan kebutuhan layanan mengizinkan. Distribusi tetap bernilai untuk toleransi kegagalan dan kedekatan geografis. Batas waktu keras dapat diwujudkan dengan resource khusus dan asumsi lebih ketat, dengan biaya dan konsekuensi utilisasi. Sistem produksi yang telah teruji mengemas banyak penanganan kegagalan tersebut. Chapter berikutnya membahas cara mempertahankan jaminan data saat komponen mengalami gangguan.

## Ilustrasi tambahan — Bedah kasus — Worker berhenti sesaat, lalu menimpa hasil baru

Lease dapat kedaluwarsa saat pemegang lama masih memiliki pekerjaan yang belum sampai ke storage.

**Penjelasan tambahan untuk hlm. 351–376.** Worker A mengambil lease untuk memperbarui satu file. Ia memeriksa lease, menghitung isi baru, lalu proses terhenti sementara. Kernel, runtime atau hypervisor bisa menunda eksekusi setelah pengecekan terakhir. Mesin tidak perlu rusak untuk menghasilkan insiden ini.

```text
A mendapat token 7 → pause panjang ───────────────────→ write(7)
                         lease berakhir
B mendapat token 8 → write(8) diterima storage
storage menyimpan token tertinggi 8                   → tolak 7
```

Tanpa pemeriksaan pada storage, kedua worker dapat berperilaku masuk akal menurut informasi lokalnya namun hasil lama menjadi versi final. Menambah pemeriksaan lease di A mempersempit celah waktu, tetapi pause masih bisa terjadi tepat setelah pemeriksaan. Dengan *fencing*, tujuan write memeriksa token dan menerapkan update secara atomik. Penyedia lock harus menghasilkan token yang meningkat setiap kali kepemilikan berpindah. Jika resource eksternal tidak menyediakan operasi bersyarat setara, desain ini belum memberi perlindungan yang dijanjikan.

**Tiga jam, tiga pertanyaan.** Jam kalender menjawab kapan insiden dicatat. Monotonic clock dapat mengukur berapa lama satu proses menunggu. Token menunjukkan generasi kepemilikan yang diakui resource. Timestamp kalender dari dua mesin tidak dapat menggantikan token hanya karena keduanya menampilkan milidetik. Clock bisa bergeser, dan paket yang dikirim lebih dahulu bisa tiba sesudah paket lain.

**Dua dunia yang terlihat sama.** Client mengirim instruksi lalu menunggu satu detik. Di dunia pertama, instruksi tidak pernah tiba. Di dunia kedua, tujuan sudah mengeksekusinya dan balasannya hilang. Observasi client identik. Retry aman bila operasi dapat dikenali kembali pada penerima. Menaikkan timeout mengubah frekuensi kejadian yang dilihat client, tetapi tidak membedakan kedua dunia tersebut.

**Latihan keputusan.** Rumuskan satu properti yang bisa diuji tanpa jam yang tersinkronisasi. **Pembahasan.** Setelah storage menerima token 8, write dengan token lebih rendah tidak boleh mengganti hasilnya. Uji dengan menunda proses atau pesan secara terkontrol dan periksa riwayat penerimaan pada storage. Ini menguji safety. Lamanya waktu sampai B berhasil mengambil alih menguji liveness dengan asumsi komunikasi pulih.

### Key takeaways

- Dalam partial failure, sebagian node tetap berjalan saat node lain atau jalur komunikasi bermasalah.
- Sinkronisasi clock mengestimasi offset melalui jaringan yang juga memiliki delay.
- Spesifikasi formal membantu mengeksplorasi urutan kejadian yang sulit ditemukan dalam review.

**Perspektif praktis.** Untuk writer ber-lease, uji urutan pause, expiry, pergantian owner, lalu write lama. Periksa keputusan di storage yang menerima write.

### Active recall

1. Apakah timeout membuktikan node mati?
2. Siapa yang harus memeriksa fencing token?

### Jawaban singkat

1. Timeout hanya menunjukkan respons belum datang tepat waktu.
2. Resource yang menerima operasi harus menolak token kedaluwarsa.

## References

Daftar pustaka pada akhir PDF memuat rujukan asli untuk pendalaman.
