---
title: "3. Data Models and Query Languages"
---

# 3. Data Models and Query Languages

**Sumber:** 3(1).pdf, halaman cetak 65–113; materi utama 65–108.

## Overview

**Isi buku:** Data model membentuk cara kita memahami domain, bukan hanya cara menyimpan data. Setiap layer abstraksi menyembunyikan detail layer bawah. Query language declarative menyatakan hasil yang diinginkan, memberikan ruang bagi engine untuk menentukan execution plan; berbeda dari instruksi imperative yang menentukan langkah secara eksplisit.

**Ilustrasi tambahan.** Profil, jaringan pertemanan, dan laporan rekrutmen bisa memakai fakta yang sama. Pertanyaan “apa isi profil ini?” mengelompokkan data secara berbeda dari “melalui siapa dua orang ini terhubung?”. Mulai dengan pertanyaan yang harus cepat dijawab.

## Relational Versus Document Models

**Isi buku (hlm. 67–68):** Relational model merepresentasikan data sebagai relation (tabel), sementara document model mengelompokkan informasi menjadi dokumen hierarkis. Relational model tidak mewajibkan traversal melalui jalur yang ditentukan sebelumnya.

**Ilustrasi tambahan.** Pada contoh riwayat hidup dalam buku, daftar pekerjaan bisa berada di bawah profil atau di tabel terpisah. Bentuk pertama nyaman untuk menampilkan satu profil. Bentuk kedua memudahkan pencarian lintas profil jika banyak orang merujuk perusahaan yang sama.

### The Object-Relational Mismatch

**Isi buku (hlm. 68–71):** Object dalam bahasa pemrograman sering memiliki nested structure, sedangkan tabel memerlukan representasi relasi. Impedance mismatch menimbulkan kebutuhan mapping.

**Ilustrasi tambahan.** Di memori, pengembang menulis profil.pekerjaan sebagai daftar. Dalam tabel, setiap pekerjaan punya baris sendiri dan kunci pemilik. Pemetaan harus menggabungkan beberapa baris menjadi satu objek serta membedakan daftar kosong dari profil yang tidak ditemukan.

#### Object-relational mapping

ORM mengurangi boilerplate mapping objek ke tabel, tetapi tidak menghilangkan biaya join atau perbedaan antara dua model.

**Ilustrasi tambahan.** Jika ORM memuat 100 profil, lalu menjalankan satu query tambahan setiap kali daftar pekerjaan diakses, satu halaman bisa memicu 101 query. Periksa query aktual dan jumlah barisnya sebelum memutuskan memakai join atau pemuatan kelompok.

#### The document data model for one-to-many relationships

Dokumen JSON cocok untuk data induk dengan sejumlah kecil bagian yang sering dibaca bersama. Figure 3-1 dan 3-2 membandingkan representasi profil berbasis tabel dan hierarchy. Untuk hubungan one-to-many yang sangat besar, embedding seluruh child dapat menjadi tidak praktis.

**Contoh dari buku, diceritakan kembali.** Pada profil LinkedIn dalam Example 3-1, pendidikan dan pekerjaan dikelompokkan di bawah satu profil. Batas dokumen mengikuti apa yang ingin ditampilkan bersama dalam satu pembacaan.

**Ilustrasi tambahan.** Satu profil berisi dua pekerjaan dan tiga gelar. Pembaca profil dapat menerima semuanya lewat satu dokumen. Jika kelak semua alumni universitas yang sama harus ditemukan, aplikasi memerlukan indeks atau hubungan tambahan untuk jalur akses tersebut.

**Perspektif praktis:** Pada Java/JPA, hindari menganggap navigasi collection selalu murah; lazy loading dapat menghasilkan N+1 query. Pemilihan fetch plan tetap keputusan data access.

### Normalization, Denormalization, and Joins

**Isi buku (hlm. 72–74):** Normalization menyimpan fakta bersama melalui ID referensi, bukan menduplikasi nilai yang mudah berubah. Join menyusun kembali informasi saat diperlukan. Document database juga bisa menyediakan join, misalnya lookup antar-collection.

**Ilustrasi tambahan.** Seratus profil menyimpan ID perusahaan 7. Mengganti nama perusahaan cukup pada satu baris, lalu join menampilkan nama baru. Bila nama disalin ke setiap profil, pembacaan lebih langsung, tetapi pembaruan parsial membuat pengguna melihat nama yang berbeda.

