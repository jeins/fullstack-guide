---
title: "Chapter 4 — Architectural Characteristics Defined"
---

# Chapter 4 — Architectural Characteristics Defined

Sumber: `4Fundamentals of Software Architecture.pdf`, hlm. cetak 55–65.

Dua aplikasi dapat memenuhi aturan lelang yang sama, tetapi hanya satu yang tetap menerima tawaran saat trafik memuncak. Daftar fitur menjelaskan perilaku bisnis. Untuk memilih struktur, tim juga perlu memahami kemampuan sistem yang membuat perilaku itu dapat diandalkan oleh pengguna.

## Architectural Characteristics and System Design

**Isi buku (hlm. 55–58).** Desain struktur mempertemukan analisis *architectural characteristics* dengan desain komponen logis. Tim bisa memulai dari salah satunya. Sebuah kebutuhan menjadi *architectural characteristic* bila **ketiga** kriteria berikut terpenuhi.

| Kriteria | Pertanyaan saat review | Ilustrasi tambahan pada lelang |
|---|---|---|
| Menyatakan pertimbangan di luar fungsi domain | Dalam kondisi apa fitur harus tetap bekerja? | Menerima tawaran adalah fungsi. Tetap merespons saat banyak penawar datang bersamaan adalah kemampuan. |
| Memengaruhi struktur | Bagian mana perlu disusun, dipisah, atau dihubungkan secara khusus? | Jalur analitik yang memakai kapasitas bersama dapat menghambat penerimaan tawaran. |
| Penting bagi keberhasilan aplikasi | Apa yang gagal bagi pengguna atau bisnis bila kemampuan itu hilang? | Tawaran sah yang tiba sebelum penutupan bisa terlambat diakui sehingga hasil lelang disengketakan. |

![Three questions applied to an auction: Is it a system capability? Does it shape the structure? Does success depend on it?](visual/04-characteristic.svg)

*Ilustrasi tambahan berdasarkan Figure 4-2, hlm. 57.* Pertanyaan tengah meminta bukti desain. Bila pengujian menunjukkan proses bersama sudah memenuhi kebutuhan, keputusan memisahkan analitik perlu alasan lain.

**Contoh adaptasi buku.** Semua tim perlu menangani keamanan dengan baik. Pada satu aplikasi, kontrol yang sudah tersedia dan praktik coding yang memadai dapat memenuhi kebutuhan. Bila data tertentu harus terisolasi dengan akses khusus, tim mungkin memerlukan batas layanan tersendiri. Kini ada konsekuensi struktural yang dapat ditunjukkan.

**Explicit dan implicit (hlm. 58).** Karakteristik eksplisit disebut dalam requirement atau instruksi. Karakteristik implisit perlu ditemukan lewat pengetahuan domain. Dalam perdagangan berfrekuensi tinggi, misalnya, tim dapat memahami pentingnya latensi rendah sebelum angka target tertulis. Tetap sepakati target dan kondisi ukurnya.

**The Longevity of the Term "Non-Functional Requirements" (hlm. 56).** Istilah *non-functional requirements* dan *quality attributes* juga dipakai. Penulis memilih *architectural characteristics* agar kemampuan yang menentukan keberhasilan dibahas sejak desain. Jika tim menyebutnya “nonfungsional”, tanyakan keputusan struktur apa yang dipengaruhi kebutuhan tersebut.

## Architectural Characteristics (Partially) Listed

**Isi buku (hlm. 59–64).** Kategori berikut membantu pencarian. Istilah dapat tumpang tindih dan artinya dapat berbeda antarorganisasi. Saat seseorang meminta sistem “andal”, mintalah contoh kegagalan yang masih bisa ditoleransi pengguna. Jawaban itu menentukan apakah tim perlu memeriksa waktu layanan tersedia, kebenaran hasil, atau pemulihan setelah gangguan.

### Operational Architectural Characteristics

