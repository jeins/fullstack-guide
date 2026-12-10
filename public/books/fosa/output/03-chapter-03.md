---
title: "Chapter 3 — Modularity"
---

# Chapter 3 — Modularity

Sumber: `3Fundamentals of Software Architecture.pdf`, hlm. cetak 37–54.

Satu perubahan aturan pesanan menyentuh enam paket. Apakah tim membutuhkan lebih banyak modul, atau justru perlu menyatukan kode yang selalu berubah bersama? Bab ini menyediakan cara membaca hubungan antarpotongan kode sebelum mengubah batasnya.

## Modularity Versus Granularity

**Isi buku (hlm. 37–38).** *Modularity* membagi sistem menjadi bagian dengan tanggung jawab yang dapat dikenali. *Granularity* menentukan seberapa besar setiap bagian. Memisahkan pekerjaan yang saling membutuhkan terlalu halus dapat memperbanyak dependensi sampai layanan terpisah tetap harus dirilis bersama (*distributed monolith*).

**Ilustrasi tambahan.** Pecah perhitungan total pesanan menjadi layanan subtotal, diskon, dan pembulatan. Satu perubahan urutan diskon kini perlu dikoordinasikan pada beberapa layanan. Sebelum memisahnya, telusuri aturan mana yang berubah bersama dan berapa kali satu permintaan melintasi batas.

## Defining Modularity

**Isi buku (hlm. 38–40).** Modul adalah pengelompokan logis atas kode yang berkaitan, misalnya sekumpulan fungsi, kelas dalam Java package, atau bagian dari namespace. Batas logis dapat berada di dalam satu proses dan satu unit rilis. *Namespace* memberi identitas yang jelas kepada nama yang sama dalam konteks berbeda.

**Contoh adaptasi buku.** Kelas `Order` untuk pesanan katalog dan `Order` untuk perintah instalasi dapat dibedakan melalui nama package lengkap. Keduanya masih dapat berada dalam satu aplikasi. **Pembahasan.** Nama yang unik menyelesaikan ambiguitas referensi. Jika kedua package saling menggunakan detail internal, memindahkan salah satunya tetap sulit.

**Modular Reuse Before Classes / A Language with No Name Conflicts: Java 1.0 (hlm. 39–40).** Bahasa modular sudah mengelompokkan perilaku sebelum kelas populer. Bahasa berorientasi objek mempertahankan package atau namespace untuk pengelompokan yang lebih luas. Pada Java awal, struktur direktori membantu membedakan nama. Dengan beberapa JAR pada classpath, dua arsip dapat membawa kelas dengan nama lengkap identik. Penelusuran masalah lalu mencakup asal kelas yang dimuat.

## Measuring Modularity

**Isi buku (hlm. 40–53).** Tiga lensa menjawab pertanyaan berbeda. *Cohesion* memeriksa alasan bagian-bagian berada dalam satu modul. *Coupling* melihat dependensi yang melewati batas. *Connascence* menjelaskan kesepakatan yang memaksa bagian-bagian berubah bersama. Saat memeriksa usulan ekstraksi modul pesanan, nilai ketiganya sebelum menerima hasil pengukuran sebagai alasan untuk memecah kode.

### Cohesion

**Isi buku (hlm. 41–44).** Modul memiliki cohesion tinggi ketika bagian-bagiannya diperlukan untuk satu tujuan. Tim dapat mengenali dasar pengelompokan berikut, dari yang paling kuat sampai yang paling lemah dalam klasifikasi buku.

| Bentuk | Alasan bagian dikelompokkan | Ilustrasi tambahan |
|---|---|---|
| Functional | Bersama-sama menyelesaikan satu fungsi utuh | Aturan pembulatan dan perhitungan pajak menghasilkan nilai pajak final. |
| Sequential | Hasil langkah pertama menjadi masukan langkah kedua | Parser memberi struktur pesanan kepada validator. |
| Communicational | Beberapa operasi bekerja pada informasi yang sama | Pesanan yang diterima menjadi dasar pencatatan dan konfirmasi. |
| Procedural | Urutan pelaksanaan mengikat langkah | Periksa hak akses sebelum membuka formulir. |
| Temporal | Tugas berlangsung pada waktu tertentu | Cache dan pencatat metrik disiapkan saat startup. |
| Logical | Operasi masuk kategori umum yang sama | Fungsi pemformatan dan pencarian sama-sama menerima string. |
| Coincidental | Penempatannya kebetulan sama | Perhitungan diskon dan penghapus file sementara masuk ke satu kelas utilitas. |

**Contoh adaptasi buku.** Modul pemeliharaan pelanggan juga memuat pencarian dan pembatalan pesanan. Memisahkan operasi pesanan masuk akal bila aturan pesanan berkembang sendiri. Bila setiap operasi kemudian meminta hampir seluruh data internal pelanggan, hasil ekstraksi memperbesar coupling. Periksa perubahan nyata yang akan lebih mudah atau lebih sulit sesudah pemisahan.

