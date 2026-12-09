---
title: "14. Doing the Right Thing"
---

# 14. Doing the Right Thing

Sumber: 14Designing Data-Intensive Applications.pdf. Rujukan di bawah memakai halaman cetak.

Bab ini tidak memiliki gambar bernomor. Diagram dan kode audit di bawah adalah ilustrasi tambahan untuk menelusuri argumen buku.

## Overview

Siapa yang mendapat manfaat dari keputusan berbasis data, dan siapa yang menanggung kesalahannya?

**Konsep dari buku.** Sistem data mengubah pilihan yang tersedia bagi manusia. Model yang mempermudah organisasi memilih pemohon juga dapat membuat orang kehilangan pekerjaan atau kredit tanpa tahu alasannya. Pembahasan etika dimulai dengan menelusuri akibat satu keputusan bagi orang yang menjalaninya dan mengikutsertakan mereka dalam evaluasi.

## Predictive Analytics

**Konsep dari buku (hlm. 586).** Prediksi memanfaatkan pola historis untuk membuat keputusan tentang manusia. Nilai sistem bergantung pada tujuan keputusan, mutu label, dan konsekuensi bagi orang yang dinilai.

**Contoh dari buku.** Bagi pemberi pinjaman, menolak satu orang yang sebenarnya layak mungkin tampak sebagai peluang kecil yang terlewat. Bagi orang yang berulang kali ditolak oleh banyak lembaga dengan skor serupa, dampaknya menumpuk. Prediksi peluang gagal bayar dan kebijakan menolak pemohon adalah dua keputusan terpisah. Ambang yang dipilih menentukan siapa yang menanggung kesalahan.

### Bias and Discrimination

**Konsep dari buku (hlm. 586).** Data historis dapat memuat ketimpangan akses dan perlakuan. Menghapus satu atribut sensitif belum tentu menghilangkan pengaruhnya karena atribut lain dapat menjadi proxy.

**Contoh dari buku.** Kode pos bisa berkorelasi dengan latar belakang seseorang karena pola permukiman. Menghapus atribut sensitif sambil mempertahankan kode pos dapat membuat keputusan hampir sama seperti sebelumnya. Telusuri juga siapa yang masuk data pelatihan. Riwayat karyawan yang pernah diterima hanya memuat sebagian dari seluruh orang yang dahulu melamar.

### Responsibility and Accountability

**Konsep dari buku (hlm. 587).** Pengambil keputusan perlu dapat menjelaskan dasar tindakan, mengoreksi kesalahan, dan menyediakan jalur keberatan. Pertanggungjawaban tetap diperlukan ketika keputusan dibantu model.

**Contoh dari buku, diadaptasi.** Seseorang ditolak karena cicilan yang keliru tercatat atas namanya. Tim perlu dapat menemukan catatan yang dipakai, memperbaikinya, lalu menilai kembali keputusan yang terdampak. Tombol “ajukan keberatan” tidak banyak membantu jika petugas tidak berwenang memulihkan layanan atau menjelaskan hasilnya kepada pemohon.

### Feedback Loops

**Konsep dari buku (hlm. 588).** Keputusan memengaruhi data berikutnya. Jika pemeriksaan hanya diarahkan ke kelompok yang sebelumnya ditandai, temuan dari kelompok itu meningkat dan seolah menguatkan prediksi semula.

**Contoh dari pola buku.** Lebih banyak pemeriksaan di suatu wilayah menghasilkan lebih banyak temuan tercatat di sana. Model berikutnya mempelajari temuan itu lalu mengarahkan pemeriksaan kembali ke wilayah yang sama. Bukti tentang tempat yang jarang diperiksa makin sedikit. Pembilang “jumlah temuan” baru masuk akal jika pembaca juga tahu penyebut dan cara sampel dipilih.

![Siklus pemilihan data](visual/14-extra.svg)

**Diagram tambahan.** Siklus pemilihan data. Skor lama menentukan siapa yang diperiksa, lalu hasil pemeriksaan menentukan data latihan berikutnya. Sampel bisa berubah tanpa ada perubahan perilaku toko.

