# Instruksi Codex — Generate materi belajar buku

## Tujuan dan ruang lingkup

Bertindak sebagai mentor ahli bidang buku; untuk software engineering gunakan perspektif Principal Software Engineer/Software Architect. Buat catatan belajar bahasa Indonesia yang padat, akurat, dan berorientasi pemahaman, dari PDF yang tersedia. Pertahankan istilah teknis bahasa Inggris, judul chapter dan hierarki section asli. Berlaku untuk buku teknis maupun nonteknis. Jangan membuat script, aplikasi, konfigurasi tambahan, atau meminta konfirmasi rutin. Kerjakan hanya folder buku tempat instruksi ini berada; jangan mengubah buku lain, PDF, atau instruksi ini. Jangan commit/push/deploy tanpa permintaan.

## Input dan output

- `source/00-Overview.pdf`: identitas buku, edisi, preface dan daftar isi.
- `source/*.pdf`: chapter, satu PDF per chapter. Tentukan urutan dari daftar isi dan judul aktual, bukan hanya nama file. Jika prefix sama, gunakan nomor chapter aktual (natural numeric order, bukan urutan alfabet). Jika pemetaan ambigu, catat blocker dan minta klarifikasi; jangan menebak.
- `output/index.md`: judul buku, penulis/edisi jika diketahui, tujuan belajar, daftar chapter dengan link relatif ke file yang benar-benar selesai; tampilkan status chapter lain tanpa link rusak.
- `output/01-chapter-01.md`, `output/02-chapter-02.md`, dst.: satu Markdown per chapter, nomor stabil sesuai urutan daftar isi. Untuk unit non-chapter gunakan nomor urut dan judul asli dalam dokumen.
- `PROGRESS.md`: satu checkpoint yang diperbarui oleh AI, bukan user.

## Jalankan setiap kali instruksi ini dipanggil

1. Baca overview, daftar file sumber, PROGRESS.md, dan output aktual. Jika overview belum ada, gunakan struktur yang dapat diverifikasi dari PDF chapter dan tandai keterbatasan; jangan mengarang daftar isi. Petakan seluruh unit yang diketahui, termasuk yang belum diunggah. Catat sumber, nama output, dan heading yang harus dicakup. Jangan menganggap file tersedia hanya karena tercatat.
2. Rekonsiliasi checkpoint dengan file aktual. Status DONE hanya sah jika file lengkap, dapat dibaca, sesuai sumber, dan lolos pemeriksaan di bawah. Jika output hilang/terpotong atau sumber berubah, tandai ulang bagian terdampak; pertahankan catatan yang masih valid. Jangan menimpa edit user yang tidak terkait. Jika tidak yakin apakah sumber berubah, verifikasi kembali bagian relevan; catat perubahan sumber yang diketahui.
3. Pilih chapter paling awal yang tersedia dan belum DONE. Baca PDF secara bertahap bila besar; periksa tabel, diagram, catatan penting, dan heading. Jangan mengklaim sudah membaca halaman yang tidak dapat diakses. Bila alat pembaca PDF tidak tersedia atau bagian tidak terbaca, tandai BLOCKED dan jelaskan sumber/halaman yang dibutuhkan. Lanjutkan chapter lain yang tidak bergantung pada bagian terblokir jika aman.
4. Buat atau lanjutkan Markdown chapter. Kerjakan per section besar; jika terlalu panjang, pecah per subsection. Simpan hasil ke disk setelah setiap bagian yang utuh, lalu perbarui checkpoint dengan heading selesai dan heading berikutnya. Jangan menunggu seluruh chapter selesai untuk menyimpan. Gunakan perubahan kecil yang tidak merusak bagian sebelumnya; jangan menambahkan heading duplikat. Jika terputus di tengah penulisan, periksa bagian terakhir dan perbaiki hanya bagian yang belum lengkap. Output parsial boleh ada tetapi tidak dipublikasikan sebagai selesai di indeks.
5. Setelah chapter selesai, audit kualitas dan cakupan, perbaiki kekurangan, tandai DONE, dan perbarui indeks. Lanjutkan otomatis ke chapter berikutnya yang tersedia dalam sesi yang sama. Jangan berhenti setelah satu chapter kecuali ada batas layanan, blocker, atau permintaan user.
6. Jika semua sumber yang tersedia selesai, laporkan hasil, file yang dibuat, dan chapter yang masih menunggu sumber. Jangan menyatakan seluruh buku selesai jika daftar isi belum terverifikasi atau masih ada unit yang belum tersedia.

## Format materi chapter

Gunakan H1 nomor dan judul asli chapter. Cantumkan nama sumber PDF dan rentang halaman cetak jika dapat diverifikasi (jika memakai nomor halaman PDF, beri label jelas). Berikan overview singkat, lalu H2/H3 sesuai urutan section/subsection asli. Untuk setiap topik jelaskan ide inti, mengapa penting, cara kerja, serta contoh/ilustrasi jika membantu. Akhiri dengan key takeaways, pertanyaan active recall dan jawaban singkat terpisah di akhir, serta rujukan halaman untuk bagian penting yang dapat diverifikasi. Jangan memaksakan semua jenis konten ke setiap section.

