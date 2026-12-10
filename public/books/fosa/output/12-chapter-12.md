---
title: "Chapter 12 — Pipeline Architecture Style"
---

# Chapter 12 — Pipeline Architecture Style

Sumber: `12Fundamentals of Software Architecture.pdf`, hlm. cetak 181–192.

Sebuah catatan telemetri perlu dipilah, diubah menjadi durasi, lalu disimpan. Pipeline membagi perjalanan itu ke beberapa tahap yang dapat diuji dengan input dan output kecil.

## Topology

**Isi buku (hlm. 181).** Pipeline terdiri dari filter yang melakukan pekerjaan serta pipe satu arah yang menghubungkan hasil tahap sebelumnya ke tahap berikutnya.

**Ilustrasi tambahan.** Catatan request masuk ke pemilah tipe. Hanya catatan durasi diteruskan ke penghitung. Pembaca hasil tidak perlu mengetahui cara catatan diperoleh.

## Style Specifics

**Isi buku (hlm. 182).** Sifat aliran dan kontrak tiap tahap menentukan kemudahan penyusunan ulang. Filter idealnya fokus pada satu peran dan meminimalkan state bersama.

**Ilustrasi tambahan.** Ganti tahap konversi waktu tanpa mengubah tujuan akhir, lalu uji dengan catatan yang memiliki satuan berbeda.

### Filters

**Isi buku (hlm. 182).** Producer memulai aliran, transformer mengubah data, tester meneruskan atau menyaring berdasarkan kondisi, dan consumer mengakhiri aliran dengan menyimpan atau menampilkan hasil.

**Ilustrasi tambahan.** Producer membaca tiga transaksi. Tester meneruskan dua transaksi sah, transformer menghitung nilai bersih, dan consumer menyimpan dua hasil. Jumlah keluaran memberi bukti filter bekerja.

### Pipes

**Isi buku (hlm. 183).** Pipe membawa data dalam satu arah, biasanya di antara dua tahap. Banyaknya data dan bentuk kontrak memengaruhi bandwidth, memori serta biaya pergantian filter.

**Ilustrasi tambahan.** Jika satu filter mengubah durasi dari milidetik ke detik tanpa menyatakan satuan, seluruh pipeline dapat berhasil secara teknis sambil menghasilkan laporan keliru.

## Data Topologies

**Isi buku (hlm. 184).** Pipeline dapat berbagi satu database atau menggunakan penyimpanan di beberapa filter. Akses tambahan memperluas kontrak serta biaya pemulihan.

**Ilustrasi tambahan.** Simpan input mentah jika perlu pemrosesan ulang, lalu tentukan bagaimana output lama diganti agar agregat tidak dihitung dua kali.

## Cloud Considerations

**Isi buku (hlm. 184).** Pipeline bisa berjalan sebagai monolit atau memakai fungsi dan orkestrasi cloud. Pilihan fisik menambah biaya transfer dan pemanggilan antarstage.

**Ilustrasi tambahan.** Tiga transformasi kecil dapat digabung dalam satu proses bila overhead perpindahan data melebihi waktu komputasi.

## Common Risks

**Isi buku (hlm. 185).** Filter yang menjalankan terlalu banyak peran, pipeline yang berbelit dan kontrak yang berubah menyulitkan perawatan.

**Ilustrasi tambahan.** Bila filter validasi sekaligus menghitung uang dan menulis database, kegagalan validasi sulit dibedakan dari kegagalan simpan. Pisahkan tanggung jawab yang perlu diuji sendiri.

## Governance

**Isi buku (hlm. 186–187).** Penandaan jenis serta entry point filter membantu memeriksa struktur. Pemeriksaan otomatis perlu dilengkapi penilaian apakah kode benar-benar menjalankan peran yang diberi label.

**Ilustrasi tambahan.** Anotasi Transformer memudahkan inventarisasi. Uji input cacat untuk memastikan tahap itu tidak diam-diam membuang data seperti tester.