**Ilustrasi tambahan · Perusahaan yang berganti nama**

![Perusahaan yang berganti nama](visual/ch03-1.svg)

Kedua profil yang menyimpan ID membaca nama dari satu tempat. Profil yang menyimpan salinan string memerlukan pembaruan tersendiri. Untuk ijazah historis, mempertahankan nama lama justru bisa menjadi kebutuhan.

#### Trade-offs of normalization

Normalization mengurangi anomali update dan membantu mengelola perubahan nama atau atribut bersama. Denormalization mempercepat read tetapi membutuhkan sinkronisasi seluruh salinan.

**Ilustrasi tambahan.** Pada faktur, nama pembeli saat transaksi mungkin harus tetap sama setelah pelanggan mengganti nama. Tentukan dulu apakah yang disimpan adalah fakta historis atau salinan nama mutakhir. Keduanya tampak seperti duplikasi, tetapi aturan pembaruannya berbeda.

#### Denormalization in the social networking case study

Timeline dari Chapter 2 adalah bentuk derived representation. Menyimpan ID saja memerlukan lookup tambahan; menyimpan detail post atau profil mempercepat read dengan konsekuensi propagasi perubahan.

**Ilustrasi tambahan.** Timeline yang menyimpan ID post bisa membaca isi terkini saat ditampilkan. Menyalin seluruh isi post menghemat pembacaan itu tetapi edit dan penghapusan harus mencapai setiap salinan. Tentukan perilaku saat pengguna membuka timeline di tengah pembaruan.

### Many-to-One and Many-to-Many Relationships

**Isi buku (hlm. 75–77):** Relasi banyak-ke-satu dan banyak-ke-banyak menantang pendekatan dokumen self-contained. Join table pada relational model mendukung pencarian dari kedua arah; dokumen dapat menyimpan ID referensi tetapi perlu lookup. Figure 3-3 dan 3-4 menunjukkan bahwa koneksi antar-entitas tetap ada walaupun representasinya berbeda.

**Ilustrasi tambahan.** Banyak pegawai dapat bekerja di satu perusahaan. Jika satu pegawai juga dapat bekerja di beberapa perusahaan, relasinya banyak-ke-banyak. Simpan masa kerja pada hubungan pegawai–perusahaan karena tanggal mulai bergantung pada keduanya.

### Stars and Snowflakes: Schemas for Analytics

**Isi buku (hlm. 77–80):** Star schema menghubungkan fact table (kejadian atau pengukuran) dengan dimension tables (konteks seperti waktu, produk, pelanggan). Snowflake schema menormalisasi dimension menjadi tabel lanjutan. Grain dari fact harus jelas sebelum agregasi.

**Ilustrasi tambahan:**
```mermaid
flowchart TD
 F[Item pesanan] --> T[Waktu]
 F --> P[Produk]
 F --> C[Pelanggan]
 F --> S[Toko]
```
Setiap row fact_order_line berarti satu item pada satu order. Menjumlahkan quantity menghasilkan volume penjualan; menghitung row tidak selalu sama dengan jumlah order.

**Ilustrasi tambahan.** Pada satu baris fakta per item struk, dua item berarti dua baris meski dibayar sekaligus. Menjumlahkan nilai item menghasilkan pendapatan, tetapi menghitung baris menghasilkan jumlah item, bukan jumlah transaksi. Nyatakan satuan setiap baris sebelum menulis agregasi.

### When to Use Which Model

**Konsep dari buku (hlm. 80–84).** Bentuk hubungan, perubahan struktur, dan bagian data yang sering dibaca bersama menentukan kecocokan suatu model. Mulailah dari operasi yang harus dilakukan aplikasi, kemudian periksa berapa banyak data yang perlu dicari, digabungkan, atau diubah untuk menyelesaikannya.

**Ilustrasi tambahan.** Untuk profil yang selalu dibaca utuh, ukur biaya mengambil seluruh bagian. Untuk fitur “cari rekan melalui mantan pemberi kerja”, ukur biaya mengikuti hubungan bersama. Pilihan model berubah ketika pertanyaan kedua menjadi fitur utama.

#### Schema flexibility in the document model

**Isi buku (hlm. 80–82):** Schema-on-read menginterpretasikan struktur ketika dibaca; schema-on-write memvalidasi struktur saat ditulis. Fleksibilitas bukan berarti tidak ada schema: aplikasi tetap memiliki ekspektasi. Migrasi bertahap perlu menjaga kompatibilitas data lama dan baru.

