---
title: "Chapter 27 — The Laws of Software Architecture, Revisited"
---

# Chapter 27 — The Laws of Software Architecture, Revisited

Sumber: `27Fundamentals of Software Architecture.pdf`, hlm. cetak 487–496.

Ketiga hukum pada Chapter 1 kini dapat dipakai untuk menilai keputusan konkret. Bagaimana tim menjelaskan keuntungan, biaya, pilihan antara dua ekstrem, dan kondisi yang membuat keputusan lama perlu berubah?

## First Law: Everything in Software Architecture Is a Trade-Off

**Isi buku (hlm. 487).** Setiap keputusan mempertukarkan kemampuan tertentu dengan biaya atau risiko lain. Inventarisasi kedua sisi dan timbang terhadap tujuan serta konteks organisasi.

**Ilustrasi tambahan.** Tim ingin menerapkan perhitungan pajak yang sama di dua aplikasi. Bandingkan biaya perubahan aturan dan dampak gangguan sebelum memilih bentuk reuse.

### Shared Library Versus Shared Service

**Isi buku (hlm. 488–489).** Shared library menjalankan kode lokal dan memungkinkan pemakai memilih kapan mengadopsi versi baru. Shared service melayani banyak bahasa serta memusatkan pembaruan, tetapi setiap pemakai bergantung pada jaringan dan availability layanan.

**Ilustrasi tambahan.** Tarif berubah malam ini. Pada library, lacak versi tiap pemakai. Pada service, satu pembaruan menjangkau semua pemanggil, sehingga salah hitung juga menyebar segera.

### Synchronous Versus Asynchronous Messaging

**Isi buku (hlm. 490–491).** Pilihan sinkron menempatkan hasil langsung di jalur pemanggil. Asinkron memisahkan waktu, lalu menuntut penanganan hasil tertunda. Contoh trading juga membandingkan queue per penerima dengan topic bersama untuk Notification dan Analytics.

**Ilustrasi tambahan.** Tambahkan konsumen Compliance. Topic memudahkan subscription baru. Queue khusus memberi ruang kontrak dan pemantauan tersendiri, dengan biaya konfigurasi dan perubahan rute. Periksa kemampuan broker yang sebenarnya.

### First Corollary: Missing Trade-Offs

**Isi buku (hlm. 492–493).** Jika pilihan tampak hanya memiliki keuntungan, ada biaya yang belum terlihat. Reuse memerlukan abstraksi yang baik dan volatilitas rendah agar koordinasi pembaruan tidak melampaui penghematan.

**Ilustrasi tambahan.** Dua aturan diskon tampak identik hari ini. Lihat riwayat perubahan kedua bisnis sebelum menggabungkannya, karena aturan bersama yang berubah tiap minggu menciptakan pekerjaan lintas tim.

### Second Corollary: You Can't Do It Just Once

**Isi buku (hlm. 494).** Trade-off perlu dinilai berulang. Lingkungan deployment, pola beban dan kebiasaan bisnis dapat berubah sehingga bobot keputusan lama ikut bergeser.

**Ilustrasi tambahan.** Ketika pembayaran mulai dipakai lima produk baru, ulangi perbandingan library dan service memakai biaya upgrade kelima produk.

![Record assumptions → Compare trade-offs → Revisit decision](visual/27-flow.svg)

*Ilustrasi tambahan, terkait hlm. 487–496.* Bandingkan frekuensi perubahan aturan, versi yang beredar, serta biaya gangguan saat memilih mekanisme reuse.

## Second Law: Why Is More Important Than How

**Isi buku (hlm. 494).** Alasan memperlihatkan konteks dan alternatif yang dulu dipertimbangkan. Diagram serta kode terutama memperlihatkan bentuk hasil keputusan.

**Ilustrasi tambahan.** Dokumentasikan mengapa antrean dipilih dan kondisi kapan topic menjadi layak. Penerus tim kini dapat menilai perubahan broker secara konkret.