**Lack of Cohesion in Methods (LCOM, hlm. 43–44).** LCOM memeriksa pola akses method ke field. Pada versi pertama, hitung pasangan method yang tidak berbagi field (*P*) dan yang berbagi setidaknya satu (*Q*), lalu ambil `max(0, P − Q)`. Variasi LCOM96B melihat seberapa luas tiap field digunakan oleh method. Sebutkan versi metrik saat membandingkan hasil. Misalnya, jika dua method hanya membaca saldo dan satu lagi hanya membaca alamat, ada dua pasangan terpisah dan satu pasangan berbagi, sehingga LCOM1 = 1. Itu petunjuk untuk membaca kelas dan bertanya mengapa alamat ada di sana. Metrik struktur tidak mengetahui alasan bisnisnya.

### Coupling

**Isi buku (hlm. 44–45).** Gambarkan panah dari pemakai menuju bagian yang dipakai. *Afferent coupling* (Ca) menghitung dependensi masuk. *Efferent coupling* (Ce) menghitung dependensi keluar. Kotak **Why Such Similar Names for Coupling Metrics?** memberi pengingat sederhana: *efferent* searah dengan *exit*.

**Ilustrasi tambahan.** Checkout, Invoice, dan Refund memakai Pricing. Pricing memakai Tax. Dilihat dari Pricing terdapat tiga pemakai (Ca = 3) dan satu dependensi (Ce = 1). Perubahan kontrak Pricing berpotensi menjalar ke tiga pemakai. Perubahan kontrak Tax perlu diperiksa dari sisi Pricing. Tetapkan dulu unit hitung, misalnya modul unik, agar pengulangan satu panggilan tidak menggelembungkan angka.

### Core Metrics

**Isi buku (hlm. 45–46).** *Abstractness* mengukur proporsi tipe abstrak dalam modul. *Instability* mengukur porsi dependensi keluar di antara seluruh dependensinya. Nama *instability* di sini menggambarkan posisi dalam graf dependensi, bukan frekuensi insiden produksi.

| Ukuran | Perhitungan | Contoh Pricing |
|---|---|---|
| Abstractness (A) | tipe abstrak / seluruh tipe | 1 interface dan 3 kelas konkret menghasilkan 1/4 = 0,25. |
| Instability (I) | Ce / (Ce + Ca) | 1 dependensi keluar dan 3 masuk menghasilkan 1/4 = 0,25. |

Jika penyebut nol, laporkan bahwa rasio itu tidak terdefinisi. Membaca angka nol sebagai hasil pengukuran akan menyamarkan modul tanpa tipe atau tanpa koneksi.

### Distance from the Main Sequence

**Isi buku (hlm. 46–49).** Garis *main sequence* memuat kombinasi A + I = 1. Jarak ternormalisasi **D = |A + I − 1|** menunjukkan seberapa jauh kombinasi itu menyimpang. Modul konkret dengan banyak pemakai berada dekat *Zone of Pain*: perubahan implementasi yang tampak kecil berpotensi mengganggu banyak pihak. Modul sangat abstrak dengan sedikit pemakai dan banyak dependensi keluar mendekati *Zone of Uselessness*: telusuri apakah abstraksinya benar-benar berguna.

![Abstractness versus instability. Pricing is at (0.25, 0.25), below the main sequence connecting (0, 1) to (1, 0).](visual/03-main-sequence.svg)

*Ilustrasi tambahan berdasarkan Figures 3-2–3-4, hlm. 47–48.* Untuk Pricing, D = |0,25 + 0,25 − 1| = 0,50. Dua titik di sisi berlawanan garis dapat memiliki jarak yang sama. Lihat posisi serta pemakai modul sebelum mengusulkan perubahan.

**Percobaan Java.** [ModuleMetrics.java](java/ModuleMetrics.java) menerima jumlah tipe abstrak, tipe konkret, dependensi masuk, dan dependensi keluar, dalam urutan itu. Dari folder `output`, jalankan dengan JDK 11+:

```sh
java java/ModuleMetrics.java 1 3 3 1
```

Hasil: `A=0.25 I=0.25 D=0.50`. Pertahankan tiga angka pertama dan ubah angka terakhir menjadi 3. I naik menjadi 0,50 dan D turun menjadi 0,25. Menambah dependensi memperbaiki angka jarak pada contoh ini sambil memperbanyak hubungan yang harus dipelihara. Program menghitung dari jumlah yang diberikan dan tidak memindai source code.

Bagian perhitungan dalam program:

```java
double abstractness = abstractTypes / (abstractTypes + concreteTypes);
double instability = outgoing / (outgoing + incoming);
double distance = Math.abs(abstractness + instability - 1);
```

**The Limitations of Metrics (hlm. 48).** Angka membantu memilih lokasi investigasi. Sama seperti kompleksitas alur bisa berasal dari masalah bisnis atau dari implementasi yang berbelit, jarak besar perlu dibaca bersama riwayat perubahan dan kesulitan yang dialami pemakai modul.

### Connascence

**Isi buku (hlm. 49–53).** Dua bagian memiliki *connascence* bila perubahan di satu bagian mengharuskan penyesuaian di bagian lain agar perilaku tetap benar. Pertanyaannya adalah **apa yang harus tetap disepakati oleh kedua pihak?**