**Java · AuditCoverage.** Jalankan dari direktori `java` dalam paket dengan JDK 17 atau lebih baru.

```sh
java AuditCoverage.java
```

```java
import java.util.Locale;

class AuditCoverage {
    record Group(String name, int population, int audited, int findings) {}
    public static void main(String[] args) {
        for (Group g : new Group[]{new Group("A", 1000, 100, 10),
                                   new Group("B", 1000, 10, 1)}) { // 1
            double coverage = 100.0 * g.audited() / g.population(); // 2
            String rate = g.audited() == 0 ? "belum terukur" :
                    String.format(Locale.ROOT, "%.1f%%",
                            100.0 * g.findings() / g.audited());   // 3
            System.out.printf(Locale.ROOT, "%s cakupan=%.1f%% temuan/audit=%s%n",
                    g.name(), coverage, rate);                    // 4
        }
    }
}
```

**Cara membaca kode**

1. Setiap kelompok berisi 1.000 toko. A diperiksa lebih sering dari B. Hanya toko yang diaudit memiliki hasil pemeriksaan.
2. Hitung cakupan pemeriksaan terhadap seluruh populasi. A sebesar 10%, B sebesar 1%.
3. Hitung tingkat temuan dengan penyebut jumlah audit. Nilainya 10% untuk keduanya. Saat jumlah audit nol, hasilnya “belum terukur”. Mengganti keadaan itu dengan 0% akan menciptakan informasi palsu.
4. Tampilkan kedua ukuran berdampingan. B memiliki satu temuan dan A sepuluh, tetapi perbedaan itu juga disertai selisih intensitas pemeriksaan sepuluh kali. Kode ini belum mengukur prevalensi populasi, diskriminasi individual, ataupun kualitas model. Untuk menilai prevalensi, diperlukan proses memperoleh label dengan rancangan sampel yang sesuai.

**Keluaran**

```text
A cakupan=10.0% temuan/audit=10.0%
B cakupan=1.0% temuan/audit=10.0%
```

## Privacy and Tracking

**Konsep dari buku (hlm. 589).** Pelacakan mengaitkan aktivitas seseorang lintas waktu dan konteks. Nilai analitis bagi organisasi perlu ditimbang bersama kemampuan orang memahami dan mengendalikan pemanfaatannya.

**Ilustrasi tambahan.** Alamat diberikan untuk mengantar pesanan. Jika jejak alamat dipakai untuk menilai kemampuan membayar, tujuan dan pihak yang menerima manfaat sudah berubah. Tinjau pengumpulan, akses, penurunan fitur, dan penghapusan sebagai satu aliran. Menghapus alamat dari satu layar tidak menghapus kemampuan organisasi untuk menarik kesimpulan dari salinannya.

### Surveillance

**Konsep dari buku (hlm. 590).** Pengamatan berskala besar dapat mengubah perilaku bahkan sebelum data digunakan untuk menjatuhkan keputusan. Penggabungan sumber dapat mengungkap informasi yang tidak terlihat dalam satu record.

**Ilustrasi tambahan.** Satu titik lokasi mungkin hanya menunjukkan kunjungan ke sebuah gedung. Serangkaian titik dapat mengungkap tempat tinggal, pekerjaan, atau kebiasaan seseorang. Bahkan tanpa keputusan otomatis, kesadaran bahwa setiap kunjungan dicatat dapat memengaruhi pilihan orang. Pertimbangkan apakah statistik wilayah sudah memenuhi tujuan tanpa menyimpan lintasan individu.

### Consent and Freedom of Choice

**Konsep dari buku (hlm. 591).** Persetujuan sulit dianggap pilihan bermakna bila akses layanan penting bergantung pada penerimaan pelacakan yang luas. Periksa apakah orang benar-benar memiliki alternatif.

**Contoh.** Aplikasi wajib untuk bekerja meminta persetujuan pelacakan di luar jam kerja. Sebuah klik tercatat, tetapi menolak dapat berarti kehilangan akses kerja. Untuk menilai kebebasan pilihan, periksa apa yang sungguh terjadi saat orang menolak atau menarik izin dan apakah fitur inti masih dapat mereka gunakan.