**Ilustrasi tambahan.** Profil lama memiliki nama sebagai satu string, profil baru menyimpan beberapa bagian. Parser harus menentukan cara menampilkan keduanya. Fleksibilitas penulisan memindahkan penanganan perbedaan bentuk ke jalur baca.

#### Data locality for reads and writes

**Isi buku (hlm. 82):** Menyimpan bagian yang sering diakses bersama dapat mengurangi lookup. Dokumen besar merugikan ketika hanya sebagian kecil atribut diperlukan atau update memerlukan penulisan ulang yang mahal.

**Ilustrasi tambahan.** Jika komentar terus bertambah dalam satu dokumen artikel, pembaca judul saja mungkin ikut mengambil data besar. Pisahkan komentar saat pola pemakaian dan ukuran tumbuh berbeda dari artikel, lalu ukur kembali biaya pembacaan lengkap.

#### Query languages for documents

**Isi buku (hlm. 82–84):** Pipeline aggregation mendukung filter, grouping dan transformasi seperti operator relasional. Bahasa query declarative dapat memisahkan tujuan dari algoritme eksekusi.

**Ilustrasi tambahan.** Untuk mencari profil yang mempunyai pekerjaan di kota tertentu, pastikan kondisi kota dan perusahaan berlaku untuk elemen pekerjaan yang sama. Dua kondisi yang cocok pada dua pekerjaan berbeda bisa memberi hasil keliru meski dokumennya valid.

#### Convergence of document and relational databases

**Isi buku (hlm. 84):** Database relasional mendukung JSON sementara document database menambah join dan kemampuan query yang lebih luas. Pilih berdasarkan access patterns dan constraint, bukan label kategori.

**Ilustrasi tambahan.** Pada tabel produk, harga dan SKU dapat memakai kolom bertipe, sementara atribut kamera atau sepatu berada di kolom JSON. Bila ukuran sepatu menjadi filter penting, periksa cara mengindeks dan memvalidasi atribut itu.

## Graph-Like Data Models

**Isi buku (hlm. 84–86):** Graph memodelkan vertex (entitas) dan edge (hubungan). Cocok untuk hubungan yang saling terhubung dengan jumlah hop yang tidak diketahui sebelumnya, seperti social graph, web graph, navigasi dan knowledge graph.

**Ilustrasi tambahan.** Untuk menjawab “siapa teman dari teman Dina yang tinggal di Bandung?”, sistem harus mengikuti hubungan pertemanan lalu menyaring lokasi. Jumlah jalur yang perlu dijelajahi bergantung pada koneksi tiap orang, bukan hanya jumlah orang dalam database.

### Property Graphs

**Isi buku (hlm. 86–88):** Vertex mempunyai ID, label dan properties; edge menghubungkan tail dan head vertex dan juga memiliki label/properties. Traversal dapat mengikuti hubungan lintas tipe. Graph dapat direpresentasikan sebagai tabel vertices dan edges, tetapi graph database menyediakan abstraksi yang lebih langsung. Relasi yang melibatkan lebih dari dua entitas dapat dimodelkan menggunakan vertex perantara.

**Ilustrasi tambahan.** Dina dan Bandung dapat menjadi simpul, sedangkan TINGGAL_DI menjadi sisi berarah. Tahun pindah cocok ditempatkan pada sisi karena menjelaskan hubungan Dina dengan Bandung. Penghuni berikutnya mempunyai nilai tahun sendiri.

### The Cypher Query Language

**Isi buku (hlm. 88–90):** Cypher mencocokkan pola vertex dan edge secara declarative, termasuk traversal panjang variabel. Contoh berikut adalah ilustrasi tambahan untuk domain dependensi service:

```cypher
MATCH (a:Service {name: 'checkout'})-[:DEPENDS_ON*1..]->(b:Service)
RETURN DISTINCT b.name
```

Query mencari seluruh dependency langsung maupun transitif; engine menentukan traversal. Batasi traversal bila graph besar atau memiliki cycle.

**Contoh dari buku, diceritakan kembali.** Example 3-5 mencari orang yang pindah dari Amerika Serikat ke Eropa. Hubungan orang dengan tempat lahir dan tempat tinggal diikuti oleh hubungan antartempat. Jumlah tingkat dari kota sampai benua dapat berbeda untuk tiap orang.

