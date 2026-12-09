---
title: "4. Storage and Retrieval"
---

# 4. Storage and Retrieval

**Sumber:** 4(1).pdf, halaman cetak 115–159; materi utama mulai 115, Summary 150–151.

## Overview

**Isi buku:** Storage engine menentukan bagaimana data ditulis, ditemukan kembali dan dipulihkan. Antarmuka SQL yang sama bisa menyembunyikan mekanisme fisik yang sangat berbeda. Pahami read/write amplification, locality, compaction, compression, dan biaya I/O sebelum memilih database.

**Ilustrasi tambahan.** Mencari harga satu SKU dan menghitung harga rata-rata sejuta SKU sama-sama membaca harga. Operasi pertama perlu menemukan satu lokasi dengan cepat. Operasi kedua diuntungkan jika seluruh harga tersusun rapat sehingga banyak nilai dapat diproses sekali baca.

## Storage and Indexing for OLTP

**Isi buku (hlm. 116–117):** Append-only log mudah ditulis tetapi lookup tanpa index memerlukan scan O(n). Index mengatur atau merangkum lokasi data untuk mempercepat query, namun membutuhkan ruang dan pemeliharaan saat write. Index adalah derived structure.

**Ilustrasi tambahan.** Tanpa indeks, mengambil pesanan 42 dari file tak terurut mungkin memerlukan pemeriksaan setiap baris. Dengan indeks, mesin menemukan lokasinya langsung atau lewat beberapa halaman. Setiap penambahan pesanan kini juga harus menjaga indeks tetap benar.

### Log-Structured Storage

**Isi buku (hlm. 118–125):** Hash map di RAM dapat menunjuk offset record terakhir di append-only log (Figure 4-1), tetapi terbatas ukuran RAM, perlu rebuild dan tidak otomatis membuang versi lama.

**Ilustrasi tambahan.** Harga K berubah dari 10 menjadi 12. Mesin menambahkan pasangan K=12 di akhir log, sehingga versi lama masih ada. Indeks dalam memori menunjuk ke posisi terbaru. Saat memadatkan file, mesin harus menjaga agar pembaca tetap menemukan versi terbaru.

#### The SSTable file format

Sorted String Table (SSTable) menyimpan key dalam urutan tertentu. Sparse index tidak memerlukan entry setiap key: cari blok berdasarkan batas key lalu scan lokal. Blok dapat dikompresi; sorting mendukung range scan (Figure 4-2).

**Ilustrasi tambahan.** Sebuah blok dimulai dengan kunci apel dan blok berikutnya dengan mangga. Untuk mencari jeruk, indeks ringkas cukup mengarahkan pembaca ke blok pertama, lalu pencarian dilanjutkan di dalam blok. Urutan kunci membuat indeks per record tidak wajib.

#### Constructing and merging SSTables

Write masuk ke memtable terurut, kemudian di-flush sebagai immutable SSTable. WAL menjaga write yang belum di-flush dari crash. Read memeriksa memtable dan SSTable yang relevan dari versi baru ke lama. Compaction menggabungkan file terurut, mempertahankan versi terbaru dan menangani tombstone sehingga data lama dapat dibuang setelah aman (Figure 4-3). Prinsip ini disebut LSM-tree.

**Ilustrasi tambahan.** Memtable berisi A=1 dan C=3 lalu ditulis sebagai satu file terurut. File berikutnya berisi A=2 dan B=4. Saat merge, ambil A dari file lebih baru, lalu B dan C menurut urutan. Selama kedua file masih terpisah, pencarian A harus menghormati urutan versi.

**Ilustrasi tambahan · Compaction mempertahankan versi terbaru**

![Compaction mempertahankan versi terbaru](visual/ch04-1.svg)

Kunci A muncul di kedua file. Mesin membandingkan versi sebelum memilih A=2. Urutan alfabetis saja hanya menempatkan dua A berdekatan.

**Contoh Java · [MergeSegments.java](java/MergeSegments.java)**

