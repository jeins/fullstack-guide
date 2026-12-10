---
title: "Chapter 25 — Negotiation and Leadership Skills"
---

# Chapter 25 — Negotiation and Leadership Skills

Sumber: `25Fundamentals of Software Architecture.pdf`, hlm. cetak 453–468.

Target availability dapat terdengar disepakati sampai orang bisnis dan operasi menghitung berapa menit gangguan yang sungguh mereka terima. Negosiasi mengubah angka abstrak itu menjadi pilihan yang bisa dijalankan bersama.

## Negotiation and Facilitation

**Isi buku (hlm. 453).** Facilitation membantu pihak yang berbeda mengungkap kebutuhan, sementara negosiasi mencari keputusan yang konsekuensinya dapat diterima. Mulailah dari alasan di balik permintaan.

**Ilustrasi tambahan.** Tanyakan transaksi apa yang terganggu saat layanan mati sebelum membandingkan biaya dua rancangan.

### Negotiating with Business Stakeholders

**Isi buku (hlm. 453–455).** Terjemahkan target teknis ke satuan yang dipahami bisnis. Pisahkan jam kritis dari waktu ketika sistem memang tidak dipakai. Bahas biaya dan waktu dengan dasar yang terukur.

**Ilustrasi tambahan.** Untuk target 99,9% selama 30 hari penuh, anggaran gangguan sekitar 43 menit. Tanyakan apakah 43 menit saat penutupan lelang dapat diterima sama seperti saat kedai tutup.

![Business concern → Measured impact → Agreed target](visual/25-flow.svg)

*Ilustrasi tambahan, terkait Table 25-1, hlm. 455.* Ubah persentase availability ke durasi pada periode yang disepakati, lalu periksa waktu kejadian yang paling merugikan.

### Negotiating with Other Architects

**Isi buku (hlm. 456).** Negosiasi antararchitect membutuhkan konteks, bukti dan pembandingan trade-off. Mencari kepentingan pihak lain membantu menghindari perdebatan preferensi pribadi.

**Ilustrasi tambahan.** Dua tim berbeda pendapat tentang queue dan topic. Uji perubahan saat subscriber baru ditambahkan dan ukur siapa dapat melihat data transaksi.

### Negotiating with Developers

**Isi buku (hlm. 457–458).** Ketika developer menolak keputusan, dengarkan persoalan implementasinya, ajak mereka membandingkan alternatif dan jelaskan dampak yang lebih luas.

**Ilustrasi tambahan.** Developer meminta akses tabel langsung demi latensi. Ukur jalur resmi bersama lalu uji apakah perbaikan query dapat memenuhi target sambil menjaga batas skema.

**Kasus buku, diadaptasi (hlm. 457–458).** Ketika developer menyukai framework Y dan architect memilih X karena kebutuhan keamanan, sepakati pembuktian yang dapat dilakukan dengan Y. Jika demonstrasi berhasil, keputusan dapat diperbaiki. Jika gagal, developer mengetahui sendiri batas opsi yang disukainya. Kesepakatan tentang kriteria sebelum percobaan membuat hasilnya berguna bagi kedua pihak.

## The Software Architect as a Leader

**Isi buku (hlm. 459).** Kepemimpinan architect muncul melalui cara berkomunikasi, bekerja sama dan menyeimbangkan tujuan jangka panjang dengan tindakan yang realistis.

**Ilustrasi tambahan.** Bagikan hasil percobaan yang gagal dan perubahan yang diambil sebagai konsekuensinya agar tim berani menyampaikan bukti serupa.

### The 4 Cs of Architecture

**Isi buku (hlm. 459–460).** Empat C dalam bab ini adalah communication, collaboration, clear dan concise. Menyampaikan persoalan secara jelas dan ringkas mengurangi peluang tim menambah kompleksitas akibat salah tafsir.

**Ilustrasi tambahan.** Ganti instruksi umum tentang ketahanan dengan satu skenario kehilangan koneksi, hasil yang diharapkan dan siapa yang dapat membantu mengujinya.

### Be Pragmatic, Yet Visionary

**Isi buku (hlm. 461).** Sikap visioner memberi arah, sedangkan pragmatisme menyesuaikan langkah dengan biaya, keterampilan serta tenggat. Keduanya perlu hadir dalam keputusan yang sama.

**Ilustrasi tambahan.** Tim ingin deployment per domain, tetapi baru memiliki satu pipeline. Mulai dari batas modul dan pengujian kontrak yang dapat dipakai dalam migrasi berikutnya.

### Leading Teams by Example

**Isi buku (hlm. 462–464).** Memimpin lewat teladan berarti memperlihatkan perilaku yang diharapkan, termasuk mendengarkan dan menimbang ide orang lain. Pernyataan architect dapat dianggap instruksi meski diniatkan sebagai saran.

**Ilustrasi tambahan.** Saat mengusulkan cache, nyatakan asumsi dan minta tim mengujinya. Jangan biarkan usulan informal berubah menjadi kewajiban tanpa evaluasi.

## Integrating with the Development Team

**Isi buku (hlm. 465–467).** Hubungan dengan tim memerlukan waktu yang sengaja dilindungi. Kelola rapat yang dibuat sendiri maupun undangan pihak lain serta hormati flow state developer.

**Ilustrasi tambahan.** Sediakan waktu konsultasi yang dapat diprediksi. Kumpulkan pertanyaan nonmendesak agar developer mendapat blok kerja tanpa banyak interupsi.

## Summary

**Isi buku (hlm. 468).** Negosiasi dan kepemimpinan membantu membangun hubungan kolaboratif dengan developer dan stakeholder. Kemampuan bekerja bersama orang lain merupakan bagian penting dari pekerjaan teknis architect.

**Ilustrasi tambahan.** Setelah keputusan, minta perwakilan bisnis dan developer menjelaskan kembali konsekuensi yang mereka terima. Perbedaan jawaban membuka ruang klarifikasi.

## Key takeaways

- Tanyakan dampak gangguan menurut pengguna dan jam bisnisnya.
- Ubah persentase availability ke durasi pada periode yang disepakati, lalu periksa waktu kejadian yang paling merugikan.
- Catat keputusan bersama dan jadwalkan evaluasi berdasarkan bukti.

## Pertanyaan active recall

1. Apakah target bulanan 99,9% cukup untuk menjamin lelang terakhir hari itu?
2. Jika dua orang sepakat pada angka availability tetapi berselisih soal biaya, pertanyaan bisnis apa yang membantu?

## Jawaban singkat

1. Anggaran agregat dapat dipenuhi meski semua downtime terjadi pada menit terpenting. Sepakati kemampuan pada jam penutupan serta biaya untuk menyediakannya, lalu ukur kedua sasaran.
2. Tanyakan kapan gangguan paling merugikan dan berapa lama transaksi penting boleh berhenti. Bandingkan pilihan biaya terhadap jendela tersebut.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 25, hlm. 453–468. [Indeks materi](index.md).