### Out of Context Antipattern

**Isi buku (hlm. 494).** Out of Context antipattern muncul ketika solusi dari tempat lain diadopsi tanpa alasan yang membuatnya cocok di sana.

**Ilustrasi tambahan.** Meniru microservices perusahaan besar pada tim empat orang menambah beban operasi. Uji ulang kebutuhan deployment mandiri dan kapasitas on-call setempat.

## The Spectrum Between Extremes

**Isi buku (hlm. 495).** Sebagian besar pilihan mempunyai titik antara ekstrem. Pembagian per domain, kombinasi komunikasi, atau lingkup reuse terbatas dapat memenuhi tujuan lebih tepat.

**Ilustrasi tambahan.** Pertahankan perhitungan stabil sebagai library, tetapi pindahkan kebijakan harga yang berubah serentak ke layanan dengan pemilik jelas. Ukur biaya pada jalur kritis.

## Parting Words of Advice

**Isi buku (hlm. 496).** Kemampuan arsitektur berkembang melalui latihan berulang serta perluasan pengetahuan teknis. Kata memberi kesempatan membandingkan rancangan, tetapi gambar tanpa alasan hanya menangkap sebagian hasil latihan.

**Ilustrasi tambahan.** Untuk setiap latihan, simpan satu diagram, satu ADR, dan satu kondisi yang membalik pilihan. Mintalah rekan menguji keputusan dengan perubahan asumsi tersebut.

**Kembali ke tiga hukum (hlm. 488–496).** Buat dua kolom untuk library dan shared service. Untuk setiap pilihan, prediksi siapa yang harus bertindak pada perubahan biasa, perubahan serentak, dan kegagalan jaringan. Beri bobot menurut tujuan organisasi. Simpan alasan yang memenangkan pilihan saat ini, serta kapan tim akan mengulang analisis. Itulah informasi yang hilang jika hasil kata hanya berupa gambar topologi.

**Ilustrasi tambahan — catatan trade-off untuk rapat desain.**

| Perubahan yang harus dihadapi | Shared library | Shared service |
|---|---|---|
| Satu produk perlu menahan versi lama | Pin versi, tanggung perawatannya. | Pertahankan kontrak lama atau versi endpoint selama transisi. |
| Seluruh produk wajib mengganti aturan pada jam yang sama | Koordinasikan rollout dan verifikasi versi tiap aplikasi. | Ganti perilaku terpusat, uji dampak serentak dan siapkan rollback. |
| Panggilan jaringan terputus di jam sibuk | Perhitungan lokal dapat terus berjalan bila data lokal cukup. | Tentukan timeout, fallback dan cara memastikan hasil yang sah. |

Berikan bobot tertinggi pada baris yang paling menentukan hasil bisnis sekarang, kemudian simpan pemicu evaluasi ulang.

## Rangkuman belajar

- Tuliskan dampak pilihan pada pemakai dan pihak yang mengoperasikannya.
- Bandingkan frekuensi perubahan aturan, versi yang beredar, serta biaya gangguan saat memilih mekanisme reuse.
- Simpan alasan dan kondisi evaluasi ulang agar keputusan dapat berkembang.

## Pertanyaan active recall

1. Jika aturan bersama kini berubah serentak untuk semua produk setiap hari, apakah keputusan library masih tepat?
2. Apa dua sifat yang membuat suatu abstraksi menjadi kandidat reuse yang relatif aman?

## Jawaban singkat

1. Library menjaga pemanggilan lokal dan kontrol versi, tetapi biaya upgrade serentak bisa meningkat. Service dapat memusatkan perubahan, dengan tambahan dependensi runtime dan risiko kesalahan berdampak luas.
2. Abstraksinya harus tepat untuk semua pemakai dan cukup stabil. Jika aturan sering berubah dengan alasan berbeda, koordinasi bersama dapat menghabiskan manfaat reuse.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 27, hlm. 487–496. [Indeks materi](index.md).
