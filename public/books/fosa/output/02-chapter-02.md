---
title: "Chapter 2 — Architectural Thinking"
---

# Chapter 2 — Architectural Thinking

Sumber: `2Fundamentals of Software Architecture.pdf`, hlm. cetak 17–36.

Bayangkan tim lelang ingin menambahkan riwayat penawaran. Satu perubahan kecil pada layar dapat memerlukan perubahan di layanan pengirim, kontrak pesan, dan cara memantau keterlambatan. *Architectural thinking* berarti menelusuri dampak semacam itu, mengenali pilihan yang tersedia, lalu menilai konsekuensinya terhadap tujuan bisnis.

## Architecture Versus Design

**Isi buku (hlm. 17–18).** Architecture dan design berada pada spektrum. Analogi rumah dalam buku membedakan keputusan tentang struktur, seperti jumlah lantai, dari pilihan tampilan, seperti warna dinding. Di perangkat lunak, keputusan yang tampak lokal dapat memengaruhi sistem secara luas. Tiga pertanyaan berikut membantu menentukan siapa yang perlu ikut memutuskan.

### Strategic Versus Tactical Decisions

**Isi buku (hlm. 18–19).** Keputusan strategis menetapkan arah jangka panjang dan mengikat keputusan berikutnya. Keputusan taktis menyelesaikan kebutuhan yang lebih dekat dan terbatas. Lihat jangka waktu, perencanaan, dan orang yang bergantung pada hasilnya. **Ilustrasi tambahan.** Mengubah urutan kolom di satu layar lelang dapat diputuskan tim UI. Menyeragamkan framework untuk semua layar mengikat pelatihan, perekrutan, dan migrasi beberapa tim. Libatkan mereka sejak pemilihan kandidat.

### Level of Effort

**Isi buku (hlm. 19).** Nilai upaya untuk membangun pilihan dan untuk mengubahnya sesudah dipakai. **Contoh adaptasi buku.** Memindahkan posisi isian pada layar biasanya cukup dengan perubahan lokal. Memecah monolit menjadi microservices memerlukan batas layanan, perpindahan data, dan proses rilis. **Pembahasan.** Hitung juga pekerjaan migrasi bagi pemakai yang sudah ada. Percobaan layanan baru di repositori kosong hanya mencakup sebagian biaya keputusan.

### The Significance of Trade-Offs

**Isi buku (hlm. 19–20).** Besarnya dampak kualitas yang dipertukarkan memberi petunjuk tentang bobot keputusan. **Contoh adaptasi buku.** Memecah satu kelas membuat setiap bagian lebih mudah dibaca, dengan tambahan beberapa kelas untuk dirawat. Memecah aplikasi bisa memberi kapasitas atau isolasi kegagalan per layanan, sekaligus menambah biaya operasi, latensi komunikasi, dan kesulitan menjaga konsistensi data. **Pembahasan.** Untuk pilihan kedua, cari jalur permintaan yang melintasi batas layanan dan periksa apa yang dialami pengguna bila satu panggilan gagal.


## Technical Breadth

**Isi buku (hlm. 20–24, Figures 2-2–2-5).** *Technical depth* adalah pengetahuan yang cukup dalam untuk mengerjakan sesuatu sendiri. *Technical breadth* meliputi hal yang dikuasai dan alternatif yang sudah cukup dikenal untuk diselidiki. Piramida pengetahuan penulis memiliki tiga lapisan. Kita menguasai sebagian kecil teknologi, mengenali lebih banyak teknologi yang belum kita kuasai, dan belum menyadari keberadaan banyak pilihan lain. Menemukan pilihan baru memperluas lapisan tengah. Latihan terarah membawa beberapa pilihan ke lapisan keahlian.

**Ilustrasi tambahan.** Developer yang mahir SQL diminta menyajikan laporan yang lambat. Setelah mengenal materialized view, ia bisa mengajukan pilihan antara menghitung laporan setiap kali dibaca atau memperbarui hasil tersimpan secara berkala. Ia cukup mengenali pilihan untuk mengusulkannya, tetapi perlu menguji biaya pembaruan sebelum menjanjikan waktu respons. Menjaga keahlian lama juga memakan waktu. Berusaha menjadi ahli di semua bidang bisa berakhir dengan kelelahan atau pengetahuan yang kedaluwarsa.

