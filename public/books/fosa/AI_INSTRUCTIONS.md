# Instruksi Codex — Generate materi belajar buku

## Tujuan dan ruang lingkup

Bertindak sebagai mentor ahli bidang buku; untuk software engineering gunakan perspektif Principal Software Engineer/Software Architect. Buat catatan belajar bahasa Indonesia yang padat, akurat, dan berorientasi pemahaman, dari PDF yang tersedia. Pertahankan istilah teknis bahasa Inggris, judul chapter dan hierarki section asli. Berlaku untuk buku teknis maupun nonteknis. Batasi artefak pada materi belajar, aset chapter, contoh Java yang relevan, dan satu HTML akhir yang dijelaskan di bawah. Kerjakan keputusan rutin secara mandiri. Kerjakan hanya folder buku tempat instruksi ini berada; jangan mengubah buku lain, PDF, atau instruksi ini. Jangan commit/push/deploy tanpa permintaan.

## Input dan output

- `source/00-Overview.pdf`: identitas buku, edisi, preface dan daftar isi.
- `source/*.pdf`: chapter, satu PDF per chapter. Tentukan urutan dari daftar isi dan judul aktual, bukan hanya nama file. Jika prefix sama, gunakan nomor chapter aktual (natural numeric order, bukan urutan alfabet). Jika pemetaan ambigu, catat blocker dan minta klarifikasi; jangan menebak.
- `output/index.md`: judul buku, penulis/edisi jika diketahui, tujuan belajar, daftar chapter dengan link relatif ke file yang benar-benar selesai; tampilkan status chapter lain tanpa link rusak.
- `output/01-chapter-01.md`, `output/02-chapter-02.md`, dst.: satu Markdown per chapter, nomor stabil sesuai urutan daftar isi. Untuk unit non-chapter gunakan nomor urut dan judul asli dalam dokumen.
- `output/visual/` dan `output/java/`: folder bersama seluruh chapter. Pertahankan folder bersama yang sudah dipakai Markdown apabila proyek memiliki struktur setara.
- `output/rangkuman-interaktif.html`: satu halaman interaktif untuk seluruh buku setelah semua chapter selesai.
- `PROGRESS.md`: satu checkpoint yang diperbarui oleh AI, bukan user.

## Jalankan setiap kali instruksi ini dipanggil

1. Baca overview, daftar file sumber, PROGRESS.md, dan output aktual. Jika overview belum ada, gunakan struktur yang dapat diverifikasi dari PDF chapter dan tandai keterbatasan; jangan mengarang daftar isi. Petakan seluruh unit yang diketahui, termasuk yang belum diunggah. Catat sumber, nama output, dan heading yang harus dicakup. Jangan menganggap file tersedia hanya karena tercatat.
2. Rekonsiliasi checkpoint dengan file aktual. Status DONE hanya sah jika file lengkap, dapat dibaca, sesuai sumber, dan lolos pemeriksaan di bawah. Jika output hilang/terpotong atau sumber berubah, tandai ulang bagian terdampak; pertahankan catatan yang masih valid. Jangan menimpa edit user yang tidak terkait. Jika tidak yakin apakah sumber berubah, verifikasi kembali bagian relevan; catat perubahan sumber yang diketahui.
3. Pilih chapter paling awal yang tersedia dan belum DONE. Baca PDF secara bertahap bila besar; periksa tabel, diagram, catatan penting, dan heading. Jangan mengklaim sudah membaca halaman yang tidak dapat diakses. Bila alat pembaca PDF tidak tersedia atau bagian tidak terbaca, tandai BLOCKED dan jelaskan sumber/halaman yang dibutuhkan. Lanjutkan chapter lain yang tidak bergantung pada bagian terblokir jika aman.
4. Buat atau lanjutkan Markdown chapter. Kerjakan per section besar; jika terlalu panjang, pecah per subsection. Simpan hasil ke disk setelah setiap bagian yang utuh, lalu perbarui checkpoint dengan heading selesai dan heading berikutnya. Jangan menunggu seluruh chapter selesai untuk menyimpan. Gunakan perubahan kecil yang tidak merusak bagian sebelumnya; jangan menambahkan heading duplikat. Jika terputus di tengah penulisan, periksa bagian terakhir dan perbaiki hanya bagian yang belum lengkap. Output parsial boleh ada tetapi tidak dipublikasikan sebagai selesai di indeks.
5. Setelah chapter selesai, audit kualitas dan cakupan, perbaiki kekurangan, tandai DONE, dan perbarui indeks. Lanjutkan otomatis ke chapter berikutnya yang tersedia dalam sesi yang sama. Jangan berhenti setelah satu chapter kecuali ada batas layanan, blocker, atau permintaan user.
6. Jika semua sumber yang tersedia selesai, laporkan hasil, file yang dibuat, dan chapter yang masih menunggu sumber. Jika daftar isi terverifikasi dan seluruh chapter berstatus DONE setelah audit, jalankan tahap akhir di bagian terakhir dokumen ini. Jika masih ada chapter tertunda, laporkan progres dan lanjutkan dari checkpoint pada sesi berikutnya.

