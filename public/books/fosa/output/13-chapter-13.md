---
title: "Chapter 13 — Microkernel Architecture Style"
---

# Chapter 13 — Microkernel Architecture Style

Sumber: `13Fundamentals of Software Architecture.pdf`, hlm. cetak 193–208.

Satu produk harus mendukung banyak variasi aturan tanpa mengubah alur umum setiap kali variasi baru hadir. Pertanyaan desainnya adalah apa yang stabil dan di mana variasi boleh masuk.

## Topology

**Isi buku (hlm. 193).** Microkernel membagi aplikasi menjadi core dan plug-in. Core menyediakan kemampuan dasar dan memanggil ekstensi pada titik yang disediakan.

**Ilustrasi tambahan.** Proses penilaian menerima perangkat, mencari penilai sesuai model, lalu menyimpan hasil melalui alur yang sama.

## Style Specifics

**Isi buku (hlm. 194).** Batas antara perilaku umum dan khusus menentukan keberhasilan style ini. Tim perlu menentukan bagaimana ekstensi ditemukan, dipanggil dan diberi data.

**Ilustrasi tambahan.** Siapkan dua aturan penilaian yang berbeda. Periksa apakah menambahkan aturan kedua memerlukan perubahan pada algoritme core.

### Core System

**Isi buku (hlm. 194–197).** Core memuat fungsi minimum atau workflow bersama. Susunan internalnya sendiri bisa layered atau modular.

**Ilustrasi tambahan.** Pindahkan percabangan per model telepon keluar dari core. Pertahankan pemeriksaan input umum dan pencatatan hasil di dalamnya.

### Plug-In Components

**Isi buku (hlm. 198–199).** Plug-in mengemas perilaku khusus, sebagai library, namespace atau komponen yang diakses secara remote. Kemampuan instalasi dinamis bergantung pada mekanisme implementasi.

**Ilustrasi tambahan.** Jika plug-in berupa package di dalam aplikasi, menambahnya mungkin tetap memerlukan rilis penuh. Jika remote, uji timeout serta versi kontraknya.

### The Spectrum of "Microkern-ality"

**Isi buku (hlm. 200).** Ukuran core berada pada spektrum. Pada beberapa alat hampir semua fitur berasal dari plug-in, sedangkan aplikasi bisnis dapat menempatkan sebagian besar alur di core.

**Ilustrasi tambahan.** Untuk kalkulator promo, letakkan urutan validasi bersama dalam core dan biarkan plug-in menentukan aturan setiap cabang.

### Registry

**Isi buku (hlm. 201).** Registry memetakan identitas ekstensi ke implementasi atau alamatnya beserta cara memanggilnya.

**Ilustrasi tambahan.** Permintaan untuk model X mencari kunci X. Bila tidak terdaftar, tampilkan hasil belum didukung daripada memakai penilai model lain.

![Assessment core → Model registry → Device plug-in](visual/13-flow.svg)

*Ilustrasi tambahan, terkait Figures 13-1 dan 13-7, hlm. 194, 200.* Daftarkan penilai baru lalu periksa apakah kode core atau plug-in lain ikut berubah.

### Contracts

**Isi buku (hlm. 201).** Kontrak menyepakati input, keluaran dan cara integrasi. Adapter dapat menjembatani ekstensi pihak ketiga dengan bentuk internal yang stabil.

**Ilustrasi tambahan.** Uji plug-in lama terhadap kontrak baru sebelum rilis. Kolom wajib tambahan dapat mematahkan ekstensi yang belum diperbarui.

## Data Topologies

**Isi buku (hlm. 202).** Core umumnya memiliki data bersama. Plug-in dapat memiliki data khusus agar perubahan skemanya tetap lokal.

**Ilustrasi tambahan.** Aturan diagnostik model X disimpan oleh plug-in X. Perubahan ambangnya tidak memerlukan migrasi tabel untuk semua perangkat.

## Cloud Considerations

**Isi buku (hlm. 203).** Kemampuan cloud bergantung pada lokasi core dan ekstensi. Pemanggilan remote menambah pilihan deployment sekaligus biaya komunikasi.

**Ilustrasi tambahan.** Ekstensi berat dapat dipisahkan ke worker. Ukur apakah tambahan latensi masih sesuai batas penilaian di kios.

## Common Risks