**Isi buku (hlm. 59, Table 4-1).** Karakteristik operasional terlihat saat sistem berjalan. *Performance* menyangkut waktu respons dan laju pekerjaan pada kondisi tertentu. *Scalability* menyangkut kemampuan menghadapi pertambahan beban. *Elasticity* menyoroti kemampuan menyesuaikan kapasitas ketika beban melonjak atau surut.

**Ilustrasi tambahan.** Saat lelang ramai, halaman masih bisa dibuka (*availability*), tetapi sesekali tawaran yang telah dikonfirmasi hilang. Periksa apakah sistem memberikan hasil yang dijanjikan sepanjang periode penggunaan (*reliability*). Kirim input di batas yang diizinkan dan putuskan satu koneksi untuk menguji *robustness*. Setelah gangguan besar, *continuity* mempertanyakan bagaimana bisnis terus beroperasi, sedangkan *recoverability* menanyakan kapan layanan dan datanya kembali ke keadaan yang dapat dipercaya. Bila kegagalan juga bisa mencederai orang, akibat itu perlu dianalisis sebagai *safety*.

### Structural Architectural Characteristics

**Isi buku (hlm. 60, Table 4-2).** Struktur internal memengaruhi biaya mengubah, memperluas, memasang, dan merawat sistem. *Configurability* memungkinkan pengguna mengubah pengaturan yang disediakan. *Extensibility* menunjukkan kemudahan menambahkan perilaku baru. *Maintainability* mencakup kemampuan tim memperbaiki dan mengembangkan kode.

**Ilustrasi tambahan.** Cabang toko mengubah jam tutup di panel pengaturan. Itu menguji configurability. Menambahkan cara baru untuk menghitung ongkir menguji extensibility. Mengganti aturan ongkir lama tanpa merusak checkout menguji maintainability. Jika komponen itu dipakai produk lain, periksa *reuse*. Jika aplikasi dibawa ke lingkungan baru, pisahkan pertanyaan tentang *portability* (dapat berjalan), *installability* (mudah dipasang), dan *upgradeability* (mudah berpindah versi). *Localization* muncul saat aplikasi perlu menampilkan bahasa atau format setempat.

### Cloud Characteristics

**Isi buku (hlm. 60, Table 4-3).** Penyedia cloud menawarkan penambahan kapasitas sesuai permintaan (*on-demand scalability*), penyesuaian terhadap lonjakan (*on-demand elasticity*), dan pemisahan antarzona untuk meningkatkan availability. Persyaratan lokasi data juga dapat membatasi pemilihan region untuk privacy dan security.

**Ilustrasi tambahan.** Dua replika aplikasi dijalankan di zona berbeda, tetapi keduanya membaca satu database yang hanya tersedia di zona pertama. Matikan dependensi zona pertama dalam latihan pemulihan. Jika kedua replika gagal melayani pelanggan, penempatan aplikasi di dua zona baru memenuhi sebagian kebutuhan. Periksa lokasi serta dependensi data sebelum menjanjikan kelangsungan layanan.

### Cross-Cutting Architectural Characteristics

**Isi buku (hlm. 61–64, Table 4-4).** Kebutuhan lintas bagian mengikuti data dan tindakan pengguna di sepanjang sistem. *Authentication* memeriksa identitas. *Authorization* menentukan tindakan yang diizinkan. *Privacy* membatasi keterpaparan data, termasuk kepada pihak internal. *Security* mencakup cara menjaga data dan akses. *Archivability* serta batasan *legal* memengaruhi penyimpanan, penghapusan, dan bukti yang perlu dipertahankan.

**Ilustrasi tambahan.** Petugas berhasil masuk, tetapi hanya boleh membuka pesanan cabangnya. Periksa aturan itu pada API, ekspor laporan, dan alat dukungan. Log yang membantu menelusuri masalah (*supportability*) juga berpotensi menampilkan alamat pelanggan. Uji satu kasus dukungan menggunakan hak akses petugas yang sebenarnya. Dari sisi pelanggan, bedakan *accessibility* (misalnya checkout bisa dioperasikan dengan keyboard) dan *usability* (pelanggan dapat menyelesaikan checkout dan memahami hasilnya).

