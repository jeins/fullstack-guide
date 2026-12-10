---
title: "Chapter 5 — Identifying Architectural Characteristics"
---

# Chapter 5 — Identifying Architectural Characteristics

Sumber: `5Fundamentals of Software Architecture.pdf`, hlm. cetak 67–79.

Pemilik kedai mengatakan, “Pelanggan harus tetap bisa memesan saat makan siang.” Dari kalimat itu, architect masih perlu mencari tahu kapan pelanggan datang, langkah mana yang harus berhasil, dan keterlambatan apa yang mereka toleransi. Bab ini menelusuri tiga sumber petunjuk: percakapan dengan pemangku kepentingan, requirement proyek, dan pengetahuan domain yang sering tidak tertulis.

## Extracting Architectural Characteristics from Domain Concerns

**Isi buku (hlm. 67–68).** Pihak bisnis menyampaikan tujuan dalam bahasa hasil, seperti kepuasan pelanggan atau kecepatan masuk pasar. Architect menerjemahkannya menjadi kemampuan yang membantu mencapai hasil itu, lalu memeriksa tafsirnya bersama pihak bisnis. Hubungannya dapat bersifat banyak-ke-banyak.

**Contoh adaptasi buku (Table 5-1).** Setelah akuisisi, perusahaan mungkin perlu mempertukarkan data antarproduk (*interoperability*) sekaligus menampung lebih banyak pengguna (*scalability*). Untuk mempercepat peluncuran produk, hambatan justru mungkin terletak pada pengujian atau deployment. **Pembahasan.** Tanyakan aktivitas mana yang sekarang tertahan dan akibatnya bagi bisnis. Jawaban “tim menunggu lima hari untuk verifikasi rilis” memberi alasan lebih kuat untuk berinvestasi pada *testability* daripada sekadar menambahkan server.

## Composite Architectural Characteristics

**Isi buku (hlm. 68–69).** Karakteristik komposit menggabungkan beberapa kemampuan. *Agility*, misalnya, bergantung pada kemudahan membatasi perubahan (*modularity*), mengujinya (*testability*), dan mengirimkannya (*deployability*). Satu angka yang nyaman diukur dapat menyembunyikan penyebab kegagalan lain.

**Contoh adaptasi buku.** Harga dana harus selesai dihitung sebelum tenggat harian. Mengukur durasi proses normal baru menjawab *performance*. Jika jumlah dana bertambah, uji *scalability*. Jika layanan belum siap saat jadwal mulai, periksa *availability*. Jika proses berhenti pada 85%, periksa *reliability* selama perhitungan dan *recoverability* saat memulai kembali. Terakhir, rekam masukan serta hasil agar kebenaran harga dapat diperiksa (*auditability*).

**Perspektif praktis.** Hentikan satu pekerjaan uji setelah sebagian dana selesai. Saat proses dijalankan kembali, cocokkan hasil per dana, cari entri ganda atau hilang, dan periksa waktu selesai. Proses yang sangat cepat tetapi mengulang pekerjaan dengan hasil ganda tetap gagal memenuhi tujuan bisnis.

## Extracting Architectural Characteristics

**Isi buku (hlm. 69–70).** Dokumen dapat memberikan jumlah pengguna dan jendela layanan secara eksplisit, sementara pola kedatangan atau risiko kehilangan data perlu digali dari domain. Jadikan pengetahuan itu hipotesis untuk dikonfirmasi.

**Contoh adaptasi buku.** Kampus memberi 1.000 mahasiswa waktu 10 jam untuk registrasi. Rata-rata merata adalah 100 mahasiswa per jam. Jika seluruhnya mulai dalam 10 menit terakhir, laju kedatangan rata-rata dalam interval itu menjadi 100 per menit, setara 6.000 per jam. Jumlah pengguna sama, pola beban berbeda 60 kali. **Pembahasan.** Angka ini mengukur kedatangan, bukan otomatis jumlah sesi serentak. Tanyakan berapa lama registrasi berlangsung dan periksa distribusi waktu mulai dari periode sebelumnya sebelum menentukan beban uji.

### Working with Katas

**Isi buku (hlm. 70–71).** *Architecture kata* adalah latihan desain berbatas waktu. Kotak **The Origin of Architecture Katas** menjelaskan bagaimana Ted Neward menyediakan kesempatan melatih keputusan arsitektur lebih sering daripada menunggu proyek besar berikutnya. Peserta menerima *Description*, *Users*, *Requirements*, dan *Additional context*. Tim kecil menyusun analisis karakteristik dan diagram, lalu membandingkan hasil, memberi umpan balik, atau memilih usulan yang paling meyakinkan.