#### Static connascence

Kesepakatan terlihat dari kode atau kontrak (hlm. 49–50). Contoh berikut merupakan ilustrasi tambahan.

| Jenis | Yang harus sama | Contoh perubahan yang merusak pemakai |
|---|---|---|
| Name | Nama yang dirujuk | Method diganti nama, tetapi pemanggil masih memakai nama lama. |
| Type | Tipe nilai | API kini meminta Money, pemanggil masih memberi integer. |
| Meaning / Convention | Arti suatu nilai | Dua modul menafsirkan kode 2 sebagai status pesanan yang berbeda. |
| Position | Letak argumen | Nama penumpang dan nomor kursi tertukar. Keduanya string sehingga pemanggilan tetap lolos kompilasi. |
| Algorithm | Prosedur perhitungan | Dua aplikasi menghitung checksum atas urutan byte yang berbeda sehingga berkas sah ditolak. |

#### Dynamic connascence

Kesepakatan ini baru terlihat ketika sistem dijalankan (hlm. 50–51). Contoh diadaptasi dari buku.

| Jenis | Syarat pada runtime | Apa yang dapat diamati |
|---|---|---|
| Execution | Operasi harus dijalankan dalam urutan tertentu. | Email terkirim sebelum subjek diisi. |
| Timing | Hasil bergantung pada kapan operasi berlangsung relatif satu sama lain. | Dua thread membaca nilai lama sebelum salah satu pembaruan terlihat, sehingga satu pembaruan hilang. |
| Values | Beberapa nilai harus tetap konsisten saat salah satunya berubah. | Menggeser satu sudut saja dapat merusak bentuk persegi panjang. |
| Identity | Kedua pihak harus mengacu pada entitas yang sama. | Producer menulis ke sebuah queue, tetapi consumer menunggu pada queue lain yang kebetulan bernama serupa. |

#### Connascence properties

**Isi buku (hlm. 51–53).** *Strength* menilai kesulitan mengubah kesepakatan dengan aman. *Locality* menilai seberapa berjauhan para pihak. *Degree* melihat berapa banyak pihak yang terkena. **Ilustrasi tambahan.** Kode status 2 yang hanya diketahui dua method privat mudah diganti. Jika dua belas layanan menafsirkan angka itu sendiri, satu perubahan arti membutuhkan koordinasi rilis. Ganti angka tersebar dengan nama domain yang jelas dalam modul. Untuk kontrak antarlayanan yang sudah beredar, uji kompatibilitas pemakai lama sebelum migrasi. Nama yang lebih jelas di satu repositori saja belum memperbarui pemakai lain.

**Perspektif praktis.** Satukan detail yang memang harus berubah bersama di balik batas modul. Pilih kesepakatan yang lebih lemah dan mudah diverifikasi ketika hubungan melintasi batas tersebut. Pada review, sebut kesepakatan yang ingin dihilangkan agar tim dapat menguji apakah refactoring benar-benar memperkecil dampak perubahan.

## From Modules to Components

**Isi buku (hlm. 54).** Modul adalah istilah umum untuk kode yang dikelompokkan. Dalam pembicaraan arsitektur, kelompok yang menjalankan tanggung jawab tertentu lazim diperlakukan sebagai *component*. **Ilustrasi tambahan.** Pricing dapat digambar sebagai satu komponen meskipun beberapa package Java bekerja bersama di dalam proses Checkout. Untuk memutuskan apakah ia perlu dirilis terpisah, periksa kebutuhan perubahan dan dependensinya.

## Rangkuman belajar

- Nilai batas modul dari perubahan yang dapat dilakukan sendiri dan koordinasi yang muncul sesudah batas digeser.
- Gunakan LCOM untuk menemukan kelompok method, Ca/Ce untuk mengikuti arah dampak, serta A/I/D untuk memilih titik yang perlu diteliti.
- Gunakan connascence untuk menjelaskan mengapa dua bagian harus berubah bersama dan di mana kesepakatan itu paling aman ditempatkan.

## Pertanyaan active recall

1. Jika empat aplikasi memakai Pricing dan Pricing memakai satu modul lain, berapa I? Siapa yang perlu diperiksa saat kontrak Pricing berubah?
2. Dua argumen string tertukar dan pengujian kompilasi lolos. Apa jenis connascence-nya? Perubahan apa yang membuat kesalahan lebih mudah ditemukan?
3. Apakah LCOM tinggi cukup untuk membagi kelas menjadi dua layanan?

## Jawaban singkat

1. I = 1/(4 + 1) = 0,20. Periksa empat pemakai kontraknya.
2. *Position*. Tipe berbeda untuk nama dan kursi, misalnya, membuat pertukaran itu dapat terdeteksi saat kompilasi.
3. Periksa dulu tujuan bisnis dan data yang dipakai bersama. LCOM mengukur pola method–field, sedangkan pemisahan layanan juga mengubah biaya koordinasi dan deployment.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 3, hlm. 37–54. Persamaan 3-1–3-5 dan Figures 3-1–3-5 mendampingi bagian pengukuran. [Indeks materi](index.md).