Masukkan segmen lama terlebih dahulu. Ketika segmen baru diterapkan, A=2 menggantikan A=1. TreeMap membuat keluaran terurut. Ini memperagakan aturan pemilihan versi di RAM. Pada SSTable besar, mesin menggabungkan iterator terurut secara bertahap dan perlu menangani penanda penghapusan.

```java
import java.util.*;

class MergeSegments {
    public static void main(String[] args) {
        var older = Map.of("A", 1, "C", 3);
        var newer = Map.of("A", 2, "B", 4);
        var result = new TreeMap<String, Integer>();
        result.putAll(older);
        result.putAll(newer);
        System.out.println(result);
    }
}
```

Dari folder `java/`, jalankan `java MergeSegments.java` dengan JDK 17 atau lebih baru. Hasilnya terlihat di bawah.

```text
{A=2, B=4, C=3}
```

#### Bloom filters

Bloom filter menggunakan beberapa fungsi hash untuk menandai bit. Jika satu bit yang diperlukan kosong, key pasti tidak ada (dengan asumsi filter valid); semua bit terisi hanya berarti mungkin ada. False positive masih memerlukan I/O, tetapi false negative tidak diharapkan. Figure 4-4 menunjukkan pengecekan probabilistik ini.

**Ilustrasi tambahan.** Untuk SKU yang tidak ada, filter pada satu SSTable menjawab “mungkin ada”. Mesin tetap memeriksa file dan menemukan hasil kosong. Jika filter menjawab “pasti tidak ada”, pembacaan file itu dapat dilewati. Penghematan terbesar datang dari file yang berhasil disisihkan.

**Ilustrasi tambahan · Dua hasil pemeriksaan Bloom filter**

![Dua hasil pemeriksaan Bloom filter](visual/ch04-2.svg)

Satu bit kosong cukup untuk menyingkirkan file. Jika semua bit terisi, kunci lain mungkin telah menyalakan bit yang sama. Mesin masih perlu memeriksa data.

#### Compaction strategies

- Size-tiered compaction menggabungkan file berukuran serupa; throughput write baik tetapi lebih banyak file dapat mengandung key yang sama.
- Leveled compaction mengatur file berdasarkan level dan rentang key; membantu read dan space amplification dengan biaya merge lebih sering.

**Embedded Storage Engines (hlm. 125):** Engine seperti SQLite dan RocksDB berjalan di proses aplikasi sebagai library, bukan server network. Cocok jika batas data, concurrency dan ownership sesuai.

**Ilustrasi tambahan.** Menunda penggabungan file memberi waktu untuk menerima lebih banyak write, tetapi pembaca mungkin harus memeriksa lebih banyak file. Penggabungan agresif mengurangi pekerjaan baca dengan mengorbankan bandwidth tulis. Pantau antrean compaction saat pemasukan data berlangsung lama.

**Perspektif praktis:** Pantau compaction backlog dan write stall; benchmark LSM pada steady state, bukan hanya database kosong.

### B-Trees

**Isi buku (hlm. 125–129):** B-tree menyimpan key terurut pada page ukuran tetap. Root mengarahkan pencarian melalui rentang key hingga leaf; fan-out tinggi menjaga kedalaman kecil. Insert yang memenuhi page memicu split dan update parent (Figure 4-5 dan 4-6).

**Contoh dari buku, diceritakan kembali.** Pada Figure 4-5, pencarian kunci 251 hanya mengikuti cabang yang rentangnya memuat 251. Figure 4-6 membalik persoalannya. Menyisipkan 334 pada halaman yang penuh mengharuskan mesin memecah halaman dan memperbarui induknya.

**Ilustrasi tambahan.** Halaman akar membagi kunci menjadi rentang, misalnya kurang dari 40 dan mulai 40. Untuk kunci 53, pembaca mengikuti pointer kedua sampai halaman daun. Jika daun penuh saat penyisipan, pemisahan daun mengharuskan pemisah baru tercatat pada induknya.