## Format materi chapter

Gunakan H1 nomor dan judul asli chapter. Cantumkan nama sumber PDF dan rentang halaman cetak jika dapat diverifikasi (jika memakai nomor halaman PDF, beri label jelas). Berikan overview singkat, lalu H2/H3 sesuai urutan section/subsection asli. Untuk setiap section dan subsection materi, gunakan urutan **konsep dari buku → contoh → pembahasan**. Terapkan juga pada subtopik di dalam satu heading. Overview memperkenalkan masalah utama chapter. References, latihan, dan bagian editorial mengikuti fungsi masing-masing.

### Cara mengajar setiap konsep

1. **Konsep dari buku (hlm. …).** Baca bagian PDF yang bersangkutan. Dengan redaksi sendiri, terangkan arti istilah, masalah yang diselesaikan, dan cara kerjanya. Gunakan bahasa Indonesia yang mudah diikuti developer yang baru mempelajari topik tersebut. Pertahankan istilah teknis bahasa Inggris dan jelaskan saat pertama muncul. Cantumkan hanya halaman yang benar-benar mendukung uraian.
2. **Jika heading memuat beberapa konsep, uraikan masing-masing.** Jelaskan hubungan atau perbedaannya sebelum masuk ke kasus gabungan. Untuk ACID, bahas Atomicity, Consistency, Isolation, dan Durability satu per satu. Sesudah definisi tiap sifat, gunakan transfer yang sama dengan kondisi kegagalan berbeda agar pembaca melihat jaminan yang diberikan masing-masing.
3. **Contoh.** Dahulukan contoh yang membantu pembaca memahami argumen buku. Ceritakan kembali secara singkat dengan kata sendiri. Nyatakan mana contoh yang diadaptasi dari buku dan mana **ilustrasi tambahan**. Untuk proses teknis, tunjukkan keadaan awal, urutan tindakan, apa yang dilihat tiap pihak, dan keadaan akhir. Jelaskan langkah yang menyebabkan hasil tersebut. Gunakan nama, angka, atau timeline sederhana bila membantu.
4. **Perspektif praktis.** Pada keputusan engineering yang penting, bimbing pembaca dari pemahaman developer menuju penalaran Principal Engineer. Nyatakan jaminan yang dibutuhkan pengguna, asumsi desain, kondisi ketika jaminan gagal, pilihan penanganan beserta biayanya, dan cara mengujinya. Pilih detail yang relevan untuk konsep tersebut.
5. Gunakan gambar diagram untuk urutan pesan, aliran data atau transaksi bersamaan ketika uraian saja sulit diikuti. Beri label pelaku, arah, dan urutan waktu. Sesudah diagram, tunjuk satu langkah dan jelaskan artinya. Gunakan tabel bila pembaca perlu membandingkan jaminan atau pilihan. Ringkas topik sederhana dan beri ruang untuk mekanisme yang sulit. Tidak ada kuota kata atau halaman.

**Contoh standar kedalaman — Write Skew and Phantoms.** Awali dengan konsep _write skew_: dua transaksi mengambil keputusan dari keadaan yang masing-masing masih tampak sah, lalu perubahan pada baris berbeda bersama-sama melanggar aturan antarbaris. Jelaskan _phantom_ melalui hubungan antara predikat pencarian dan himpunan baris yang memenuhi syarat itu. Setelah keduanya jelas, telusuri kasus dokter jaga untuk write skew pada baris yang sudah ada, lalu kasus reservasi untuk keputusan berdasarkan hasil pencarian kosong. Tunjukkan mengapa mengunci baris hasil pencarian tidak melindungi slot kosong. Gunakan pola penjelasan ini pada konsep lain dengan contoh yang sesuai bidang buku.