**Ilustrasi tambahan.** Berikan kasus kedai berikut kepada dua kelompok. Minta masing-masing menyebut keputusan pertama yang berubah jika layanan peta berhenti. Ketika satu kelompok menunda pesanan dan kelompok lain tetap menerima pesanan, cari asumsi bisnis yang menyebabkan perbedaan. Di situlah diskusi kata menghasilkan pembelajaran.

## Kata: Silicon Sandwiches

**Isi buku (hlm. 71).** Jaringan kedai sandwich nasional ingin menambahkan pemesanan online di samping telepon. Pelanggan bisa mengambil pesanannya atau memilih pengantaran bila tersedia. Sistem memberi waktu pengambilan dan petunjuk arah berbasis layanan peta, mendukung perangkat seluler, promo nasional dan lokal, serta pembayaran online, di kedai, atau saat diantar. Cabang dimiliki franchisee yang berbeda. Perusahaan ingin berekspansi ke luar negeri dan menjaga biaya tenaga kerja rendah.

**Cara membaca kasus.** Pisahkan perilaku yang harus tersedia dari kondisi yang akan mengubah struktur. Mengirim pengemudi adalah fungsi domain. Ketergantungan pada penyedia peta menghadirkan pertanyaan struktural bila kegagalannya bisa menghentikan seluruh alur pesanan.

### Explicit Characteristics

**Isi buku (hlm. 72–75).** Requirement eksplisit dapat memakai bahasa bisnis. Perkiraan ribuan pengguna sekarang dan kemungkinan jutaan kelak memberi alasan untuk menguji *scalability*. Lonjakan pesanan pada jam makan adalah inferensi tentang *elasticity* yang perlu dikonfirmasi. *Performance* perlu dinilai pada tingkat beban yang disepakati.

![Two illustrative demand curves: a rising baseline across months and a brief lunchtime spike within one day.](visual/05-demand.svg)

*Ilustrasi tambahan berdasarkan Figures 5-1–5-2, hlm. 72–73.* Bandingkan sumbu waktunya. Tim yang menambah kapasitas setiap bulan dapat mengikuti pertumbuhan jangka panjang, tetapi penambahan yang membutuhkan 30 menit mungkin terlambat untuk lonjakan makan siang 10 menit. Angka waktu ini adalah ilustrasi. Uji waktu dari awal lonjakan hingga kapasitas siap serta jumlah pesanan yang berhasil selama interval itu.

| Petunjuk dalam kata | Apa yang layak diselidiki |
|---|---|
| Pickup, delivery, penugasan pengemudi | Jalankan sebagai perilaku domain kecuali ditemukan kendala yang memerlukan struktur khusus. |
| Peta dan informasi lalu lintas dari luar | Uji apa yang terjadi saat peta terlambat. Kedai mungkin masih dapat mengonfirmasi pesanan dan menampilkan alamat tanpa estimasi lalu lintas. |
| Akses dari ponsel | Bandingkan web yang dioptimalkan untuk ponsel dengan fungsi perangkat yang hanya tersedia lewat aplikasi native. Konfirmasi bersama UX dan bisnis, lalu ukur waktu muat pada jaringan yang mewakili pelanggan. |
| Promo nasional dan lokal | Tentukan siapa yang dapat mengubah aturan dan seberapa jauh variasi tiap cabang. Ini memberi kandidat *customizability*. |
| Beberapa cara pembayaran | Tentukan batas tanggung jawab penyedia pembayaran. Kebutuhan pembayaran aman tetap berlaku di setiap alur. |
| Franchise, ekspansi internasional, biaya pegawai | Periksa kelayakan biaya per cabang, kebutuhan *internationalization*, dan kemudahan belajar petugas. Sebagian dapat ditangani pada desain aplikasi atau UX. |

### Implicit Characteristics

**Isi buku (hlm. 75–77).** Pengguna mengharapkan situs tersedia (*availability*) dan sesi bertahan sampai pembelian selesai (*stability*). Keamanan juga menjadi ekspektasi dasar. Dalam contoh penulis, pemrosesan pembayaran diasumsikan ditangani pihak ketiga. Tim tetap perlu melindungi data dalam aplikasi dan membatasi data yang disimpan. Perubahan asumsi pemrosesan mengharuskan peninjauan struktur.