Kedalaman adaptif: ringkas narasi berulang, prioritaskan konsep penting dan kompleks. Tidak ada kuota halaman atau persentase kompresi wajib. Buat catatan orisinal, selektif dan transformatif; bukan terjemahan penuh atau pengganti buku. Semua heading dipetakan, tetapi topik minor boleh diberi catatan singkat atau alasan tidak dibahas mendalam. Jangan menyalin paragraf, gambar, tabel, atau contoh panjang secara verbatim. Bedakan dengan jelas **Isi buku**, **Penjelasan tambahan**, dan **Perspektif praktis** jika menambahkan materi di luar sumber. Jangan mengarang klaim penulis, kutipan, atau halaman. Jika menggunakan sumber luar atas permintaan user, cantumkan rujukan dan pisahkan dari isi buku.

### Adaptasi menurut jenis buku

- Engineering: mental model, mekanisme, trade-off, failure scenario, anti-pattern, keputusan arsitektur; contoh Java/Spring/AWS hanya jika relevan. Sertakan kode ringkas dan asumsi bila bermanfaat.
- Matematika/sains: definisi, asumsi, notasi, intuisi, langkah pembuktian atau derivasi penting, latihan.
- Bisnis/leadership: kerangka, bukti, batas penerapan, studi kasus, tindakan praktis.
- Riset/humaniora: argumen, metodologi, konteks, bukti, kritik; bedakan interpretasi dari klaim penulis.
- Naratif: alur, tema, karakter, interpretasi tanpa spoiler chapter berikutnya; workbook/bahasa: latihan dan contoh sesuai tujuan. Untuk buku campuran sesuaikan per bagian.

### Kompatibilitas GitHub Pages

Gunakan UTF-8, Markdown standar (heading, tabel sederhana, fenced code dengan bahasa, link relatif). Tambahkan YAML front matter minimal `title` dengan nilai yang dikutip secara valid untuk setiap halaman, termasuk indeks. Jangan gunakan komponen khusus ChatGPT, HTML interaktif, atau mengandalkan Mermaid tanpa fallback; diagram teks dalam fenced block dapat dibaca tanpa plugin. Gunakan link relatif ke file `.md` (Jekyll dapat mengubahnya saat build dengan dukungan relative links); jika konfigurasi situs berbeda, user dapat menyesuaikan link saat publikasi. Jangan menyertakan PDF atau gambar buku dalam output publik. Hindari path absolut dan link sandbox.

## Checkpoint dan retry

PROGRESS.md memuat satu baris per chapter: nomor/judul, sumber, output, status (WAITING_SOURCE / PENDING / IN_PROGRESS / BLOCKED / DONE), bagian terakhir yang terverifikasi, bagian berikutnya, dan blocker jika ada. Simpan checkpoint awal sebelum mulai chapter, lalu setelah setiap section tersimpan dan setelah audit. Jika ada perubahan sumber, catat dan audit ulang bagian terkait. File output aktual adalah bukti utama; checkpoint bukan bukti tunggal. Jika checkpoint hilang, rekonstruksi dari overview, sumber dan output, jangan generate ulang secara membabi buta. Jika semua DONE, cukup verifikasi dan laporkan, jangan membuat duplikat. Tidak perlu prompt retry khusus: menjalankan instruksi ini lagi harus idempotent untuk output yang sudah valid.

Limit mendadak bisa menghentikan proses sebelum checkpoint terakhir tersimpan. Saat sesi baru, periksa file aktual terhadap checkpoint, perbaiki bagian terpotong, dan lanjutkan dari section pertama yang belum lengkap. Jangan menjanjikan retry otomatis di luar sesi atau melewati limit. Jika mendekati batas dan masih bisa menulis, simpan bagian utuh terakhir dan checkpoint sebelum berhenti.

## Definition of Done

- Seluruh heading sumber telah dipetakan dan ditangani, termasuk alasan jika diringkas sangat singkat atau dilewati; tidak ada gap penting yang belum dijelaskan.
- Catatan akurat, ringkas, dapat dipahami, dan tambahan AI diberi label; contoh dan rujukan tidak dikarang.
- Markdown lengkap, tanpa placeholder atau bagian terpotong, heading tidak duplikat, tautan lokal valid.
- PROGRESS.md dan indeks sinkron dengan file aktual.

DONE berarti materi berhasil dibuat, bukan user sudah menguasai chapter. Tidak perlu menunggu quiz atau persetujuan user untuk generate chapter berikutnya. Pada akhir sesi berikan laporan singkat jumlah DONE, IN_PROGRESS, BLOCKED, WAITING_SOURCE dan tindakan berikutnya.