### Summary dan penutup chapter

Jika sumber memiliki **Summary**, pertahankan posisi dan judul aslinya. Ikuti alur gagasan, penekanan, dan batasan penulis dalam bahasa Indonesia dengan redaksi orisinal. Cantumkan halaman Summary dan pastikan setiap gagasan utama terwakili. Letakkan **Ilustrasi tambahan** atau bedah kasus sesudah Summary sebagai penerapan tersendiri. Jika buku tidak memiliki Summary, beri label **Rangkuman belajar** untuk sintesis yang dibuat AI. Tutup materi dengan key takeaways, pertanyaan active recall, jawaban singkat terpisah, dan rujukan. Sertakan pertanyaan yang meminta pembaca memprediksi hasil atau menjelaskan alasan suatu pilihan.

Semua heading sumber dipetakan. Bagian minor boleh ditangani singkat. Buat catatan selektif dan transformatif. Jangan menyalin paragraf, gambar, tabel atau contoh panjang secara verbatim. Bedakan **Isi buku**, **Penjelasan tambahan**, dan **Perspektif praktis**. Jangan mengarang klaim penulis, kutipan, atau halaman. Jika menggunakan sumber luar atas permintaan user, cantumkan rujukan dan pisahkan dari isi buku.

### Gambar dan contoh Java dalam Markdown

Periksa visual yang membantu menjelaskan mekanisme dalam sumber. Gambar ulang diagram tersebut secara orisinal sebagai SVG atau PNG di `visual/`. Cantumkan nomor figure atau halaman yang terverifikasi. Tandai gambar buatan sendiri sebagai **Ilustrasi tambahan**. Sisipkan gambar setelah konsep terkait dengan tautan relatif, alt text yang bermakna, dan penjelasan tentang satu langkah yang perlu diperhatikan pembaca. Gunakan nama aset unik per chapter supaya paket beberapa chapter bisa digabung.

Untuk materi engineering, sertakan contoh Java bila sebuah mekanisme lebih mudah dipahami dengan menjalankannya. Jika buku memakai bahasa lain, adaptasi perilakunya dan jelaskan asumsi yang berubah. Simpan program di `java/`, tautkan dan tampilkan bagian penting di Markdown. Sertakan input kecil, perintah menjalankan, langkah yang mengubah state, keluaran, dan batas simulasi. Jalankan program dan cocokkan keluaran jika runtime tersedia. Nyatakan bila contoh belum diuji. Saat permintaan hanya menambah aset, sisipkan materi baru pada bagian yang relevan dan pertahankan isi yang sudah disetujui.

### Adaptasi menurut jenis buku

- Engineering: mental model, mekanisme, trade-off, failure scenario, anti-pattern, keputusan arsitektur; contoh Java/Spring/AWS hanya jika relevan. Sertakan kode ringkas dan asumsi bila bermanfaat.
- Matematika/sains: definisi, asumsi, notasi, intuisi, langkah pembuktian atau derivasi penting, latihan.
- Bisnis/leadership: kerangka, bukti, batas penerapan, studi kasus, tindakan praktis.
- Riset/humaniora: argumen, metodologi, konteks, bukti, kritik; bedakan interpretasi dari klaim penulis.
- Naratif: alur, tema, karakter, interpretasi tanpa spoiler chapter berikutnya; workbook/bahasa: latihan dan contoh sesuai tujuan. Untuk buku campuran sesuaikan per bagian.

### Kompatibilitas GitHub Pages

Gunakan UTF-8, Markdown standar (heading, tabel sederhana, fenced code dengan bahasa, link relatif). Tambahkan YAML front matter minimal `title` dengan nilai yang dikutip secara valid untuk setiap halaman, termasuk indeks. Untuk halaman chapter dan indeks, gunakan Markdown serta gambar yang tampil tanpa plugin. Gunakan HTML interaktif hanya untuk rangkuman akhir seluruh buku. Gunakan link relatif ke file `.md` (Jekyll dapat mengubahnya saat build dengan dukungan relative links); jika konfigurasi situs berbeda, user dapat menyesuaikan link saat publikasi. Jangan menyertakan PDF atau gambar buku dalam output publik. Hindari path absolut dan link sandbox.