#### Making B-trees reliable

Page update in-place dapat meninggalkan torn page atau tree tidak konsisten jika crash saat split. WAL menyimpan perubahan terlebih dahulu dan memungkinkan recovery. Durability memerlukan flush sesuai jaminan engine; dirty pages bisa dibuffer.

**Ilustrasi tambahan.** Mesin mati setelah satu halaman hasil split tertulis tetapi sebelum induknya diperbarui. Write-ahead log yang sudah persisten memberi informasi untuk pemulihan perubahan. Mengunci halaman saja tidak menyelesaikan kerusakan akibat listrik padam.

#### Using B-tree variants

Copy-on-write menulis page baru serta parent yang menunjuk lokasi baru. Key abbreviation, page locality dan sibling links merupakan variasi yang dapat mengurangi ruang atau membantu scan.

**Ilustrasi tambahan.** Jika daun menyimpan tautan ke daun berikutnya, pencarian pesanan 50–70 hanya menuruni pohon untuk menemukan 50, lalu bergerak melintasi daun. Manfaat ini bergantung pada urutan kunci dalam indeks.

### Comparing B-Trees and LSM-Trees

**Isi buku (hlm. 129–132):** B-tree umumnya memiliki read lebih predictable; LSM sering lebih baik untuk write-heavy workload, tetapi hasil bergantung detail workload dan hardware.

**Ilustrasi tambahan.** Pada beban tulis berkelanjutan, ukur juga p99 pembacaan saat compaction berjalan. Pada beban pembacaan titik, ukur perubahan biaya ketika indeks tidak lagi muat di RAM. Dua pengukuran itu bisa memberi pilihan berbeda dari uji singkat pada database kosong.

#### Read performance

B-tree membaca jalur page; LSM dapat mengecek beberapa SSTable. Bloom filter membantu point lookup yang tidak ditemukan, bukan range scan. Compaction yang tertinggal dapat memicu latency spike.

**Ilustrasi tambahan.** Untuk kunci yang sering berubah, pencarian pada LSM mungkin selesai di memtable. Untuk kunci yang jarang diakses dan tidak ada, mesin mungkin perlu menyingkirkan beberapa file. Uji hit dan miss secara terpisah agar rata-rata tidak menyembunyikan perbedaannya.

#### Sequential versus random writes

LSM menulis segmen besar secara sequential, sementara B-tree sering menulis page kecil tersebar. SSD tidak memiliki seek mekanis seperti HDD, tetapi erase block dan garbage collection membuat sequential write tetap relevan. (Catatan Sequential Versus Random Writes on SSDs, hlm. 130.)

**Ilustrasi tambahan.** Seribu pembaruan pada kunci acak dapat menyentuh banyak halaman berjauhan. Buffer yang mengumpulkan pembaruan lalu menulis run terurut mengubah pola I/O, tetapi menunda sebagian pekerjaan sampai flush dan merge.

#### Write amplification

Rasio byte ditulis secara fisik terhadap write append-only log pembanding. B-tree menulis WAL serta page; LSM menulis ulang data selama compaction. Amplification menurunkan throughput dan dapat mempercepat keausan SSD.

**Ilustrasi tambahan.** Aplikasi mengirim 1 GB data, perangkat mencatat total 6 GB tulisan selama periode stabil. Write amplification terukur adalah 6× pada batas pengukuran itu. Sertakan pekerjaan latar belakang setelah beban masuk agar hasil tidak tampak terlalu murah.

#### Disk space usage

B-tree mungkin mengalami fragmentasi page; LSM menyimpan beberapa versi sementara dan membutuhkan ruang untuk compaction. Jangan menyimpulkan keunggulan absolut tanpa mengukur.

| Dimensi | B-tree | LSM-tree |
|---|---|---|
| Update | Page in-place atau varian CoW | Append/flush/merge |
| Read | Jalur root-leaf | Cari memtable dan segmen |
| Range | Scan key terurut | Merge beberapa stream terurut |
| Risiko | Random I/O, page split | Compaction backlog, write stall |