**Ilustrasi tambahan.** Pola Cypher `(p:Person)-[:LIVES_IN]->(c:City)` mencari pasangan dengan arah dan jenis sisi tersebut. Menambahkan kondisi nama kota menyaring pasangan. Pembaca mendeskripsikan bentuk jawaban dan mesin memilih cara menemukan kecocokannya.

### Graph Queries in SQL

**Isi buku (hlm. 90–92):** Recursive common table expression (CTE) memungkinkan traversal graph di relational database. Dibanding pattern matching graph, query lebih panjang karena perlu mendefinisikan base case, recursive step, dan join. GQL disebut sebagai upaya standardisasi bahasa property graph.

**Ilustrasi tambahan.** Jika Bandung berada di Jawa Barat dan Jawa Barat berada di Indonesia, pencarian semua wilayah di bawah Indonesia perlu mengulangi langkah induk–anak. Recursive CTE mulai dari wilayah awal, lalu memakai hasil putaran terakhir untuk menemukan tingkat berikutnya.

### Triple Stores and SPARQL

**Isi buku (hlm. 92–96):** Triple terdiri dari subject, predicate, object; object dapat berupa literal atau vertex lain. Predikat dapat merepresentasikan atribut maupun relasi. Turtle merupakan sintaks ringkas untuk data triple.

**Ilustrasi tambahan.** Pernyataan “Dina tinggal di Bandung” dapat disimpan sebagai tiga unsur, yakni Dina, tinggalDi, Bandung. Pertanyaan tentang penghuni dan negara memerlukan pencocokan dua pernyataan melalui entitas Bandung yang sama.

#### The Semantic Web

Tujuan awalnya adalah pertukaran informasi terstruktur di web; warisannya mencakup linked data, ontologi dan knowledge graph. Triple store tetap berguna meski tidak digunakan untuk web publik.

**Ilustrasi tambahan.** Dua katalog mungkin memakai nama “Paris” untuk kota berbeda. Identitas global yang berbeda memungkinkan aplikasi menggabungkan katalog tanpa menyatukan kota hanya karena ejaannya sama.

#### The RDF data model

RDF menggunakan URI untuk membedakan identitas serta vocabulary dari namespace berbeda. Turtle dan RDF/XML adalah encoding berbeda dari model yang sama.

**Ilustrasi tambahan.** ID kota bisa menjadi objek pada pernyataan tentang tempat tinggal dan subjek pada pernyataan tentang populasi. Angka populasi merupakan nilai literal. Perbedaan antara identitas dan nilai inilah yang memungkinkan query terus mengikuti tautan kota.

#### The SPARQL query language

SPARQL mengikat variabel melalui pola triple dan property path. Seperti Cypher, ia memungkinkan traversal rekursif tanpa menentukan langkah fisik.

**Ilustrasi tambahan.** Dalam pola `?orang :tinggalDi ?kota` dan `?kota :negara :Indonesia`, variabel kota yang sama memaksa kedua fakta bertemu pada kota yang sama. Hasilnya adalah orang yang memiliki jalur tersebut.

### Datalog: Recursive Relational Queries

**Isi buku (hlm. 96–98):** Datalog menyimpan facts dan menggunakan rules untuk menurunkan virtual relations. Rule recursive mengiterasi relasi hingga hasil derivasi stabil. Figure 3-7 menggambarkan bagaimana containment langsung menghasilkan containment transitif.

**Penjelasan tambahan:** Contoh rule orisinal:
```prolog
depends(A,B) :- direct(A,B).
depends(A,C) :- direct(A,B), depends(B,C).
```
Rule pertama adalah base case; rule kedua menggabungkan hubungan untuk menemukan dependency transitif.

**Ilustrasi tambahan.** Aturan pertama menyatakan bahwa induk langsung adalah leluhur. Aturan kedua menyatakan bahwa induk dari leluhur juga leluhur. Dari dua fakta Bandung–Jawa Barat dan Jawa Barat–Indonesia, mesin dapat menurunkan fakta Bandung berada di Indonesia.

### GraphQL

**Isi buku (hlm. 98–101):** GraphQL memungkinkan frontend meminta struktur response JSON dan hanya field yang diperlukan. Ia bukan database graph dan dapat memakai berbagai backend. Schema mengendalikan traversal yang diizinkan; tidak menyediakan recursive query bebas. Authorization, query cost, rate limiting, dan pemetaan ke backend tetap diperlukan.