### Privacy and Use of Data

**Konsep dari buku (hlm. 592).** Harapan privasi bergantung pada hubungan, tujuan dan konteks. Data yang diberikan untuk menjalankan satu layanan dapat menimbulkan dampak berbeda ketika dipakai untuk penilaian lain.

**Contoh.** Memberi dokter informasi kesehatan untuk perawatan memiliki konteks berbeda dari membagikannya kepada pengiklan. Periksa siapa mendapatkan data, apa tujuannya, berapa lama disimpan dan apakah penggunaan selanjutnya sesuai dengan alasan orang memberikannya.

### Data as Assets and Power

**Konsep dari buku (hlm. 594).** Kepemilikan kumpulan data memberikan kemampuan mengamati dan memengaruhi pihak lain. Biaya kesalahan atau kebocoran sering ditanggung individu yang memiliki pengaruh paling kecil.

**Ilustrasi tambahan.** Memperpanjang retensi log dapat membuat eksperimen masa depan lebih mudah bagi perusahaan. Orang yang kegiatannya direkam menanggung risiko baru jika data itu bocor atau digabungkan dengan daftar lain. Biaya penyimpanan per gigabyte tidak memperlihatkan pembagian manfaat dan risiko tersebut.

### Remembering the Industrial Revolution

**Konsep dari buku (hlm. 595).** Analogi revolusi industri menyoroti jarak antara manfaat teknologi dan munculnya perlindungan sosial. Dampak terhadap pekerja dan masyarakat perlu ikut masuk dalam keputusan engineering.

**Analogi dari buku.** Industrialisasi menghasilkan barang yang berguna sekaligus dampak yang tidak tercermin dalam harga barang, seperti polusi. Begitu pula biaya yang ditanggung orang akibat keputusan otomatis tidak selalu muncul pada laporan kinerja produk. Analogi ini membantu merumuskan pertanyaan tentang siapa yang menanggung akibat dan siapa yang punya kuasa mengubah proses.

### Legislation and Self-Regulation

**Konsep dari buku (hlm. 596).** Insentif organisasi dapat bertentangan dengan perlindungan individu. Aturan publik, norma profesi, dan keputusan produk sehari-hari menyediakan cara berbeda untuk meminta pertanggungjawaban.

**Ilustrasi tambahan.** Tim yang diberi target menaikkan konversi punya insentif untuk mengumpulkan lebih banyak sinyal perilaku. Review desain dapat mempertanyakan satu fitur, sedangkan aturan organisasi atau pengawasan dari luar dapat mengubah insentif lintas produk. Libatkan pihak yang terkena keputusan untuk mengetahui kerugian yang tidak muncul dalam dashboard internal.

## Summary

**Isi buku, hlm. 597–598.** Penutup buku melihat kembali keseluruhan perjalanan. Bab 1–2 memberi bahasa untuk membahas pilihan arsitektur, kebutuhan pengguna, performa, keandalan, skala dan kemudahan perubahan. Bab 3–5 menghubungkan model data dan bahasa query dengan mekanisme penyimpanan, indeks, representasi byte dan evolusi kontrak data. Bab 6–7 membahas replikasi dan sharding, termasuk konsistensi yang dilihat pengguna, pembagian data, routing dan rebalancing.

Bab 8–10 membahas jaminan transaksi, kendala jaringan dan waktu, kegagalan proses, serta peran konsensus dalam keputusan bersama dan linearizability. Bab 11 bergerak dari pipeline Unix ke batch terdistribusi. Bab 12 memperluas pemrosesan itu ke stream, broker, CDC, join dan pemulihan. Bab 13 memakai pola aliran data untuk menggabungkan alat dan mengembangkan aplikasi.

Bab terakhir mengembalikan perhatian pada orang yang hidup dengan hasil keputusan sistem. Data bisa memberi manfaat sekaligus memperbesar diskriminasi, mempermudah pengawasan, membuka informasi intim, atau membuat keputusan sulit digugat. Niat baik belum cukup untuk meramalkan akibat. Penulis menutup dengan tanggung jawab engineer untuk membangun sistem yang memperlakukan manusia dengan hormat.