**Ilustrasi tambahan.** Compaction dapat membutuhkan ruang bagi file baru ketika file lama masih dibaca. Dengan ruang kosong sangat tipis, pekerjaan yang semestinya membebaskan ruang malah sulit selesai. Ukur kebutuhan puncak saat merge besar.

### Multicolumn and Secondary Indexes

**Isi buku (hlm. 132):** Secondary index menyediakan jalur akses selain primary key; nilai nonunik perlu referensi ke banyak row. Concatenated index mengurutkan kombinasi field, sehingga posisi kolom memengaruhi query yang dapat dilayani.

**Ilustrasi tambahan.** Indeks terurut pada (toko, tanggal) mengelompokkan tanggal untuk satu toko. Rentang tanggal bagi toko A mudah dipindai. Tanggal yang sama di semua toko tersebar pada banyak rentang. Urutan kolom menentukan pertanyaan yang murah.

**Perspektif praktis:** Index (tenant_id, created_at) cocok untuk query tenant tertentu dalam rentang waktu; query created_at saja tidak selalu memperoleh manfaat yang sama.

### Storing Values Within the Index

**Isi buku (hlm. 132–133):** Clustered index menyimpan row pada leaf index; heap file memisahkan row dari index; covering index menyimpan cukup kolom untuk menjawab query tanpa lookup row tambahan. Duplikasi menambah biaya write dan ruang.

**Ilustrasi tambahan.** Jika indeks mencakup nomor pesanan dan total, daftar total per pesanan dapat dijawab langsung dari indeks. Setiap perubahan total juga memperbarui salinan di indeks. Ukur seberapa sering lookup tambahan yang dihemat dibanding biaya pembaruan.

### Keeping Everything in Memory

**Isi buku (hlm. 133–134):** In-memory database dapat menghindari overhead encoding dan pengelolaan page, bukan sekadar menghindari disk read (disk-based engine juga memiliki cache). Durability tetap bisa menggunakan log atau snapshot.

**Ilustrasi tambahan.** Cache seukuran seluruh dataset dapat hilang saat proses mati. Jika layanan menjanjikan data bertahan, uji mulai ulang dari snapshot dan log. Waktu memuat ulang ikut menentukan kapan layanan benar-benar pulih.

## Data Storage for Analytics

**Isi buku (hlm. 134–135):** Scan dan agregasi fact table besar memiliki kebutuhan berbeda dari point query OLTP. HTAP dapat menawarkan satu interface dengan engine fisik terpisah.

**Ilustrasi tambahan.** Laporan menghitung total nilai per kategori dari jutaan transaksi. Membaca alamat pengiriman dan catatan pembeli untuk setiap baris menghabiskan bandwidth tanpa membantu agregasi. Tata letak fisik menentukan apakah kolom itu bisa dilewati.

### Cloud Data Warehouses

**Isi buku (hlm. 135–136):** Pemisahan compute dan object storage memudahkan elasticity. Komponen dapat dipisahkan menjadi:

- Query engine: merencanakan dan mengeksekusi query.
- Storage format: encoding fisik file, misalnya Parquet dan ORC.
- Table format: metadata file yang membentuk tabel, schema, snapshot dan transaksi (misalnya Iceberg).
- Data catalog: daftar tabel dan metadata yang bisa digunakan engine serta governance tools.

**Ilustrasi tambahan.** Dua cluster analitik membaca dataset bersama untuk laporan harian dan eksplorasi. Cluster eksplorasi dapat dihentikan setelah dipakai. Data yang sama tetap harus diambil melalui penyimpanan sehingga biaya scan perlu diukur terpisah dari jam komputasi.

### Column-Oriented Storage

**Isi buku (hlm. 136–142):** Row storage mengelompokkan seluruh atribut row; column storage menyimpan nilai atribut yang sama bersama-sama (Figure 4-7). Query yang hanya memakai beberapa kolom menghindari pembacaan kolom lain.