## Team Topology Considerations

**Isi buku (hlm. 188).** Tim dapat memiliki aliran nilai utuh atau mengandalkan tim spesialis untuk tahap yang rumit. Kontrak antartahap menjaga pekerjaan tetap dapat diintegrasikan.

**Ilustrasi tambahan.** Tim statistik mengganti algoritme tren. Contoh input-output yang disepakati membuat tim pengumpul data dapat menguji kompatibilitas.

## Style Characteristics

**Isi buku (hlm. 189).** Filter kohesif mudah diuji, diganti dan digunakan ulang. Pada deployment monolitik seluruh aliran tetap dirilis bersama dan satu tahap lambat membatasi throughput.

**Ilustrasi tambahan.** Jika consumer hanya menulis 20 hasil per detik, mempercepat producer menjadi 200 per detik meningkatkan penumpukan.

### When to Use

**Isi buku (hlm. 190).** Cocok untuk urutan kerja satu arah yang jelas, misalnya ETL atau konversi dokumen.

**Ilustrasi tambahan.** Uji konversi invoice dengan contoh dokumen, bentuk perantara, dan baris keluaran yang diharapkan.

### When Not to Use

**Isi buku (hlm. 190).** Banyak percabangan tak terduga atau perjalanan bolak-balik membuat pipeline sulit diikuti. Evaluasi model lain bila urutan berikutnya bergantung pada kejadian eksternal.

**Ilustrasi tambahan.** Pesanan yang menunggu koreksi pengguna selama sehari membutuhkan pencatatan state dan mekanisme untuk melanjutkan proses.

## Examples and Use Cases

**Isi buku (hlm. 191–192).** Contoh buku memproses telemetri lewat rangkaian filter termasuk seleksi jenis dan kalkulasi. Menambah tahap khusus memungkinkan analisis baru memakai aliran yang sama.

**Ilustrasi tambahan.** Tambahkan pengukuran uptime setelah pemilah. Kirim event yang tak relevan dan periksa bahwa penghitung durasi lama tetap menghasilkan angka yang sama.

![Telemetry producer → Duration filter → Metrics store](visual/12-flow.svg)

*Ilustrasi tambahan, terkait Figure 12-4, hlm. 191–192.* Hitung input yang diteruskan dan cocokkan hasil akhir dengan contoh yang diketahui.

**Contoh adaptasi buku (hlm. 191–192).** Sebuah rekaman telemetri masuk dari Kafka. Tester memilih apakah rekaman menggambarkan durasi atau uptime. Calculator yang sesuai mengubah data mentah menjadi metrik, lalu consumer menyimpannya. Menambah pengukuran waktu tunggu koneksi berarti menambah jalur tester dan perhitungan yang relevan. Uji event lama agar klasifikasi baru tidak mengambil data dari jalur uptime.

## Rangkuman belajar

- Tulis contoh kontrak pada setiap pipe, termasuk satuan dan perlakuan input cacat.
- Hitung input yang diteruskan dan cocokkan hasil akhir dengan contoh yang diketahui.
- Uji bottleneck dari consumer sebelum menambah laju producer.

## Pertanyaan active recall

1. Apa yang terjadi bila consumer diperlambat sedangkan input terus datang?
2. Dua filter menyetujui nama duration tetapi masing-masing memakai detik dan milidetik. Tes apa yang mendeteksinya?

## Jawaban singkat

1. Laju masuk meningkat dan backlog bertambah selama kapasitas keluaran tetap. Kapasitas consumer membatasi hasil selesai. Buffer hanya memberi waktu untuk memulihkan laju keluar.
2. Berikan input dengan durasi yang sudah diketahui dan cocokkan keluaran lintas filter beserta satuannya. Keberhasilan deserialisasi saja tidak menangkap kesalahan itu.

## Rujukan

Mark Richards dan Neal Ford, *Fundamentals of Software Architecture*, edisi kedua (2025), Chapter 12, hlm. 181–192. [Indeks materi](index.md).
