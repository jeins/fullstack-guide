---
title: "Chapter 21 — Architectural Decisions"
---

# Chapter 21 — Architectural Decisions

Sumber: `21Fundamentals of Software Architecture.pdf`, hlm. cetak 387–403.

Enam bulan setelah migrasi, tim baru tahu bahwa Checkout memakai queue. Yang sulit ditemukan justru alasan pemilihannya dan kondisi yang membuat keputusan itu perlu berubah.

## Architectural Decision Antipatterns

**Isi buku (hlm. 387).** Antipattern keputusan merugikan tim melalui penundaan, pengulangan perdebatan, atau hilangnya versi yang sah. Ketiganya menyulitkan orang yang akan menjalankan keputusan.

**Ilustrasi tambahan.** Catat kapan keputusan diperlukan untuk membuka pekerjaan berikutnya dan siapa yang terdampak. Lalu periksa apakah konteksnya bisa ditemukan tanpa menghubungi penulis.

### The Covering Your Assets Antipattern

**Isi buku (hlm. 387–388).** Covering Your Assets muncul ketika ketakutan salah membuat architect terus menunda. Last responsible moment memberi waktu mengumpulkan bukti sebelum menunda justru menghilangkan opsi.

**Ilustrasi tambahan.** Tunda pilihan broker selama prototipe masih menguji kebutuhan. Tetapkan tanggal keputusan sebelum kontrak produksi dan pengadaan mengunci pilihan.

### Groundhog Day Antipattern

**Isi buku (hlm. 389).** Groundhog Day terjadi ketika alasan dan keputusan tidak tersimpan, sehingga tim mengulang debat yang sama setiap kali peserta berganti.

**Ilustrasi tambahan.** Saat usulan mengganti queue muncul lagi, baca asumsi keputusan terakhir. Bahas bukti baru seperti perubahan volume, lalu pertahankan atau revisi keputusan.

### Email-Driven Architecture Antipattern

**Isi buku (hlm. 389).** Email memudahkan pemberitahuan tetapi menghasilkan salinan yang cepat kedaluwarsa. Kirim konteks singkat dan tautan ke satu sumber keputusan kepada orang yang terdampak.

**Ilustrasi tambahan.** Bila penerima meneruskan email lama setelah perubahan aturan, tautannya tetap mengarah ke status terkini termasuk keputusan pengganti.

## Architectural Significance

**Isi buku (hlm. 390).** Keputusan signifikan memengaruhi struktur, karakteristik, dependensi, antarmuka atau teknik konstruksi sistem. Pilihan produk dapat signifikan bila penting untuk memenuhi suatu karakteristik.

**Ilustrasi tambahan.** Memilih broker karena mendukung recovery yang wajib menjadi keputusan arsitektur. Catat uji pemulihan yang mendukung alasan itu.

## Architectural Decision Records

**Isi buku (hlm. 391).** Architectural Decision Record (ADR) adalah catatan keputusan singkat dan dapat ditemukan kembali. Ia memberi hubungan antara situasi, pilihan dan akibatnya.

**Ilustrasi tambahan.** Pembaca beberapa tahun kemudian dapat mengetahui kapan pilihan queue layak dibuka kembali, meskipun diagram belum berubah.

### Basic Structure

**Isi buku (hlm. 392–397).** Struktur inti mencakup title, status, context, decision dan consequences. Compliance menjelaskan mekanisme pemeriksaan dan notes menyimpan metadata. RFC dengan tenggat membantu memperoleh masukan. Keputusan pengganti merujuk keputusan lama.

**Ilustrasi tambahan.** ADR-12 berstatus accepted. Ketika asumsi berubah, buat ADR-19 yang menggantikannya dan hubungkan keduanya. Riwayat yang utuh menjelaskan mengapa dua keputusan pernah masuk akal.

![Context → Decision → Consequences](visual/21-flow.svg)

*Ilustrasi tambahan, terkait Figure 21-2, hlm. 392.* Telusuri status, bukti dan tautan pengganti sebelum memakai standar lama.

### Example

**Isi buku (hlm. 398–399).** Contoh lelang mendokumentasikan pilihan cara menyampaikan tawaran kepada Tracker dan Streamer, termasuk alasan dan konsekuensi masing-masing saluran.