## Bedah kasus — Model yang tampak membaik karena memilih datanya sendiri

**Penjelasan tambahan untuk hlm. 586–596.** Sebuah marketplace memprioritaskan toko untuk audit berdasarkan skor risiko. Label training adalah “pelanggaran ditemukan”. Untuk toko yang tidak pernah diaudit, tim tidak mengetahui apakah pelanggaran terjadi. Jika pipeline mengisi label kosong dengan nol, dataset menyamakan “belum diperiksa” dengan “sudah diperiksa dan bersih”.

Perhatikan kembali diagram pada bagian *Feedback Loops*. Jumlah temuan mengikuti dua hal sekaligus, yaitu risiko toko dan kesempatan toko tersebut diperiksa.

Bayangkan dua kelompok masing-masing berisi 1.000 toko. Ada 100 audit di kelompok A dan 10 di B. Auditor menemukan 10 pelanggaran di A dan satu di B. Tingkat temuan di antara toko yang diaudit sama, yaitu 10%. Jumlah temuan tercatat di A sepuluh kali lebih banyak. Data itu belum cukup untuk menyimpulkan prevalensi pelanggaran di seluruh kelompok, sebab toko yang diperiksa dipilih oleh kebijakan audit. Bahkan persentase 10% pada sampel tidak otomatis dapat digeneralisasi.

**Dari metrik ke keputusan.** Jika skor hanya mengurutkan antrean tinjauan manusia, false positive menambah pekerjaan auditor dan memberi beban pada toko. Jika skor langsung membekukan pembayaran, kesalahan yang sama dapat menghentikan penghasilan. Sebelum menyetujui rollout, jelaskan konsekuensi masing-masing tindakan, siapa yang dapat membatalkannya, dan bagaimana koreksi masuk kembali ke data pelatihan. Log keputusan perlu cukup untuk menjawab banding, dengan akses dan masa simpan yang sesuai tujuan.

**Privacy dalam pipeline yang nyata.** Misalkan lokasi presisi dikumpulkan untuk memilih kurir. Menggunakannya kemudian sebagai fitur risiko menciptakan penggunaan kedua dengan penerima, konsekuensi dan kebutuhan retensi yang berbeda. Telusuri apakah ID zona pengiriman sudah cukup, siapa dapat mengakses data mentah, dan salinan mana yang ikut berubah saat sumber dikoreksi. Pilihan teknis tentang granularity dan retensi menentukan kemampuan organisasi mengamati orang jauh sesudah pengiriman selesai.

**Latihan keputusan.** Tim menghapus nama dan atribut sensitif lalu menyatakan model adil. Apa yang perlu diperiksa sebelum keputusan produksi? **Pembahasan.** Cari proxy seperti lokasi, audit bagaimana label diperoleh, dan ukur dampak keputusan pada orang yang salah ditandai. Sediakan cara untuk mengoreksi keputusan individual. Melindungi privasi, menilai bias, dan mempertanggungjawabkan keputusan memerlukan pemeriksaan yang saling melengkapi.


### Key takeaways

- Prediksi memanfaatkan pola historis untuk membuat keputusan tentang manusia.
- Pengamatan berskala besar dapat mengubah perilaku bahkan sebelum data digunakan untuk menjatuhkan keputusan.
- Insentif organisasi dapat bertentangan dengan perlindungan individu.

**Perspektif praktis.** Untuk alat penyaringan kandidat, telusuri pelamar yang tidak pernah mencapai wawancara. Evaluasi berdasarkan orang yang diterima saja tidak mengungkap kandidat layak yang tersaring.

### Active recall

1. Bagaimana feedback loop memperkuat bias?
2. Apa yang membuat persetujuan bermakna?

### Jawaban singkat

1. Keputusan mengubah siapa yang diamati, lalu observasi itu menjadi data baru.
2. Pengguna memahami penggunaan data dan memiliki pilihan yang layak.

## References

Daftar pustaka pada akhir PDF memuat rujukan asli untuk pendalaman.