**Ilustrasi tambahan.** Client dapat meminta nama profil dan tiga post terakhir dalam satu permintaan. Resolver di server mungkin tetap memanggil dua layanan. Ukur pekerjaan di balik tiap field saat banyak profil diminta bersamaan.

**Perspektif praktis:** Resolver yang mengambil setiap child satu demi satu dapat menyebabkan N+1; batching dan pembatasan depth/complexity berguna. Jangan mempercayai query client sebagai izin akses data.

## Event Sourcing and CQRS

**Isi buku (hlm. 101–105):** Event sourcing menjadikan ordered immutable event log sebagai source of truth, dan setiap perubahan state direkam sebagai fakta. CQRS memisahkan representasi command/write dari read model. Keduanya berkaitan tetapi bukan sinonim.

Command perlu divalidasi sebelum diubah menjadi event; consumer projection tidak boleh menolak fakta valid yang sudah tercatat. Projection bisa dibangun ulang dari event log dengan urutan dan transformasi deterministik (Figure 3-8).

**Ilustrasi tambahan:**
```mermaid
flowchart TD
 A[Permintaan pesanan] --> B{Validasi}
 B -->|Sah| E[OrderPlaced]
 B -->|Ditolak| X[Alasan penolakan]
 E --> D[Detail pesanan]
 E --> S[Ringkasan penjualan]
```

Keuntungan: audit trail, intent bisnis yang eksplisit, replay dan beragam read model. Risiko: keterlambatan projection, data pribadi pada log immutable, perubahan schema event, dan side effects saat replay. Jika perhitungan bergantung pada kurs eksternal, simpan input historis yang diperlukan agar replay tidak berubah.

**Ilustrasi tambahan.** Pesanan dibuka, dibayar, lalu dikembalikan. Model baca “saldo penjualan” menambahkan pembayaran dan mengurangkan pengembalian. Menyimpan kejadian asal memungkinkan tim membangun kembali laporan berbeda, asalkan makna dan urutan kejadian tetap dapat ditafsirkan.

**Perspektif praktis:** Bedakan replay projection dari pengiriman email atau penarikan dana. Jangan mengulang side effect ketika hanya membangun ulang read model.

**Ilustrasi tambahan · Dua proyeksi dari riwayat yang sama**

![Dua proyeksi dari riwayat yang sama](visual/ch03-2.svg)

Kedua proyeksi mengolah seluruh urutan kejadian. Satu menghasilkan status pesanan, yang lain nilai penjualan. Uji perubahan proyeksi dengan menjalankan kembali riwayat yang sama.

**Contoh Java · [OrderProjection.java](java/OrderProjection.java)**

Satu pesanan dalam contoh bernilai tetap Rp75.000. Proyeksi dimulai dari nol, lalu menerapkan setiap kejadian tepat satu kali sesuai urutan. Dalam aplikasi dengan harga beragam, simpan nilai pembayaran dan pengembalian pada event agar replay tidak mengambil harga katalog hari ini.

```java
import java.util.*;

class OrderProjection {
    enum Event { CREATED, PAID, REFUNDED }
    public static void main(String[] args) {
        var history = List.of(Event.CREATED, Event.PAID, Event.REFUNDED);
        long net = 0;
        for (var event : history) {
            net += switch (event) {
                case CREATED -> 0;
                case PAID -> 75_000;
                case REFUNDED -> -75_000;
            };
            System.out.println(event + " · penjualan neto " + net);
        }
    }
}
```

Dari folder `java/`, jalankan `java OrderProjection.java` dengan JDK 17 atau lebih baru. Hasilnya terlihat di bawah.

```text
CREATED · penjualan neto 0
PAID · penjualan neto 75000
REFUNDED · penjualan neto 0
```

## DataFrames, Matrices, and Arrays

**Isi buku (hlm. 105–107):** DataFrame menyediakan operasi bulk seperti filter, group, aggregate, merge dan pivot. Matrix/array numerik mendukung operasi linear algebra dan ML. Figure 3-9 menggambarkan transformasi rating menjadi sparse matrix. One-hot encoding mengubah kategori menjadi kolom indikator; data besar berdimensi banyak dapat cocok untuk array database.

**Contoh dari buku, diceritakan kembali.** Figure 3-9 mengubah penilaian pengguna menjadi matriks. Baris dan kolom mewakili dua jenis entitas, sementara sel memuat rating. Banyak sel kosong karena seorang pengguna hanya menilai sebagian item.