**Isi buku (hlm. 203).** Risiko utama adalah core yang terlalu sering berubah dan ketergantungan tersembunyi antarekstensi. Keduanya meniadakan manfaat isolasi variasi.

**Ilustrasi tambahan.** Lihat riwayat tiga rilis terakhir. Bila setiap ekstensi baru menuntut perubahan core serta plug-in lama, tinjau batas ekstensi.

### Volatile Core

**Isi buku (hlm. 203).** Volatile core membuat perubahan lokal menyebar ke seluruh produk. Frekuensi perubahan core menjadi sinyal bahwa variasi belum dipisahkan dengan baik.

**Ilustrasi tambahan.** Jika setiap ketentuan pajak daerah menambah satu if dalam core, sediakan titik ekstensi untuk keputusan yang memang bervariasi.

### Plug-In Dependencies

**Isi buku (hlm. 204).** Plug-in yang bergantung pada detail plug-in lain harus diujikan serta dirilis bersama. Perubahan versi satu pihak dapat merusak ekstensi lain.

**Ilustrasi tambahan.** Plug-in retur membaca kelas privat plug-in diskon. Pindahkan data yang benar-benar diperlukan ke kontrak yang dimiliki core.

## Governance

**Isi buku (hlm. 204).** Ukur churn core dan periksa dependensi plug-in. Pemeriksaan graf kode dapat menemukan hubungan yang semestinya dilarang.

**Ilustrasi tambahan.** Tolak import langsung lintas package ekstensi, lalu uji bahwa dua plug-in dapat dipasang dan dijalankan secara terpisah.

## Team Topology Considerations

**Isi buku (hlm. 204).** Kepemilikan core dan ekstensi memungkinkan spesialisasi domain. Tim platform dapat menyediakan alat pengembangan serta pengujian kontrak yang seragam.

**Ilustrasi tambahan.** Tim perangkat baru mendapat contoh kontrak, fixture dan cara registrasi sehingga perubahan tidak menunggu tim core menulis seluruh implementasinya.

## Architecture Characteristics Ratings

**Isi buku (hlm. 205–206).** Extensibility dan testability kuat bila kontrak stabil. Bila semua plug-in berjalan di proses yang sama, resource dan kegagalan proses tetap dibagi.

**Ilustrasi tambahan.** Uji plug-in baru secara terisolasi, kemudian uji integrasinya dengan anggaran memori core dan beban nyata.

## Examples and Use Cases

**Isi buku (hlm. 207–208).** Alat pengembangan, perangkat lunak pajak serta pemrosesan klaim menunjukkan variasi aturan di atas proses bersama. Aturan yurisdiksi dapat dikemas dalam ekstensi tersendiri.

**Ilustrasi tambahan.** Pilih satu wilayah dengan kebijakan berbeda. Verifikasi perhitungan untuk wilayah itu dan jalankan regresi pada wilayah lama.

**Contoh adaptasi buku (hlm. 207–208).** Dua yurisdiksi dapat memperlakukan kerusakan kaca mobil secara berbeda meski urutan pengajuan klaim sama. Core memproses pengajuan lalu memilih plug-in yurisdiksi untuk menilai cakupan polis. Tim bisa mengganti aturan wilayah A dan menjalankan fixture wilayah B untuk memeriksa isolasi. Perubahan format pengajuan bersama tetap perlu diuji pada semua plug-in yang memakainya.

## Rangkuman belajar

- Tetapkan alur umum dan satu titik tempat perilaku khusus boleh masuk.
- Daftarkan penilai baru lalu periksa apakah kode core atau plug-in lain ikut berubah.
- Uji kecocokan kontrak serta perilaku saat registry tidak menemukan implementasi.

## Pertanyaan active recall

1. Di mana menambahkan aturan penilaian yang hanya berlaku untuk satu perangkat?
2. Apa yang perlu diuji ketika satu plug-in baru memerlukan versi kontrak berbeda?

## Jawaban singkat

1. Perubahan core setiap kali model hadir menaikkan biaya regresi semua perangkat. Ekstensi tersendiri cocok jika kontraknya mampu menampung aturan itu tanpa mengubah core.
2. Jalankan fixture plug-in lama dan baru terhadap core. Bila perubahan wajib menyentuh semua ekstensi, evaluasi versioning atau adapter sebelum mengganti kontrak bersama.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 13, hlm. 193–208. [Indeks materi](index.md).
