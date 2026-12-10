---
title: "Chapter 6 — Measuring and Governing Architecture Characteristics"
---

# Chapter 6 — Measuring and Governing Architecture Characteristics

Sumber: `6Fundamentals of Software Architecture.pdf`, hlm. cetak 81–93.

Di [Chapter 5](05-chapter-05.md), tim kedai memilih kemampuan yang penting saat makan siang. Kini tim merilis versi baru. Semua tes fitur lulus, tetapi beberapa pelanggan menunggu lama untuk mendapat konfirmasi. Bukti apa yang bisa membedakan masalah itu dari variasi biasa? Bab ini menghubungkan dua pekerjaan architect: menentukan ukuran yang mewakili kebutuhan pengguna dan memeriksa ukuran itu setiap kali sistem berubah.

## Measuring Architecture Characteristics

**Isi buku (hlm. 81–82).** Kata seperti *cepat* atau *agile* tidak memiliki satuan bawaan. Dua tim bisa menggunakan istilah yang sama untuk kejadian berbeda. Sebagian karakteristik juga merupakan gabungan kemampuan lain. Agar “agility” dapat diperiksa, misalnya, uraikan peran modularity, testability, dan deployability. Sepakati apa yang diukur bersama orang yang membangun, mengoperasikan, dan menggunakan sistem.

**Ilustrasi tambahan.** Tim API mengukur waktu sampai server mengirim respons, sedangkan pengelola kedai menghitung sampai konfirmasi terlihat di ponsel. Keduanya memperoleh angka yang benar. Untuk menyelidiki keluhan pelanggan, ukur dari ketukan *Pesan* hingga konfirmasi tampil. Simpan durasi API sebagai ukuran pendukung agar tim bisa melokalisasi keterlambatan.

### Operational Measures

**Isi buku (hlm. 82–83).** Ukuran operasional mengamati sistem yang berjalan. Tentukan kejadian awal dan akhir, populasi permintaan, kondisi beban, serta bagian distribusi yang relevan. Rata-rata menggambarkan keseluruhan sampel tetapi dapat menyamarkan pengalaman buruk sebagian pengguna. Maksimum mengungkap kasus terlama, sementara frekuensi kejadian membantu tim menilai luas dampaknya.

**Ilustrasi tambahan.** Dalam satu interval, 99 konfirmasi tiba dalam 100 ms dan satu membutuhkan 1.000 ms. Rata-ratanya hanya 109 ms. Dengan anggaran rata-rata 150 ms, versi ini lolos walaupun satu pelanggan menunggu sepuluh kali lebih lama. Hitung juga proporsi konfirmasi di atas 500 ms. Hasilnya 1 dari 100. Apakah itu dapat diterima bergantung pada janji layanan dan volume transaksi.

**Contoh adaptasi buku.** Tim streaming dapat membandingkan beban aktual dengan rentang yang diprediksi dari riwayat. Jika beban menyimpang, selidiki dua kemungkinan: layanan memang bermasalah, atau modelnya sudah tidak mewakili kebiasaan pengguna. Periksa perubahan trafik dan dampaknya pada pengguna sebelum menarik kesimpulan.

**The Many Flavors of Performance (hlm. 83).** *Performance budget* menetapkan batas pada bagian tertentu dari pengalaman pengguna. Di ponsel, waktu sampai konten pertama terlihat (*first contentful paint*) dan jumlah byte yang harus diunduh menjawab pertanyaan berbeda dari durasi API. Menambahkan pustaka besar dapat memperlambat tampilan awal pada jaringan sempit walaupun respons server sama cepatnya.

### Structural Measures

**Isi buku (hlm. 83–85).** Ukuran struktural memeriksa sifat kode, misalnya kompleksitas alur kontrol. Setiap metrik menangkap dimensi tertentu. Seperti ukuran coupling di [Chapter 3](03-chapter-03.md), angka yang tampak buruk menunjukkan lokasi yang perlu dibaca lebih cermat.