**Contoh dari buku, diceritakan kembali.** Example 4-1 membandingkan pembelian buah segar dan permen. Mesin perlu membaca atribut yang dipakai untuk menyaring, mengelompokkan, dan menghitung penjualan. Kolom lain pada transaksi tidak memberi informasi bagi perhitungan itu.

**Ilustrasi tambahan.** Untuk tabel dengan 50 kolom, query SUM(total) per kota hanya memerlukan kolom total dan kota. Nilai pada posisi ke-17 di kedua kolom harus merujuk baris yang sama. Keselarasan posisi memungkinkan mesin menggabungkannya tanpa membaca 48 kolom lain.

#### Column compression

Kesamaan nilai dalam kolom memungkinkan dictionary encoding, bitmap dan run-length encoding. Bitmap filter digabung dengan AND/OR secara efisien (Figure 4-8). Column-oriented storage berbeda dari wide-column database.

**Ilustrasi tambahan.** Untuk status A,A,A,A,B,B, run-length encoding cukup menyimpan pasangan (A,4) dan (B,2). Jika nilai berganti hampir setiap baris, penghematan mengecil. Distribusi dan urutan nilai sama pentingnya dengan tipe kolom.

#### Sort order in column storage

Sorting row berdasarkan atribut tertentu meningkatkan locality, pruning dan compression. Semua kolom tetap memiliki urutan row yang sama agar nilai dapat direkonstruksi. Beberapa salinan berurutan berbeda dapat mendukung workload yang berbeda tetapi menambah ruang.

**Ilustrasi tambahan.** Mengurutkan data menurut tanggal lalu toko memudahkan mesin melewati blok di luar periode laporan. Mengurutkan menurut toko lalu tanggal membantu pertanyaan berbeda. Satu urutan fisik tidak membuat semua filter sama efisien.

#### Writing to column-oriented storage

Update row tunggal menyentuh banyak kolom; lebih efisien menulis batch dan menggunakan buffer/segmen immutable yang kemudian digabung.

**Ilustrasi tambahan:** Laporan SUM(amount) WHERE region = 'DE' hanya memerlukan region dan amount; tidak perlu membaca address, notes dan field lainnya.

**Ilustrasi tambahan.** Seratus transaksi masuk satu per satu. Mesin dapat menampungnya di area tulis lalu menggabungkan hasilnya ke segmen kolom. Sebelum merge, query yang menjanjikan data terkini harus memperhitungkan kedua area.

### Query Execution: Compilation and Vectorization

**Isi buku (hlm. 142–143):** Biaya CPU untuk scan besar juga penting. Query compilation menghasilkan kode spesifik query untuk mengurangi overhead interpretasi operator. Vectorized processing memproses batch nilai, memanfaatkan cache CPU dan SIMD. Figure 4-9 menunjukkan AND bitmap yang cocok diproses secara paralel.

**Ilustrasi tambahan.** Untuk menghitung harga × jumlah sejuta kali, eksekusi vektor menerapkan operasi ke sekumpulan nilai sekaligus. Kompilasi justru menghasilkan kode khusus untuk ekspresi query. Keduanya menekan biaya CPU melalui mekanisme berbeda.

### Materialized Views and Data Cubes

**Isi buku (hlm. 143–145):** Materialized view menyimpan hasil query; data cube menghitung agregasi pada kombinasi dimension (Figure 4-10). Read yang sesuai dapat sangat cepat, tetapi cube tidak dapat menjawab dimensi atau filter yang tidak dipertahankan. Raw data tetap dibutuhkan untuk analisis baru.

**Ilustrasi tambahan.** Jika toko A menjual 10 unit lalu 3 unit, view total bisa menyimpan 13. Koreksi transaksi kedua menjadi 2 harus membuat total menjadi 12. Keuntungan baca cepat dibayar dengan kewajiban menjaga perhitungan turunan saat data berubah.