**Design Versus Architecture and Trade-Offs (hlm. 76–77).** Promo, resep, dan petunjuk lokal menunjukkan pola variasi yang sama. Pada *microkernel*, core mempertahankan perilaku umum dan plug-in menyediakan variasi. Pilihan lain adalah *Template Method*, yakni alur dasar dalam aplikasi dengan langkah tertentu yang bisa diganti. **Ilustrasi tambahan.** Jika semua cabang hanya mengubah angka diskon, konfigurasi sederhana mungkin cukup. Jika cabang sering merilis logika berbeda secara mandiri, biaya antarmuka plug-in dapat sepadan. Bandingkan biaya perubahan, coupling, dan dampak operasi bersama developer, pengelola cabang, serta tim operasi.

**Pembahasan kasus.** Penulis mengajak tim mencoba mencoret satu kandidat. Customizability dapat tetap dipenuhi melalui desain aplikasi. Performance juga mungkin menerima target yang lebih longgar jika availability dan scalability lebih menentukan keberhasilan. Tanyakan transaksi apa yang tetap harus berhasil dan ukur batas yang bersedia diterima pelanggan.

## Limiting and Prioritizing Architectural Characteristics

**Isi buku (hlm. 77–79).** Setiap karakteristik yang diberi dukungan struktural menambah pekerjaan. Dalam **Case Study: The Vasa** (hlm. 78), penulis menggunakan kisah kapal yang menjadi terlalu berat di bagian atas untuk menunjukkan bagaimana ambisi yang masing-masing tampak menarik dapat bertabrakan ketika digabung. Dalam desain perangkat lunak, periksa dampak gabungannya sebelum menyetujui daftar keinginan.

**Contoh adaptasi buku (Figure 5-3, hlm. 79).** Architect memfasilitasi diskusi memakai worksheet. Sediakan ruang terbatas untuk kandidat pendorong desain. Buku memakai tujuh slot sebagai alat percakapan. Tinjau karakteristik implisit dan pindahkan ke daftar utama bila membutuhkan perhatian struktural. Saat kandidat yang lebih penting muncul, geser kandidat lain ke *Others Considered* agar alasan pemindahannya tetap dapat ditelusuri. Akhiri dengan memilih **tiga prioritas utama tanpa harus mengurutkan ketiganya**.

**Ilustrasi tambahan.** Untuk uji coba kedai, tim memilih availability, elasticity, dan scalability. Pemilik cabang menerima konfigurasi promo sederhana selama tahap awal. Catat asumsi itu. Jika cabang kemudian perlu merilis aturan promo sendiri setiap hari, ada alasan konkret untuk membuka kembali keputusan customizability.

## Rangkuman belajar

- Telusuri tujuan bisnis sampai ke skenario yang dapat gagal, termasuk kegagalan yang tersembunyi di balik satu istilah komposit.
- Pisahkan angka tertulis dari asumsi tentang pola penggunaan. Uji target performa pada beban dan rentang waktu yang sesuai.
- Pilih sedikit karakteristik pendorong desain bersama pihak yang menanggung dampaknya. Simpan alasan kandidat lain dipindahkan agar keputusan dapat ditinjau kembali.

## Pertanyaan active recall

1. Jika registrasi tampak lancar pada beban rata-rata, bukti apa yang masih diperlukan sebelum hari penutupan?
2. Layanan peta berhenti saat makan siang. Perilaku apa yang menjaga tujuan utama kedai, dan siapa yang perlu menyetujuinya?
3. Pekerjaan harga dana selesai tepat waktu, tetapi menghasilkan sejumlah harga ganda setelah restart. Kemampuan apa yang luput dari pengujian?
4. Apa yang terjadi pada kewajiban menjaga keamanan ketika security berada di luar tiga prioritas worksheet?

## Jawaban singkat

1. Cari distribusi kedatangan dan durasi sesi pada interval puncak, kemudian uji pola itu dengan target waktu respons yang disepakati.
2. Terima pesanan dan tampilkan lokasi atau waktu pengambilan yang masih dapat dipercaya. Konfirmasikan dengan operasional kedai dan pemilik produk apakah layanan terbatas itu dapat dijanjikan.
3. Periksa pemulihan dari checkpoint, kebenaran hasil per dana, dan kemampuan menelusuri pemrosesan ulang. Tenggat saja hanya membuktikan waktu selesai.
4. Kontrol keamanan dasar tetap diperlukan. Jika risiko membutuhkan batas struktural khusus, tim dapat memindahkan security ke daftar pendorong desain.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 5, hlm. 67–79. Table 5-1 dan Figures 5-1–5-3. [Indeks materi](index.md).