**Cyclomatic Complexity (hlm. 84).** Cyclomatic Complexity (CC) mengukur jumlah jalur independen pada graf alur kontrol. Simpul mewakili blok atau titik kontrol, dan sisi mewakili perpindahan di antaranya. Untuk satu graf method terhubung dengan satu titik keluar, rumusnya **CC = E − N + 2**. Untuk gabungan graf dengan P komponen terhubung, bentuk umumnya **E − N + 2P**. Pada method dengan percabangan biner sederhana, cara cepatnya adalah satu ditambah jumlah keputusan.

**Ilustrasi tambahan.** Saat menghitung ongkir, method pertama-tama memeriksa apakah pelanggan memilih pickup. Jika ya, ongkir nol. Jika tidak, method memeriksa apakah alamat masuk zona lokal, lalu memilih tarif lokal atau tarif luar zona. Ada dua keputusan dan tiga jalur independen, sehingga CC = 3. Tiga tes dengan input pickup, pengantaran lokal, dan pengantaran luar zona melewati ketiga jalur. Tiap tes masih perlu memeriksa nilai tarifnya.

**What's a Good Value for Cyclomatic Complexity? (hlm. 85).** Penulis menyebut angka di bawah 10 sebagai patokan yang sering digunakan dan menyatakan preferensi mereka sendiri di bawah 5, dengan mempertimbangkan domain. CC tidak membedakan kompleksitas esensial aturan ongkir dari kerumitan yang muncul akibat implementasi. Ketika CC meningkat, telusuri apakah perubahan itu memperkenalkan aturan bisnis baru atau menduplikasi aturan lama. Praktik TDD dapat membantu karena setiap tes mendorong perumusan perilaku yang lebih kecil dan kohesif.

### Process Measures

**Isi buku (hlm. 86).** Proses pengembangan juga memberi bukti tentang karakteristik arsitektur. Untuk *deployability*, amati durasi deployment, proporsi deployment yang berhasil, serta masalah yang muncul setelah rilis. Untuk *testability*, coverage memberi tahu bagian kode yang pernah dijalankan tes. Kekuatan pemeriksaannya bergantung pada apa yang benar-benar diverifikasi.

**Ilustrasi tambahan.** Tes menjalankan ketiga jalur ongkir dan coverage mencapai 100%. Ubah tarif lokal dari 5.000 menjadi 50.000 di lingkungan uji. Jika semua tes tetap hijau, tambahkan assertion tentang jumlah yang harus dibayar, lalu pulihkan implementasinya. Bila menguji satu aturan selalu memerlukan deployment seluruh aplikasi, isolasi modul ongkir dapat mempercepat pengujian dan memperkecil lingkup rilis. Di sinilah ukuran proses dapat mengarahkan keputusan struktur.

## Governance and Fitness Functions

**Isi buku (hlm. 86–87).** Sesudah prioritas disepakati, tim perlu menjaga keputusan itu sepanjang perubahan berikutnya. Deadline fitur terlihat langsung, sedangkan kerugian akibat batas modul yang terkikis sering baru terasa kemudian. *Architectural governance* mencakup cara tim mengarahkan pekerjaan dan memeriksa apakah struktur serta kualitas sistem masih sesuai tujuan.

### Governing Architecture Characteristics

**Isi buku (hlm. 86–87).** Otomasi yang berkembang melalui continuous integration (CI) dan DevOps memungkinkan tim memeriksa keputusan arsitektur dalam alur kerja sehari-hari. Pemeriksaan yang dekat dengan perubahan membantu developer menghubungkan hasil dengan baris kode atau dependensi yang baru ditambahkan.

**Ilustrasi tambahan.** Tim menyepakati bahwa Controller mengakses data lewat Service. Developer kemudian menambahkan referensi langsung ke Persistence untuk mempercepat pencarian pesanan. Fitur masih berhasil dalam tes biasa. Bila pemeriksaan dependensi berjalan saat build, developer memperoleh nama lapisan yang melanggar aturan ketika konteks perubahan masih segar.

### Fitness Functions

