---
title: "Chapter 24 — Making Teams Effective"
---

# Chapter 24 — Making Teams Effective

Sumber: `24Fundamentals of Software Architecture.pdf`, hlm. cetak 433–452.

Batas keputusan yang terlalu ketat membuat tim bergantung pada architect. Batas terlalu longgar membuat risiko lintas komponen tidak terlihat. Efektivitas tim bergantung pada kemampuan menyesuaikan keterlibatan dengan keadaan.

## Collaboration

**Isi buku (hlm. 433–434).** Kolaborasi menjembatani keputusan arsitektur dan pekerjaan implementasi. Developer membawa umpan balik nyata tentang batas teknis dan architect memberi konteks keputusan lintas tim.

**Ilustrasi tambahan.** Libatkan developer ketika memilih jalur pembayaran, lalu periksa hasil prototipe bersama sebelum menyepakati kontrak.

## Constraints and Boundaries

**Isi buku (hlm. 435).** Constraints menetapkan batas yang dibutuhkan arsitektur, sementara ruang di dalamnya memberi tim otonomi. Lebar batas memengaruhi keputusan yang dapat diambil tanpa menunggu.

**Ilustrasi tambahan.** Wajibkan kontrak akses data melalui Service, lalu beri tim kebebasan mengatur kelas internal selama batas itu terjaga.

## Architect Personalities

**Isi buku (hlm. 436).** Perilaku architect berada pada spektrum antara mengontrol semua detail dan menjauh dari implementasi. Tim membutuhkan keterlibatan yang dapat berubah mengikuti risiko.

**Ilustrasi tambahan.** Jalankan retrospektif satu rilis dan hitung keputusan yang tertunda karena menunggu architect serta masalah yang lolos karena kurang arahan.

### The Control-Freak Architect

**Isi buku (hlm. 437).** Control-freak architect menentukan detail kecil yang sebenarnya mampu diputuskan developer. Akibatnya keputusan menumpuk dan rasa memiliki menurun.

**Ilustrasi tambahan.** Jika perubahan nama method harus menunggu persetujuan, pindahkan keputusan lokal itu ke tim dan simpan review lintas tim untuk perubahan kontrak.

### The Armchair Architect

**Isi buku (hlm. 437).** Armchair architect menetapkan arah dari jauh tanpa melihat konsekuensi sehari-hari. Ketika masalah muncul, tim kekurangan bantuan atau keputusan tak sesuai kenyataan.

**Ilustrasi tambahan.** Ikuti satu proses deployment dan lihat langsung langkah manual yang hilang dari diagram rilis.

### The Effective Architect

**Isi buku (hlm. 438).** Effective architect menggunakan elastic leadership. Tingkat dukungan meningkat ketika tim membutuhkan bimbingan dan berkurang ketika kemampuan serta kepemilikan matang.

**Ilustrasi tambahan.** Dampingi dua deployment awal lalu serahkan eksekusi setelah tim dapat memulihkan versi lama tanpa bantuan.

![Set boundaries → Delegate decisions → Review outcomes](visual/24-flow.svg)

*Ilustrasi tambahan, terkait Figures 24-2–24-4, hlm. 434–440.* Sampel keputusan tertunda dan pelanggaran batas dari satu iterasi untuk menilai tingkat keterlibatan.

## How Much Involvement?

**Isi buku (hlm. 439–442).** Pertimbangkan familiaritas, ukuran, pengalaman tim, kompleksitas dan durasi proyek. Ulangi penilaian ketika anggota atau pekerjaan berubah.

**Ilustrasi tambahan.** Tim senior yang baru menangani domain pembayaran masih membutuhkan akses intensif ke pakar domain. Setelah aturan dipahami, kurangi review rutin.

## Team Warning Signs

**Isi buku (hlm. 443).** Tanda masalah dapat terlihat pada interaksi tim sebelum tampak sebagai keterlambatan proyek. Amati siapa berpartisipasi, siapa memutuskan dan apa yang tidak diungkap.

**Ilustrasi tambahan.** Semua peserta diam dalam review risiko, tetapi banyak masalah muncul sesudah rapat. Ubah cara memperoleh masukan.

### Process Loss

**Isi buku (hlm. 443).** Process loss adalah selisih antara kemampuan individu yang dijumlahkan dan hasil tim setelah overhead koordinasi. Menambah orang ke proyek terlambat dapat memperpanjang onboarding serta sinkronisasi.