## Multidimensional and Full-Text Indexes

**Isi buku (hlm. 145–146):** Concatenated index berbeda dari index multidimensional yang dapat mempersempit range pada beberapa dimensi sekaligus. Geospatial query menggunakan koordinat, misalnya R-tree, spatial mapping atau grid.

**Ilustrasi tambahan.** Lokasi dalam radius dua kilometer dan dokumen yang memuat dua kata memerlukan pencarian pada beberapa kondisi. Indeks lokasi memangkas wilayah ruang, sedangkan indeks teks menggabungkan daftar dokumen. Sifat pertanyaan menentukan struktur indeks.

### Full-Text Search

**Isi buku (hlm. 146–147):** Inverted index memetakan term ke daftar document ID (postings list). Interseksi postings menemukan dokumen yang memuat beberapa term. Tokenization, sinonim dan ranking adalah aspek domain information retrieval. N-gram mendukung substring search, dengan biaya ruang; edit distance membantu pencarian toleran typo. Implementasi dapat menggunakan sorted files yang di-merge seperti LSM.

**Ilustrasi tambahan.** Jika kata “kopi” muncul di dokumen 2 dan 7, sementara “dingin” muncul di 7 dan 9, irisan daftar menyisakan 7. Untuk frasa persis, mesin masih perlu memeriksa posisi kata. Keanggotaan saja belum membuktikan urutannya.

### Vector Embeddings

**Isi buku (hlm. 147–150):** Embedding model mengubah teks/gambar atau input lain menjadi vektor numerik sehingga similarity dapat diukur dengan cosine similarity atau Euclidean distance. Semantic search tidak mensyaratkan kecocokan keyword. Ini berbeda dari batch vector dalam vectorized query execution.

**Ilustrasi tambahan.** Pertanyaan “sepatu untuk hujan” bisa dekat dengan deskripsi “alas kaki tahan air” meski kosakata berbeda. Embedding memetakan keduanya menjadi vektor. Kedekatan adalah penilaian model, sehingga relevansi perlu diperiksa terhadap contoh pengguna.

#### Flat indexes

Bandingkan query dengan semua vektor. Exact search sederhana namun biaya tumbuh seiring jumlah data.

**Ilustrasi tambahan.** Untuk 1.000 vektor, bandingkan query dengan seluruh 1.000 lalu ambil lima terdekat. Hasil eksak itu dapat menjadi patokan untuk menilai berapa banyak tetangga yang hilang ketika indeks perkiraan digunakan.

#### Inverted file (IVF) indexes

Kelompokkan vektor ke partisi berbasis centroid; periksa partisi terdekat. Jumlah probe menukar recall dengan latency.

**Ilustrasi tambahan.** IVF membagi ruang menjadi kelompok. Jika pencarian hanya membuka kelompok terdekat, kandidat bagus tepat di seberang batas dapat terlewat. Membuka lebih banyak kelompok menaikkan peluang menemukan kandidat itu dan menambah pekerjaan.

#### Hierarchical Navigable Small World (HNSW) indexes

Graph multilayer dengan navigasi dari layer sparse ke layer yang lebih padat (Figure 4-11). Pencarian mendekati tetangga terdekat tanpa membaca semua vektor; hasil approximate.

**Ilustrasi tambahan.** HNSW memakai koneksi antartitik dalam beberapa lapisan. Lompatan di lapisan atas mendekati kawasan tujuan, lalu pencarian di lapisan bawah menelusuri tetangga lebih rinci. Memperluas pencarian menambah peluang hasil baik sekaligus biaya latensi.

**Perspektif praktis:** Uji recall@k, p95, ukuran index, waktu build dan kualitas model. Pada RAG, retrieval buruk tidak diperbaiki otomatis oleh generator. Gabungkan lexical dan semantic search bila kebutuhan relevansi membenarkan biaya.

## Summary