**Isi buku (hlm. 87–88).** *Architectural fitness function* adalah mekanisme yang menilai secara objektif apakah satu atau beberapa karakteristik arsitektur masih terpenuhi. Istilahnya berasal dari komputasi evolusioner. Pada contoh optimasi rute dalam buku, jarak, biaya, dan waktu perjalanan dapat dinilai secara terpisah. Demikian pula, tim perangkat lunak memilih penilaian sesuai dengan tujuan. Tes struktur, monitor produksi, atau eksperimen kegagalan dapat menjalankan peran ini.

**Pembahasan.** Ukuran “rata-rata respons 109 ms” menyatakan hasil observasi. Untuk menjadikannya pemeriksaan yang dapat ditindaklanjuti, sepakati kondisi beban, batas, kapan pemeriksaan berjalan, dan siapa yang menyelidiki penyimpangan. Pemeriksaan dependensi punya bentuk lebih sederhana: inputnya graf referensi, dan aturannya menyatakan hubungan yang diizinkan.

#### Cyclic dependencies

**Isi buku (hlm. 88–89).** Siklus terbentuk ketika serangkaian dependensi membawa modul kembali kepada dirinya sendiri. IDE dapat memudahkan penambahan import yang tampak wajar satu per satu. Setelah siklus terbentuk, mengambil satu komponen untuk digunakan ulang dapat ikut menarik semua komponen dalam lingkaran. Contoh buku menggunakan JDepend untuk memeriksa dependensi package saat build.

![Checkout depends on Pricing, which depends on Tax. A new dependency from Tax back to Checkout closes the cycle.](visual/06-dependency-cycle.svg)

*Ilustrasi tambahan berdasarkan Figure 6-3, hlm. 89.* Awalnya Checkout memakai Pricing, lalu Pricing memakai Tax. Ketika Tax mengambil alamat dari Checkout, panah baru menutup siklus. Kini pemakaian ulang Tax menarik Checkout, lalu Pricing, dan akhirnya Tax kembali. Jika Tax sebenarnya hanya membutuhkan wilayah pajak, kirim wilayah itu sebagai masukan. Aturan siklus dapat lolos kembali tanpa menghilangkan perhitungan pajak.

#### Distance from the Main Sequence fitness function

**Isi buku (hlm. 90).** Jarak D yang dibahas di Chapter 3 dapat dihitung per package dan dibandingkan dengan toleransi yang disepakati. Pada Example 6-3, nilai acuan 0 dan toleransi 0,5 merupakan pilihan proyek. Jika sebuah package berubah dari D = 0,40 ke 0,60, pemeriksaan dengan toleransi itu gagal. Tinjau perubahan dependensi dan abstraksinya bersama developer sebelum memutuskan tindakan. Menggeser angka dengan menambahkan interface yang tidak berguna justru menyimpang dari tujuan pemeriksaan.

**Aturan lapisan (hlm. 90–92).** ArchUnit dalam contoh Java memeriksa lapisan mana yang boleh mengakses lapisan lain. NetArchTest dalam contoh .NET memeriksa apakah Presentation bergantung langsung pada Data. Graf dapat bebas dari siklus sekaligus melanggar aturan lapisan: panah Controller → Persistence melewati Service tanpa harus membentuk jalur kembali. Karena itu, tulis pemeriksaan sesuai sifat yang ingin dijaga.

**Ilustrasi tambahan — jalankan fitness function.** [LayerFitness.java](java/LayerFitness.java) memeriksa pasangan lapisan pada graf kecil. Dua dependensi awal adalah Controller → Service dan Service → Persistence. Potongan berikut membandingkan setiap sisi dengan daftar hubungan yang diizinkan:

```java
if (!ALLOWED.contains(edge)) {
    System.err.println("FAIL: forbidden dependency " + edge);
    System.exit(1);
}
```

Dari folder `output` dengan JDK 11+, jalankan dua percobaan berikut secara terpisah:

```sh
java java/LayerFitness.java
java java/LayerFitness.java Controller:Persistence
```