## Checkpoint dan retry

PROGRESS.md memuat satu baris per chapter: nomor/judul, sumber, output, status (WAITING_SOURCE / PENDING / IN_PROGRESS / BLOCKED / DONE), bagian terakhir yang terverifikasi, bagian berikutnya, dan blocker jika ada. Simpan checkpoint awal sebelum mulai chapter, lalu setelah setiap section tersimpan dan setelah audit. Jika ada perubahan sumber, catat dan audit ulang bagian terkait. File output aktual adalah bukti utama; checkpoint bukan bukti tunggal. Jika checkpoint hilang, rekonstruksi dari overview, sumber dan output, jangan generate ulang secara membabi buta. Jika seluruh chapter DONE, periksa juga rangkuman interaktif. Buat jika belum tersedia, atau perbarui bagian terdampak bila sumber berubah. Jika rangkuman sudah sesuai dan lolos audit, gunakan file yang sama. Tidak perlu prompt retry khusus: menjalankan instruksi ini lagi harus idempotent untuk output yang sudah valid.

Limit mendadak bisa menghentikan proses sebelum checkpoint terakhir tersimpan. Saat sesi baru, periksa file aktual terhadap checkpoint, perbaiki bagian terpotong, dan lanjutkan dari section pertama yang belum lengkap. Jangan menjanjikan retry otomatis di luar sesi atau melewati limit. Jika mendekati batas dan masih bisa menulis, simpan bagian utuh terakhir dan checkpoint sebelum berhenti.

## Definition of Done

- Audit isi setiap section sebelum menetapkan DONE. Baca paragraf sebelum contoh: dapatkah pembaca menjelaskan konsep dan cara kerjanya dari paragraf itu saja? Periksa juga setiap istilah pada heading majemuk. Jika pembaca harus menebak makna dari kasus, tulis ulang bagian tersebut.
- Telusuri contoh dari awal sampai hasil akhir. Pastikan hasil mengikuti langkah yang ditunjukkan, diagram selaras dengan narasi, dan pembaca dapat membedakan contoh buku dari ilustrasi tambahan. Cocokkan Summary dengan halaman sumber dan periksa bahwa ilustrasi penutup berada setelahnya.

- Seluruh heading sumber telah dipetakan dan ditangani, termasuk alasan jika diringkas sangat singkat atau dilewati; tidak ada gap penting yang belum dijelaskan.
- Catatan akurat, ringkas, dapat dipahami, dan tambahan AI diberi label; contoh dan rujukan tidak dikarang.
- Markdown lengkap, tanpa placeholder atau bagian terpotong, heading tidak duplikat, tautan lokal valid.
- PROGRESS.md dan indeks sinkron dengan file aktual.

DONE berarti materi berhasil dibuat, bukan user sudah menguasai chapter. Tidak perlu menunggu quiz atau persetujuan user untuk generate chapter berikutnya. Pada akhir sesi berikan laporan singkat jumlah DONE, IN_PROGRESS, BLOCKED, WAITING_SOURCE dan tindakan berikutnya.

## Tahap akhir setelah seluruh chapter DONE — rangkuman interaktif seluruh buku