**Ilustrasi tambahan.** Tulis keputusan eksplisit mengenai pemilik pesan serta kemampuan memantau backlog per konsumen. Jika topic kelak menyediakan kemampuan setara, ada kriteria konkret untuk evaluasi.

**Contoh ADR ringkas — ilustrasi tambahan.** *Status*: diterima untuk uji coba. *Context*: penundaan Analytics tidak boleh menahan Tracker. *Decision*: Bid Capture mengirim ke dua queue khusus. *Consequences*: backlog masing-masing dapat dipantau, sedangkan pengirim perlu menangani kegagalan parsial jika hanya satu pengiriman berhasil. *Compliance*: hentikan Analytics dan cocokkan semua ID tawaran yang tercatat di Tracker. *Pemicu review*: kebutuhan menambah banyak konsumen atau perubahan kemampuan broker.

### Storing ADRs

**Isi buku (hlm. 400).** Simpan ADR di tempat yang sesuai lingkup keputusan dan dapat dijangkau pemakai. Repositori tim cocok untuk keputusan lokal, sedangkan keputusan lintas tim butuh indeks yang dapat ditemukan bersama.

**Ilustrasi tambahan.** Tambahkan tautan dari dokumen layanan ke ADR enterprise yang mengatur akses data. Hindari menyalin isinya ke lima repo.

### ADRs as Documentation

**Isi buku (hlm. 401).** Kumpulan ADR menjadi riwayat evolusi sistem bila urutan, status dan alasan mudah dibaca. Diagram saja jarang menjelaskan mengapa jalur alternatif ditolak.

**Ilustrasi tambahan.** Sebelum migrasi, filter ADR yang menyentuh pembayaran dan periksa keputusan yang sudah superseded.

### Using ADRs for Standards

**Isi buku (hlm. 402).** Format ADR dapat dipakai untuk standar agar konteks, cakupan, akibat dan penegakannya dapat diuji kembali.

**Ilustrasi tambahan.** Standar logging mewajibkan correlation ID pada alur pesanan. Tuliskan jalur yang terkena dan cara tim memeriksa lognya.

### Using ADRs with Existing Systems

**Isi buku (hlm. 402).** Pada sistem lama, rekonstruksi alasan dari bukti serta orang yang mengenal keputusan. Bedakan sejarah yang terverifikasi dari asumsi saat ini.

**Ilustrasi tambahan.** Jika alasan pemilihan database tak lagi diketahui, simpan fakta yang terlihat dan keputusan tim sekarang untuk mempertahankan atau menggantinya.

### Leveraging Generative AI and LLMs in Architectural Decisions

**Isi buku (hlm. 402–403).** LLM dapat membantu menyusun alternatif, pertanyaan atau draf, tetapi kualitas keputusan bergantung pada konteks nyata serta verifikasi manusia. Tanggung jawab tetap pada orang yang menyepakati keputusan.

**Ilustrasi tambahan.** Minta daftar risiko dari draft ADR, lalu cocokkan dengan batas biaya, pengalaman tim dan hasil uji. Buang alasan yang tidak didukung data proyek.

## Rangkuman belajar

- Satu ADR menjawab keputusan apa yang berlaku, mengapa, dan untuk kondisi mana.
- Telusuri status, bukti dan tautan pengganti sebelum memakai standar lama.
- Gunakan komunikasi tim untuk mengarahkan pemakai ke sumber keputusan.

## Pertanyaan active recall

1. Ketika keputusan berubah, bagaimana menyimpan alasan lama?
2. Apa yang harus dicatat agar keputusan queue per konsumen dapat dievaluasi ulang secara adil?

## Jawaban singkat

1. Menimpa keputusan mengaburkan asumsi yang dahulu mengarahkan implementasi. Hubungkan kedua ADR, tandai status, dan jelaskan perubahan konteks yang memotivasi pilihan baru.
2. Catat tujuan backpressure dan monitoring, alternatif topic, biaya pengiriman ganda, status keputusan serta kondisi yang dapat mengubah pilihan.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 21, hlm. 387–403. [Indeks materi](index.md).