**Frozen Caveman Antipattern (hlm. 24).** Pengalaman buruk dapat membuat satu risiko mendominasi setiap rancangan. Dalam contoh buku, putusnya koneksi ke toko-toko di Italia pada masa lalu terus menentukan respons terhadap usulan arsitektur terpusat. Pelajarannya adalah menilai kembali kemungkinan, durasi, dan dampak gangguan pada sistem sekarang. Pengalaman lama memberi skenario uji yang baik, tetapi bobot risikonya perlu bukti baru.

### The 20-Minute Rule

**Isi buku (hlm. 24–25).** Sisihkan setidaknya 20 menit sehari untuk mengenali satu hal baru atau mendalami topik tertentu. Penulis memilih pagi sebelum membuka email agar pekerjaan reaktif tidak menghabiskan waktu belajar. **Ilustrasi tambahan.** Gunakan satu sesi untuk memahami arti *subscription* pada broker pesan. Tutup sesi dengan satu pertanyaan yang bisa diuji besok, misalnya apa yang terjadi pada pesan ketika penerimanya berhenti.

### Developing a Personal Radar

**Isi buku (hlm. 25–29).** Radar pribadi adalah catatan hidup tentang teknologi yang perlu dipantau, diuji, dipakai, atau ditinggalkan. Cerita tentang Clipper memperlihatkan risikonya. Keahlian perusahaan pada lingkungan DOS tetap terasa bernilai di dalam komunitas pengguna sampai pasar berpindah ke Windows. Radar mendorong seseorang mencari bukti dari luar lingkungan sehari-harinya.

#### The Thoughtworks Technology Radar

**Parts dan Rings (hlm. 26–28, Figure 2-7).** Empat kuadran mengelompokkan *tools*, *languages and frameworks*, *techniques*, dan *platforms*. Cincin menunjukkan sikap terhadap penggunaan. *Hold* menahan penggunaan baru, *Assess* menyelidiki potensinya, *Trial* mencobanya pada pekerjaan berisiko rendah, dan *Adopt* menganjurkan penggunaan saat sesuai. Pada radar pribadi, *Hold* juga bisa menandai kebiasaan yang hendak dikurangi.

**Ilustrasi tambahan.** Tempatkan pengujian kontrak pesan di *Assess* setelah mengenali masalah perubahan skema di tim. Pindahkan ke *Trial* ketika satu produsen dan satu konsumen mencobanya. Catat perubahan yang berhasil dideteksi dan waktu perawatannya sebelum memilih *Adopt*. **Pembahasan.** Kuadran menjawab “jenis apa?”, cincin menjawab “tindakan apa sekarang?”. Nilai radar terletak pada evaluasi dan percakapan yang berulang. Isi portofolio dengan keahlian yang tetap diperlukan dan beberapa pilihan yang masih belum pasti.


## Analyzing Trade-Offs

**Isi buku (hlm. 30–33).** Analisis dimulai dengan dua rancangan yang sama-sama dapat menjalankan fitur. Untuk masing-masing, telusuri apa yang berubah saat kebutuhan bertambah atau terjadi gangguan. Penilaian bergantung antara lain pada prioritas bisnis, lingkungan deployment, biaya, dan kemampuan tim.

**Kasus lelang, diadaptasi dari Figures 2-8–2-10.** Bid Producer harus meneruskan satu tawaran kepada Capture, Tracking, dan Analytics. Pada *publish/subscribe*, producer menerbitkan ke satu *topic*. Setiap layanan memiliki *subscription* sendiri sehingga masing-masing dapat menerima tawaran yang sama. Pada alternatif *point-to-point* dalam buku, producer secara eksplisit mengirim satu pesan ke masing-masing *queue* tujuan. Bila beberapa pekerja bersaing membaca **satu** queue, mereka berbagi pekerjaan. Untuk mengirim tawaran kepada ketiga fungsi, skenario ini memakai tiga queue.

![Bid Producer publishes once to a topic with separate subscriptions for Capture, Tracking, and Analytics. With dedicated queues, it sends the bid to each queue separately.](visual/02-jalur-tawaran.svg)