**Ilustrasi tambahan.** Sebelum menambah lima developer, cari critical path. Bila hanya satu integrasi yang menghambat semua orang, lebih banyak peserta rapat tidak mempercepat integrasi itu.

### Pluralistic Ignorance

**Isi buku (hlm. 444).** Pluralistic ignorance terjadi ketika banyak orang ragu tetapi mengira orang lain sudah paham atau setuju. Tanggung jawab juga bisa tersebar sampai tidak ada yang bertindak.

**Ilustrasi tambahan.** Minta setiap peserta menuliskan risiko sendiri sebelum diskusi. Tetapkan satu pemilik tindak lanjut untuk risiko yang disepakati.

## Leveraging Checklists

**Isi buku (hlm. 445–446).** Checklist singkat menjaga langkah penting saat perhatian terbagi. Daftar panjang, ambigu atau tidak relevan mendorong orang menandai tanpa memeriksa. Pengamatan sendiri dapat sementara mengubah perilaku, seperti dalam pembahasan Hawthorne Effect.

**Ilustrasi tambahan.** Pilih tiga kelalaian yang benar-benar pernah menyebabkan insiden. Uji apakah daftar itu masih dipakai sesudah masa pengamatan selesai.

### Developer Code-Completion Checklist

**Isi buku (hlm. 447).** Code-completion checklist menyamakan arti pekerjaan selesai sebelum diserahkan ke tahap berikutnya.

**Ilustrasi tambahan.** Sebelum merge, developer memastikan konfigurasi baru terdokumentasi dan error dapat ditelusuri lewat ID transaksi. Tautkan bukti di review.

### Unit and Functional Testing Checklist

**Isi buku (hlm. 448).** Checklist pengujian memastikan jalur penting dan kasus gagal ikut diverifikasi. Keberadaan nama tes sendiri belum menunjukkan assertion yang dibutuhkan.

**Ilustrasi tambahan.** Untuk retur, uji pembayaran berhasil dan ditolak, lalu periksa status saldo dan stok pada kedua hasil.

### Software-Release Checklist

**Isi buku (hlm. 449).** Checklist rilis menempatkan pemeriksaan operasional pada waktu yang tepat, termasuk kesiapan konfigurasi, pemulihan serta pihak yang menangani kesalahan.

**Ilustrasi tambahan.** Sebelum rilis migrasi, tentukan indikator rollback dan orang yang dapat memulihkannya. Sesudah rilis, jalankan transaksi kecil sebagai bukti.

## Providing Guidance

**Isi buku (hlm. 450–451).** Guidance menyampaikan prinsip, alasan bisnis serta keputusan yang boleh diambil tim. Kategori seperti library khusus, library umum dan framework dapat memiliki aturan review berbeda.

**Ilustrasi tambahan.** Minta justifikasi biaya, waktu dan manfaat bisnis ketika teknologi baru diusulkan. Library pemformatan lokal dan framework seluruh aplikasi layak ditinjau dengan kedalaman berbeda.

## Summary

**Isi buku (hlm. 452).** Efektivitas tim tumbuh melalui latihan, hubungan kerja, kepemimpinan yang menyesuaikan keadaan, checklist ringkas, dan komunikasi prinsip desain. Penulis menempatkan bimbingan teknis serta kolaborasi implementasi dalam tanggung jawab architect.

**Ilustrasi tambahan.** Setelah dua iterasi, minta tim menunjukkan keputusan yang kini dapat mereka ambil sendiri dan keputusan yang masih membutuhkan pembahasan lintas bagian.

## Key takeaways

- Terangkan keputusan mana yang lokal dan mana yang mengubah jaminan lintas tim.
- Sampel keputusan tertunda dan pelanggaran batas dari satu iterasi untuk menilai tingkat keterlibatan.
- Sesuaikan dukungan ketika pengalaman dan risiko berubah.

## Pertanyaan active recall

1. Tim berpengalaman menunggu persetujuan untuk setiap perubahan lokal. Apa yang dapat diubah?
2. Kapan keputusan yang biasanya didelegasikan perlu didampingi kembali?

## Jawaban singkat

1. Tetapkan batas kontrak yang jelas dan delegasikan implementasi di dalamnya. Review tambahan bisa memperpanjang antrean. Simpan review mendalam untuk perubahan yang dampaknya lintas batas.
2. Saat tim berubah, kompleksitas naik atau keputusan lokal mulai memengaruhi kontrak lintas tim. Tinjau kembali setelah tim dapat menangani risiko secara mandiri.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 24, hlm. 433–452. [Indeks materi](index.md).