**Isi buku (hlm. 150–151).** Sistem transaksi melayani banyak operasi kecil dengan waktu respons pendek. Indeks primer dan sekunder membantu mesin menemukan record atau rentang kunci. Sistem analitik justru memindai banyak record untuk menjawab sedikit query berat. Penyimpanan per kolom dan kompresi mengurangi byte yang dibaca, sedangkan kompilasi atau pemrosesan vektor mengurangi pekerjaan CPU.

Untuk transaksi, ada dua keluarga rancangan penting. Mesin log-structured membentuk file baru dan kemudian membuang file yang sudah tergantikan. Ia sering unggul dalam laju tulis. B-tree umumnya mengelola halaman berukuran tetap dan memperbaruinya di tempat. Jalur pencariannya cenderung menguntungkan pembacaan. Kecenderungan itu membantu menyusun hipotesis untuk workload tertentu.

Bab ini juga membedakan pencarian wilayah pada peta, kata dalam teks, serta kemiripan makna melalui vektor. Masing-masing membutuhkan cara berbeda untuk mempersempit kandidat. Memahami proses fisiknya membantu pengembang memperkirakan akibat perubahan parameter dan memilih pengujian yang tepat.

### Ilustrasi tambahan — Bagaimana harga yang dihapus bisa muncul kembali?

Dalam mesin LSM, penghapusan bisa direpresentasikan dengan *tombstone*, penanda bahwa versi terdahulu tidak lagi berlaku. Pembaca mencari dari data terbaru ke yang lebih lama dan berhenti ketika mencapai penanda tersebut.

| Waktu | Keadaan kunci K | Hasil pembacaan |
|---|---|---|
| T1 | File lama F1 berisi K=10 | 10 |
| T2 | File baru F2 berisi penanda hapus K, F1 masih ada | Tidak ditemukan |
| T3, jika merge keliru | F2 digabung dengan file lain dan penandanya dibuang, tetapi F1 tetap aktif | 10 muncul lagi |
| T3, jika merge benar | Penanda dipertahankan selama versi lama masih dapat terjangkau | Tidak ditemukan |

Pertanyaan sebelum membuang penanda ialah “adakah pembaca yang masih dapat menemukan nilai lama tanpa melewati penghapusan ini?”. Uji pembacaan setelah beberapa putaran compaction, bukan hanya segera setelah DELETE. Pada sistem dengan snapshot atau replika, aturan kapan aman membuang riwayat juga harus memperhitungkan kebutuhan pembacanya.

### Key takeaways

- Index mempercepat read dengan menambah biaya write.
- WAL, compaction dan page split memiliki konsekuensi recovery dan latency.
- Column storage, compression dan vectorization mengurangi waktu scan.
- ANN tidak menjamin hasil exact; ukur recall dan latency.

### Active recall

1. Mengapa sparse index SSTable dapat digunakan?
2. Apakah Bloom filter menjamin key ada?
3. Mengapa WAL ditulis sebelum page B-tree?
4. Apa yang menyebabkan write amplification LSM?
5. Kapan covering index berguna?
6. Apa perbedaan storage format dan table format?
7. Mengapa column store efektif untuk agregasi?
8. Bagaimana IVF dan HNSW mengurangi pencarian vektor?

### Jawaban singkat

1. Key terurut memungkinkan pencarian blok berdasarkan rentang.
2. Tidak; hasil positif berarti mungkin ada.
3. Untuk memulihkan state setelah crash.
4. Flush dan compaction menulis ulang data.
5. Ketika semua kolom query bisa diperoleh dari index.
6. Encoding file versus metadata/versi kumpulan file yang membentuk tabel.
7. Hanya membaca kolom diperlukan dan nilai homogen mudah dikompresi.
8. IVF membatasi partisi; HNSW menavigasi graph berlapis.

## References

Daftar referensi asli tidak disalin; gunakan paper tentang LSM, B-tree, column storage, vectorization, IVF dan HNSW dari akhir chapter untuk pendalaman.