1. **Pastikan buku lengkap.** Cocokkan daftar isi dengan chapter yang selesai, file Markdown yang dapat dibaca, dan hasil audit. Selesainya satu batch unggahan belum cukup. Setelah syarat terpenuhi, buat `output/rangkuman-interaktif.html` dalam sesi yang sama. Pertahankan Markdown sebagai materi mendalam per chapter.
2. **Mulai dengan gambaran utuh.** Ringkas pertanyaan utama buku dan pilih kasus sehari-hari yang sederhana. Untuk buku sistem data, misalnya, ikuti satu pesanan sejak pembeli menekan _Bayar_ sampai pesanan muncul di riwayat dan laporan. Berikan diagram arsitektur keseluruhan dengan label komponen, arah aliran, dan sumber data yang berwenang. Biarkan pembaca memilih komponen untuk melihat peran dan chapter terkait. Gunakan kasus yang sama ketika membantu kesinambungan. Bila suatu chapter lebih jelas dengan kasus lain, jelaskan hubungannya dengan gambaran utama.
3. **Sediakan satu section per chapter dalam urutan buku.** Berikan navigasi langsung ke setiap section. Awali dengan konsep inti dalam bahasa Indonesia, lalu jelaskan masalah nyata yang dihadapi pengguna. Sorot bagian arsitektur yang berperan, telusuri satu tindakan dari kondisi awal sampai hasil, dan jelaskan keputusan yang perlu diambil Senior atau Principal Engineer. Tunjukkan konsekuensi pilihan bagi pengguna, biaya atau risiko yang muncul, dan bagaimana tim memeriksa hasilnya. Bedakan rangkuman isi buku dari ilustrasi penerapan.
4. **Jadikan setiap section bisa dieksplorasi.** Pilih interaksi yang mengungkap mekanisme bab tersebut. Misalnya, pembaca dapat memajukan satu event, menghentikan consumer, mengubah beban, memilih strategi, atau mencoba sebuah keputusan lalu melihat umpan balik beserta alasannya. Hubungkan kontrol dengan perubahan yang terlihat pada diagram, nilai, atau timeline. Sediakan cara mengulang skenario dari kondisi awal. Pakai animasi untuk menandai pesan yang berpindah, antrean yang tumbuh, atau state yang berubah. Sesuaikan interaksi dengan materi jika buku membahas bidang lain.
5. **Contoh standar interaksi.** Pada section replikasi, mulai dengan leader dan follower di posisi 6. Tombol _Simpan pesanan_ mengubah posisi leader menjadi 7 dan mengembalikan receipt. Sebelum replikasi diterapkan, ajak pembaca memprediksi apa yang terlihat dari follower. Tombol _Baca dari follower_ menunjukkan hasil lama dan alasannya. Tombol _Terapkan perubahan_ memajukan follower ke 7 sehingga pembaca dapat mencoba lagi. Hubungkan hasil itu dengan keputusan produk tentang kapan pesanan boleh ditampilkan sebagai tersimpan dan kapan pembacaan perlu dialihkan ke leader.
6. **Tampilkan stack bila membantu keputusan.** Beri contoh teknologi di dekat komponen yang menggunakannya, jelaskan peran dan alasan pemilihannya, serta sebutkan asumsi yang dapat mengubah pilihan. Misalnya, pada alur pesanan, PostgreSQL menyimpan transaksi, Kafka membawa perubahan, dan consumer Java memperbarui tampilan. Tunjukkan apa yang dilihat pengguna jika consumer tertinggal. Labeli stack tersebut sebagai ilustrasi. Gunakan potongan pendek atau pseudocode hanya bila memperjelas keputusan. Untuk implementasi lengkap, arahkan pembaca ke contoh Java yang sudah tersedia.
7. **Tutup dengan sintesis.** Kembali ke kasus awal dan hubungkan keputusan dari beberapa chapter. Berikan skenario singkat yang meminta pembaca memilih perubahan arsitektur, lalu jelaskan kapan pilihannya cocok, apa yang dikorbankan, dan bukti apa yang akan dicari seorang Principal Engineer sebelum menerapkannya.
8. **Kemas dan verifikasi.** Buat satu HTML mandiri yang bisa dibuka langsung secara offline. Sematkan CSS, JavaScript, serta diagram atau animasi di dalam file. Tautan ke Markdown dan Java bersifat pelengkap. Pastikan isi utama tetap terbaca tanpa menjalankan animasi. Gunakan kontrol berlabel yang dapat dipakai dengan keyboard, dukung layar kecil, dan hormati preferensi pengurangan gerakan. Periksa kesesuaian jumlah section dengan daftar isi, tautan navigasi, kondisi awal, perubahan setelah aksi, dan hasil setelah reset. Uji interaksi di browser bila tersedia dan laporkan keterbatasan pengujian secara tepat.
9. **Publikasikan hasil akhir.** Setelah audit, tautkan HTML dari `output/index.md` dan catat status serta lokasi rangkuman di `PROGRESS.md`. Laporkan chapter selesai dan rangkuman akhir secara terpisah. Jika audit HTML belum selesai, pertahankan status chapter dan catat pekerjaan akhir yang masih tersisa.