**Ilustrasi tambahan.** Tabel pengamatan memiliki ID toko, tanggal, dan penjualan. Sebelum mengubahnya menjadi matriks toko × tanggal, tentukan apakah sel tanpa pengamatan berarti nol atau data hilang. Bentuk numerik memudahkan perhitungan, tetapi keputusan makna tetap milik pembuat model.

## Summary

**Isi buku (hlm. 107–108).** Model relasional tetap penting, terutama untuk analitik yang memakai SQL dengan skema star atau snowflake. Dokumen cocok ketika bagian-bagian data membentuk satu kesatuan dan jarang perlu dihubungkan ke dokumen lain. Graf membantu ketika pertanyaan utama mengikuti hubungan berulang kali. DataFrame menjembatani data berbentuk tabel dengan array multidimensi untuk analisis statistik dan komputasi numerik.

Satu model dapat mewakili model lain, tetapi ungkapan query dan biaya memahaminya bisa berubah. Database khusus menyediakan bahasa dan penyimpanan yang sesuai dengan modelnya. Di sisi lain, batas produk semakin beririsan, misalnya lewat kolom JSON pada database relasional atau dukungan join pada database dokumen.

Event sourcing menyimpan riwayat sebagai kejadian yang ditambahkan berurutan. CQRS memungkinkan riwayat itu diolah menjadi bentuk yang mudah ditanya. Pada sistem yang longgar saat menerima tulisan, pembaca tetap mempunyai asumsi tentang struktur data. Pilih di mana dan kapan asumsi tersebut diperiksa. Ragam model dalam bab ini pun hanya sebagian dari kebutuhan yang ada, termasuk pencarian kemiripan dan pengolahan data khusus.

### Ilustrasi tambahan — Satu perubahan nama, tiga jawaban yang benar

Universitas “Nusa” berganti nama menjadi “Nusa Raya”. Direktori alumni harus menampilkan nama mutakhir, sedangkan salinan ijazah harus mempertahankan nama pada saat penerbitan. Rekomendasi kenalan harus tetap menganggap alumni lama dan baru berasal dari institusi yang sama.

| Kebutuhan | Representasi yang sesuai | Hasil sesudah penggantian nama |
|---|---|---|
| Direktori | ID institusi bersama, nama dibaca dari tabel institusi | Profil menampilkan Nusa Raya. |
| Ijazah | Nama pada waktu terbit tersimpan di dokumen | Ijazah lama tetap menampilkan Nusa. |
| Rekomendasi | Hubungan alumni menuju identitas institusi yang stabil | Hubungan antaralumni tetap tersambung. |

Pertanyaan penentunya ialah “fakta kapan yang sedang kita wakili?”. Memperbarui semua string secara massal merusak sejarah ijazah. Membiarkan semua string apa adanya membuat direktori usang. Menentukan identitas, waktu, dan jalur baca memberi alasan untuk menyimpan fakta yang sekilas tampak sama dengan cara berbeda.

### Key takeaways

- Mulai dari access patterns, cardinality dan invariant.
- Normalisasi dan denormalisasi menukar biaya write dengan read.
- GraphQL adalah interface query, bukan pilihan storage engine.
- Event sourcing membutuhkan replay deterministik dan pengendalian side effects.

### Active recall

1. Mengapa ORM tidak menghapus impedance mismatch sepenuhnya?
2. Apa risiko menyimpan atribut produk di banyak dokumen?
3. Apa grain fact table?
4. Mengapa recursive CTE diperlukan untuk graph di SQL?
5. Apa perbedaan RDF dan property graph?
6. Apakah CQRS wajib memakai event sourcing?
7. Apa risiko replay yang menggunakan data eksternal terkini?

### Jawaban singkat

1. Mapping object tidak mengubah bentuk penyimpanan relasional atau biaya query.
2. Nilai salinan dapat berbeda ketika atribut berubah.
3. Arti satu row fact.
4. Jumlah hop belum diketahui; recursive step menelusuri relasi.
5. RDF menggunakan triples; property graph memakai vertex dan edge beratribut.
6. Tidak, keduanya merupakan konsep berbeda.
7. Hasil projection tidak reproducible.

## References

Daftar pustaka asli pada akhir chapter tidak direproduksi; gunakan referensi buku untuk pendalaman Codd, graph query languages, event sourcing dan DataFrame.