**Pengelompokan ISO menurut uraian buku (hlm. 62–64).** *Performance efficiency* menghubungkan hasil dengan waktu, kapasitas, dan sumber daya. *Compatibility* mencakup hidup berdampingan dan pertukaran informasi (*interoperability*). *Usability*, *reliability*, *security*, *maintainability*, dan *portability* masing-masing memuat pertanyaan yang lebih sempit, misalnya aksesibilitas, toleransi kegagalan, integritas, kemudahan pengujian, dan pemasangan. Kategori *functional suitability* meliputi kelengkapan, kebenaran, dan kesesuaian fungsi dengan tugas pengguna. Dalam kerangka penulis, kategori terakhir menjelaskan kebutuhan domain yang memotivasi pembuatan sistem.

**The Many Ambiguities in Software Architecture (hlm. 64).** Bangun *ubiquitous language*, yakni kosakata yang disepakati orang bisnis dan teknis. Misalnya, “dapat dipelajari” bisa merujuk pada pengguna yang belajar memakai produk atau perangkat lunak yang belajar menyesuaikan diri. Tuliskan pelaku, kondisi, dan hasil agar kedua pihak membicarakan hal yang sama.

## Trade-Offs and Least Worst Architecture

**Isi buku (hlm. 64–65).** Setiap karakteristik memerlukan waktu desain, implementasi, atau operasi. Beberapa saling memengaruhi. Contoh buku adalah perlindungan tambahan melalui enkripsi atau lapisan akses yang juga menghabiskan waktu pemrosesan. Pendekatan *least worst architecture* memilih kerugian yang masih bisa diterima pengguna dan bisnis. Upayakan keputusan yang dapat ditinjau kembali ketika bukti berubah.

**Ilustrasi tambahan.** Demi menjaga alamat pelanggan, tim membatasi akses laporan dan mengukur dampaknya pada latensi checkout saat makan siang. Jika laporan bersaing memakai koneksi yang sama, tim dapat mengatur kapasitas laporan secara terpisah. Uji ulang dengan kontrol akses tetap aktif. Keputusan layak bila perlindungan data terpenuhi dan pelanggan tetap dapat menyelesaikan transaksi dalam waktu yang disepakati.

## Rangkuman belajar

- Uji kandidat dengan tiga pertanyaan tentang kemampuan, dampak struktural, dan keberhasilan bisnis.
- Definisikan kualitas dalam skenario yang dapat diamati. Uptime tinggi masih bisa menyembunyikan hasil transaksi yang keliru.
- Sepakati biaya yang dapat diterima dan rancang perubahan secara bertahap agar pilihan bisa dievaluasi kembali.

## Pertanyaan active recall

1. Sebuah API selalu merespons, tetapi sebagian tawaran yang dikonfirmasi menghilang. Mengapa ukuran availability saja menyesatkan?
2. Kapan security menjadi alasan membuat batas komponen khusus?
3. Dua replika berjalan di zona berbeda. Gangguan tunggal apa yang masih dapat mematikan keduanya?

## Jawaban singkat

1. Ukuran itu hanya menunjukkan API dapat diakses. Uji reliability dengan mencocokkan konfirmasi yang diterima penawar dengan catatan tawaran sah.
2. Ketika perlindungan penting bagi keberhasilan aplikasi dan membutuhkan susunan khusus, misalnya isolasi data dengan jalur akses terbatas.
3. Keduanya mungkin bergantung pada database di satu zona. Uji seluruh jalur pengguna saat zona itu gagal.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 4, hlm. 55–65. Figures 4-1–4-2 dan Tables 4-1–4-4. [Indeks materi](index.md).