*Ilustrasi tambahan berdasarkan Figures 2-9–2-10, hlm. 31.* Perhatikan siapa yang harus berubah saat History hadir. Anggap tidak ada replay atas pesan lama. Mula-mula tiga layanan menerima tawaran A. History kemudian berlangganan topic. Ketika producer mengirim B, History ikut menerima B. Pada rancangan queue, membuat queue History saja belum mengubah daftar kirim producer. Sampai daftar itu diperbarui, History melewatkan B.

| Pertanyaan untuk tim lelang | Topic dengan satu kontrak | Queue terpisah dengan tujuan dipilih producer |
|---|---|---|
| Siapa yang berubah saat History ditambah? | History membuat subscription. Producer tetap menerbitkan ke alamat yang sama. | Sediakan queue dan tambahkan pengiriman dari producer. |
| Bagaimana jika hanya History membutuhkan harga pembuka? | Perubahan pada payload bersama perlu mempertimbangkan semua subscriber. | Kontrak untuk History dapat berkembang tersendiri, dengan biaya merawat beberapa format. |
| Siapa boleh melihat data? | Subscriber tambahan dapat menerima salinan tanpa mengganggu layanan lama. Batasi hak berlangganan. | Hak baca per queue memisahkan tujuan. Pembaca lain pada queue yang sama dapat mengambil pekerjaan milik konsumen sah. |
| Bagaimana mengetahui Analytics tertinggal? | Periksa apakah broker menyediakan metrik keterlambatan per subscription. Jumlah publikasi saja tidak menjawabnya. | Kedalaman antrean Analytics dapat membantu menentukan kapan kapasitas pekerjanya perlu ditambah. |

**Perspektif praktis.** Asumsi keamanan dan pemantauan pada contoh bergantung pada broker dan konfigurasinya. Buku memberi pengecualian AMQP, yang memisahkan *exchange* penerima publikasi dari queue tempat konsumen membaca. Jika kepentingan utama adalah menambah subscriber tanpa rilis producer, uji itu dengan menambahkan History. Jika data tawaran sensitif, coba berlangganan memakai identitas tanpa izin. Hentikan Analytics sementara dan pastikan operator dapat melihat keterlambatannya meski Capture tetap lancar.

**Ilustrasi tambahan — percobaan Java.** [BidRouting.java](java/BidRouting.java) memakai daftar tujuan di memori. Jalankan dari folder `output` dengan JDK 11 atau lebih baru.

```sh
java java/BidRouting.java
```

Dua baris ini menjalankan perubahan yang hendak dibandingkan. Pada saat B terbit, History telah berlangganan, sedangkan daftar tujuan producer masih berisi tiga queue lama.

```java
subscribers.add(new Recipient("History"));
send("B", subscribers, explicitQueues);
```

Keluaran untuk input bawaan A, B, C:

```text
A  topic=[Capture, Tracking, Analytics]  queues=[Capture, Tracking, Analytics]
B  topic=[Capture, Tracking, Analytics, History]  queues=[Capture, Tracking, Analytics]
C  topic=[Capture, Tracking, Analytics, History]  queues=[Capture, Tracking, Analytics, History]
```

Baris C muncul sesudah producer menambahkan tujuan History. Program memperlihatkan pemilihan penerima saja. Persistensi, retry, otorisasi, konkurensi, dan pengiriman ulang memerlukan pengujian pada broker sebenarnya.


## Understanding Business Drivers

**Isi buku (hlm. 33).** *Business driver* adalah kebutuhan yang menentukan keberhasilan bisnis. Architect bekerja bersama pemangku kepentingan untuk menerjemahkannya menjadi kualitas teknis yang dapat diperiksa, misalnya ketersediaan, kapasitas, atau waktu respons.

**Ilustrasi tambahan.** Pengelola berkata, “Pada menit terakhir, penawar harus cepat tahu apakah tawaran mereka masuk.” Tanyakan kapan jam pengukuran dimulai, apa arti “masuk”, dan beban puncaknya. Misalkan disepakati bahwa 99% konfirmasi harus muncul dalam dua detik pada 500 tawaran per detik. Uji dari pengiriman sampai penerimaan sah terlihat di layar. **Pembahasan.** Kecepatan satu kueri belum membuktikan target pengguna tercapai. Keterlambatan laporan bisa diterima bila pengelola menyepakatinya secara terpisah.


## Balancing Architecture and Hands-On Coding