Percobaan pertama mencetak `PASS: 2 dependencies checked` dan selesai dengan exit code 0. Argumen pada percobaan kedua menambahkan akses langsung. Hasilnya `FAIL: forbidden dependency Controller:Persistence` dengan exit code 1, sehingga CI dapat menandai build gagal. Hapus argumen untuk kembali ke keadaan awal. Program memeriksa graf masukan. Pada aplikasi nyata, alat seperti ArchUnit membaca dependensi dari kelas yang dianalisis sehingga import baru ikut diperiksa.

**Menguji aturan dan ketahanan saat runtime (hlm. 92–93).** Tim dapat mengejar angka coverage dengan tes tanpa assertion. Pemeriksaan keberadaan assertion menangkap kelalaian sederhana, tetapi assertion yang salah sasaran masih dapat lolos. Coba perubahan perilaku yang diketahui keliru untuk melihat apakah tes bereaksi.

Dalam contoh historis Netflix, *Chaos Monkey* dan keluarga *Simian Army* menguji ketahanan di lingkungan operasi. *Latency Monkey* menambahkan keterlambatan dan *Chaos Kong* mensimulasikan gangguan berskala besar. *Conformity Monkey* memeriksa kepatuhan layanan terhadap aturan operasi, *Security Monkey* memeriksa konfigurasi, dan *Janitor Monkey* mencari instans yang sudah tidak digunakan. **Ilustrasi tambahan.** Untuk kedai, perlambat penyedia peta tiruan di lingkungan uji, kirim pesanan pickup, lalu periksa apakah pelanggan mendapat konfirmasi dan alamat kedai dalam waktu yang disepakati. API yang tetap hidup saja belum membuktikan alur pesanan berhasil.

Penulis menutup bab dengan analogi checklist profesional (hlm. 93). Pemeriksaan singkat yang berjalan pada saat yang tepat membantu tim menjaga keputusan penting di tengah banyak prioritas. Pastikan developer memahami risiko yang dijaga dan dapat menjelaskan arti kegagalannya.

## Rangkuman belajar

- Mulai dari kejadian yang dialami pengguna. Rata-rata, kasus terlama, dan proporsi pelanggan yang melewati batas memberi informasi yang berbeda.
- Hubungkan angka struktur dan proses dengan perilaku nyata. CC mengungkap jalur independen, coverage menunjukkan kode yang disentuh, dan assertion menentukan hasil yang diuji.
- Pilih fitness function sesuai risiko. Siklus dependensi, akses lintas lapisan, dan kegagalan layanan eksternal membutuhkan pemeriksaan yang berbeda.

## Pertanyaan active recall

1. Jika rata-rata konfirmasi tetap di bawah 150 ms, data apa yang dapat membuktikan sebagian pelanggan tetap mengalami masalah?
2. Method ongkir memiliki CC = 3 dan seluruh jalurnya dilewati tes. Bagaimana menguji apakah kesalahan tarif akan terdeteksi?
3. Pemeriksaan siklus lulus setelah Controller mengakses Persistence langsung. Mengapa itu masuk akal?
4. Ketika monitor menyatakan trafik berada di luar prediksi, dua hipotesis apa yang harus dibedakan?

## Jawaban singkat

1. Periksa distribusi waktu yang dialami pelanggan, khususnya jumlah dan proporsi konfirmasi yang melewati batas. Kelompokkan berdasarkan kondisi relevan seperti jam makan atau jaringan ponsel.
2. Ubah satu tarif secara terkontrol dan periksa apakah assertion yang sesuai gagal. Pulihkan tarif setelah percobaan.
3. Panah langsung itu dapat tetap searah. Pemeriksaan akses antarlapisan dibutuhkan untuk mendeteksi jalur yang melewati Service.
4. Sistem mungkin mengalami masalah operasi, atau pola penggunaan yang wajar telah berubah sehingga modelnya perlu diperbarui. Bandingkan dengan hasil transaksi dan riwayat trafik.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 6, hlm. 81–93. Figure 6-1 membahas kompleksitas alur, Figures 6-2–6-4 dan Examples 6-2–6-5 membahas mekanisme governance. [Indeks materi](index.md).