**Isi buku (hlm. 33–35).** Menulis kode membantu architect menemukan batas alat dan proses yang dihadapi tim. *Bottleneck Trap* terjadi bila pekerjaan pada jalur kritis hanya dapat dilanjutkan oleh architect yang waktunya terbagi. **Contoh adaptasi buku.** Jika seluruh tim menunggu framework inti yang sedang ditulis architect, rapat architect dapat menunda integrasi semua orang. Berikan kepemilikan framework kepada tim. Architect bisa mengerjakan fitur bisnis kecil untuk satu sampai tiga iterasi mendatang dan tetap mengalami sendiri proses build, test, dan review.

| Praktik dari buku | Contoh penerapan dan hal yang dapat dipelajari |
|---|---|
| Frequent proofs-of-concept | Bandingkan dua cache dengan beban sama. Rapikan contoh karena tim mungkin menjadikannya acuan implementasi. |
| Tackle technical debt | Ambil perbaikan struktur yang bisa ditunda tanpa menggagalkan target iterasi. Tim tetap dapat menyelesaikan fitur utama. |
| Fix bugs | Ikuti satu cacat dari gejala sampai penyebabnya. Periksa apakah kelas masalah yang sama mungkin muncul di komponen lain. |
| Automate | Ubah pemeriksaan dependensi yang berulang menjadi pemeriksaan otomatis saat build. Pelanggaran menjadi terlihat sebelum rilis. |
| Do code reviews | Bahas alasan di balik batas modul ketika meninjau perubahan. Review memberi konteks teknis sekaligus kesempatan membimbing developer. |


## There's More to Architectural Thinking

**Isi buku (hlm. 36).** Tiga cara memperluas analisis adalah memeriksa struktur sistem secara keseluruhan, menerjemahkan kebutuhan bisnis menjadi architecture characteristics, dan mengenali komponen logis pembentuk perilaku. Penulis melanjutkan ketiganya pada Chapters 3, 4–7, dan 8.

**Ilustrasi tambahan.** Kembali ke History. Memilih topic baru menjawab cara pesan disalurkan. Tim masih harus memutuskan siapa yang mencatat tawaran sah, berapa lama riwayat boleh tertinggal, dan komponen mana yang menjawab pengguna bila riwayat berbeda dari konfirmasi awal.

## Rangkuman belajar

- Nilai keputusan melalui jangka waktu, biaya perubahan, dan dampak trade-off. Gunakan hasilnya untuk menentukan orang yang perlu dilibatkan.
- Perluas pilihan lewat belajar teratur dan radar pribadi. Perdalam kandidat ketika bukti implementasi diperlukan.
- Bandingkan jalur pesan saat kebutuhan berubah. Ukur kualitas yang dialami pengguna, lalu uji asumsi dengan tim tanpa mengambil alih jalur kritis mereka.

## Pertanyaan active recall

1. History sudah memiliki queue sebelum B dikirim. Mengapa queue itu masih kosong di simulasi?
2. Jika hanya satu pekerja seharusnya memproses setiap tugas Analytics, apa akibat memberi setiap pekerja subscription independen ke topic yang sama?
3. Apa alasan untuk mempertimbangkan queue khusus ketika History meminta satu kolom sensitif tambahan?
4. Sebuah tim tertunda setiap kali architect menghadiri rapat. Perubahan kepemilikan apa yang mempertahankan pengalaman hands-on architect?

## Jawaban singkat

1. Producer belum mengirim ke tujuan itu. Periksa daftar tujuan pada baris B dan bandingkan dengan C.
2. Setiap subscription berhak menerima salinannya. Agar pekerjaan terbagi, gunakan mekanisme pekerja yang bersaing pada antrean atau grup konsumsi yang sama sesuai kemampuan broker.
3. Kontrak dan izin akses History dapat dibatasi tersendiri. Timbang manfaat tersebut terhadap tambahan pengiriman, kontrak, dan pemantauan.
4. Serahkan kode penghambat integrasi kepada tim, lalu pilih fitur kecil di luar jalur kritis, eksperimen terukur, atau otomasi yang dipakai tim.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 2, hlm. 17–36. Untuk kasus lelang, lihat Figures 2-8–2-10 dan Table 2-1 pada hlm. 30–33. [Indeks materi](index.md).

