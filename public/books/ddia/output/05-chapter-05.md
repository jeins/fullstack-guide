---
title: "5. Encoding and Evolution"
---

# 5. Encoding and Evolution

**Sumber:** 5.pdf, halaman cetak 161–195; materi utama 161–192.

## Overview

**Isi buku (hlm. 161–163):** Aplikasi dan schema berubah, sementara rolling upgrade dan client yang tidak selalu diperbarui membuat beberapa versi kode hidup bersamaan.

- Backward compatibility: kode baru membaca data yang ditulis kode lama.
- Forward compatibility: kode lama membaca data yang ditulis kode baru.

Figure 5-1 menunjukkan risiko read-modify-write: kode lama mungkin berhasil membaca record baru, tetapi membuang field tak dikenal saat menulis ulang. Kompatibilitas baca belum tentu menjamin preservation data.

**Ilustrasi tambahan.** Versi 2 menyimpan preferensi bahasa pada profil. Versi 1 masih melayani sebagian pengguna dan memperbarui alamat. Jika versi 1 membangun ulang seluruh profil hanya dari field yang dikenalnya, bahasa ikut hilang walau permintaan alamat berhasil. Uji satu siklus baca–ubah–tulis penuh.

## Formats for Encoding Data

**Isi buku (hlm. 163–164):** Encoding/serialization mengubah object atau structure di memory menjadi byte sequence untuk storage/network; decoding mengembalikannya menjadi representasi yang dapat dipakai program. Pointer dalam satu proses tidak bisa langsung menjadi referensi lintas proses. Encoding di sini berbeda dari transaction, encryption maupun character encoding.

**Ilustrasi tambahan.** Sebuah proses menyimpan pointer ke nama pelanggan. Mengirim angka alamat memori itu ke mesin lain tidak mengirim namanya. Encoder harus mengirim representasi yang disepakati, misalnya panjang dan byte teks, sehingga penerima dapat membangun nilai sendiri.

### Language-Specific Formats

**Isi buku (hlm. 164–165):** Serialization bawaan bahasa menawarkan kemudahan tetapi dapat mengikat data pada bahasa dan versi library, sulit berevolusi, serta membawa risiko ketika decoder menerima data tak tepercaya. Format lintas bahasa lebih cocok untuk data jangka panjang dan interface antarsistem.

**Ilustrasi tambahan.** Jika riwayat pesanan disimpan sebagai objek kelas milik satu runtime, layanan baru dalam bahasa lain memerlukan decoder yang memahami tata letak lama. Uji apakah contoh data lama masih dapat dibaca setelah nama kelas atau versi library berubah.

### JSON, XML, and Binary Variants

**Isi buku (hlm. 165–169):** JSON dan XML mendukung data nested; CSV cocok untuk tabular sederhana. Format teks mudah dipertukarkan, tetapi precision angka, representasi binary, verbosity dan definisi schema perlu diperhatikan. Integer besar dapat kehilangan presisi pada runtime yang memakai IEEE 754 double.

**Ilustrasi tambahan.** ID 9007199254740993 dapat ditulis sebagai angka JSON, tetapi pembaca yang mengubahnya ke bilangan floating point presisi ganda dapat membulatkannya. Dua ID lalu tampak sama. Menetapkan ID sebagai string di kontrak menghindari konversi numerik yang keliru.

#### JSON Schema

Schema mendokumentasikan tipe dan constraint, termasuk required fields, rentang nilai dan pola nama property; dapat digunakan oleh validator, kontrak API dan schema registry. Schema validation tidak otomatis menjamin compatibility antarversi.

**Ilustrasi tambahan.** Schema baru mewajibkan kode pos. Record lama yang sah kemarin kini ditolak validator. Kedua schema dapat ditulis dengan benar, tetapi klien lama belum tentu memenuhi aturan baru. Uji perubahan dengan data lama yang benar-benar pernah disimpan.

#### Binary encodings

MessagePack mengodekan struktur JSON menggunakan penanda tipe biner dan ukuran field. Figure 5-2 memperlihatkan penghematan dibanding representasi teks, tetapi metadata seperti nama field masih dapat berulang. Encoding yang bergantung pada schema dapat mengurangi overhead lebih jauh.

**Contoh dari buku, diceritakan kembali.** Example 5-2 memakai record yang sama untuk membandingkan beberapa format. Pada MessagePack, nama field masih dikirim. Karena itu mengganti tanda baca JSON dengan penanda biner hanya menghilangkan sebagian biaya.

**Ilustrasi tambahan.** Pada seribu record dengan nama field yang panjang, encoding biner yang tetap menyimpan nama tersebut masih membayarnya berkali-kali. Bandingkan ukuran setelah kompresi dan waktu decode pada data nyata sebelum mengganti format.

### Protocol Buffers

**Isi buku (hlm. 169–172):** Protobuf memakai schema dengan tag numerik per field dan wire type, sehingga nama field tidak perlu disimpan berulang. Variable-length integer memungkinkan angka kecil menggunakan lebih sedikit byte (Figure 5-3).

**Contoh dari buku, diceritakan kembali.** Pada Figure 5-3, record yang sama cukup memakai tag untuk field nama pengguna dan angka favorit. Decoder yang memiliki schema dapat mengaitkan tag ke nama yang benar tanpa mengulang nama field di jaringan.

**Ilustrasi tambahan.** Nama pelanggan dikodekan dengan field nomor 2. Pembaca melihat tag dan tipe wire lalu membaca panjang dan isi teks sesuai format. Nama variabel di program boleh berbeda selama pemetaan ke nomor 2 dan maknanya konsisten.

#### Field tags and schema evolution

Tag merupakan identitas wire, bukan nama field. Field baru memakai tag baru; decoder lama dapat melewati field yang tidak dikenal. Field yang dihapus tidak boleh menggunakan ulang tag lama untuk arti berbeda. Field yang tidak ada memperoleh default sesuai aturan format. Perubahan tipe/cardinality hanya aman jika sesuai aturan compatibility dan semantik aplikasi.

**Ilustrasi tambahan.** Tag 4 dahulu berarti diskon dalam sen. Jika kelak dipakai untuk poin loyalitas, arsip lama dapat terbaca sebagai jumlah poin yang sah. Parser tidak mendeteksi salah arti jika tipe wire cocok. Cadangkan nomor yang sudah pensiun.

**Perspektif praktis:** Jangan mengganti tag untuk merapikan urutan schema. Pertahankan unknown fields bila service melakukan round trip; konversi ke format lain dapat membuang informasi tersebut.

### Avro

**Isi buku (hlm. 172–177):** Avro tidak menyimpan tag field pada setiap record. Nilai di-encode menurut urutan dan tipe pada writer's schema, sehingga decoder perlu mengetahui schema asli (Figure 5-4).

**Contoh dari buku, diceritakan kembali.** Pada Figure 5-4, Avro membawa nilai record yang sama tanpa nama maupun nomor tag per field. Penghematan itu mungkin karena pembaca memperoleh struktur record dari schema penulis.

**Ilustrasi tambahan.** Penulis menyimpan nama lalu umur mengikuti schema yang disepakati. Byte data saja tidak memberi tahu pembaca di mana sebuah field semestinya ditafsirkan sebagai nama atau angka tanpa mengetahui schema penulis. Simpan cara menemukan schema bersama datanya.

#### The writer’s schema and the reader’s schema

Writer's schema menjelaskan bytes yang diproduksi; reader's schema menjelaskan bentuk yang dibutuhkan kode pembaca. Schema resolution mencocokkan field berdasarkan nama, mengabaikan field writer yang tidak diperlukan reader, dan mengisi default reader untuk field yang hilang (Figure 5-5 dan 5-6).

**Ilustrasi tambahan.** Penulis lama menyimpan nama dan kota. Pembaca baru meminta nama dan bahasa dengan default “id”. Decoder membaca menurut urutan schema lama, melewatkan kota, lalu memasok bahasa dari default pembaca. Urutan yang diminta pembaca boleh berbeda.

**Ilustrasi tambahan · Bagaimana reader baru membaca data lama**

![Bagaimana reader baru membaca data lama](visual/ch05-1.svg)

Schema penulis menjelaskan byte yang tersimpan. Sesudah nilai dikenali, schema pembaca menentukan field yang dibutuhkan dan default yang dipakai untuk field yang hilang.

#### Schema evolution rules

Menambahkan field dengan default membuat reader baru dapat membaca record lama; menghapus field membutuhkan default pada schema lama agar reader lama dapat membaca record baru. Type promotion tertentu didukung; rename dengan alias tidak selalu kompatibel kedua arah. Null harus dideklarasikan sebagai tipe yang diizinkan.

**Ilustrasi tambahan.** Menambah mata uang dengan default IDR memungkinkan record lama terbaca. Namun jika record lama sebenarnya memuat beberapa mata uang, hasilnya sah secara format dan keliru secara bisnis. Periksa apa yang benar-benar diketahui tentang data historis.

#### But what is the writer’s schema?

- Large file with lots of records: simpan schema pada header object container file.
- Database with individually written records: record menyimpan ID versi schema, lalu reader mengambil schema dari registry.
- Sending records over a network connection: kedua pihak dapat menegosiasikan schema sebelum pertukaran record.

**Ilustrasi tambahan.** Satu file ekspor dapat menyertakan schema sekali di header untuk sejuta record. Pada database dengan versi bercampur per record, simpan penanda schema per record atau mekanisme lain yang setara. Backup yang kehilangan registry bisa kehilangan kemampuan decode.

#### Dynamically generated schemas

Avro dapat menghasilkan schema dari database yang berubah tanpa harus mempertahankan penomoran field manual. Registry membantu mendokumentasikan versi dan menguji compatibility.

| Dimensi | Protobuf | Avro |
|---|---|---|
| Identitas field | Tag numerik | Nama melalui schema resolution |
| Decoder | Schema versi pembaca dan informasi wire | Writer serta reader schema |
| Penambahan field | Tag baru | Default bila reader baru membaca data lama |
| Kekuatan | Kontrak typed antarlayanan | Pertukaran record dan schema dinamis |

**Ilustrasi tambahan.** Ekspor tabel produk hari ini memiliki tiga kolom, besok empat. Generator membentuk schema sesuai metadata tabel dan menyimpan versinya. Pembaca tetap perlu aturan untuk kolom baru, serta cara mengetahui apakah perubahan nama sebenarnya bermakna perubahan konsep.

### The Merits of Schemas

**Isi buku (hlm. 177–178):** Schema menawarkan kontrak terdokumentasi, pemeriksaan kompatibilitas, code generation untuk bahasa statically typed, dan encoding ringkas. Fleksibilitas schema evolution memberi kemampuan perubahan bertahap tanpa meninggalkan kontrak yang eksplisit.

**Ilustrasi tambahan.** Schema dapat mencegah string masuk ke field integer. Ia tidak otomatis tahu apakah angka menyatakan rupiah atau sen. Cantumkan satuan dan uji contoh jumlah nyata di kedua sisi kontrak.

## Modes of Dataflow

**Isi buku (hlm. 178):** Data berpindah melalui database, service API atau asynchronous message. Arah compatibility ditentukan oleh versi writer dan reader, bukan semata teknologi komunikasi.

**Ilustrasi tambahan.** Catatan pembayaran yang sama dapat menjadi record database, jawaban API, dan pesan antrean. Masing-masing mungkin dibaca versi kode berbeda pada saat berbeda. Inventarisasi pasangan penulis–pembaca per jalur sebelum menghapus field.

### Dataflow Through Databases

**Isi buku (hlm. 178–180):** Beberapa versi aplikasi dapat menulis ke database yang sama. Update oleh kode lama perlu menjaga field baru. Data sering hidup lebih lama daripada versi program.

**Ilustrasi tambahan.** Jika versi lama dan baru menyimpan profil ke tabel bersama, update satu kolom dapat mempertahankan field lain. Menulis ulang dokumen lengkap dari model objek lama dapat menghapus field tambahan. Uji perilaku aktual driver dan lapisan pemetaan.

**Ilustrasi tambahan · Field baru dalam siklus baca–ubah–tulis**

![Field baru dalam siklus baca–ubah–tulis](visual/ch05-2.svg)

Kedua percobaan bisa mengembalikan sukses. Perbedaan baru terlihat ketika v2 membaca ulang bahasa. Itulah alasan pengujian kompatibilitas perlu mencakup penulisan kembali.

**Contoh Java · [ProfileRoundTrip.java](java/ProfileRoundTrip.java)**

Objek versi lama hanya mengenal alamat. Menyusun ulang dokumen dari objek itu membuang bahasa, sedangkan memperbarui alamat pada dokumen lengkap mempertahankannya. Uji jalur baca–ubah–tulis aktual karena driver atau serializer bisa menangani field tambahan dengan cara berbeda.

```java
import java.util.*;

class ProfileRoundTrip {
    public static void main(String[] args) {
        var stored = Map.of("alamat", "Solo", "bahasa", "ja");
        var rebuilt = Map.of("alamat", "Medan");
        var patched = new HashMap<>(stored);
        patched.put("alamat", "Medan");
        System.out.println("Tulis ulang: " + rebuilt.getOrDefault("bahasa", "hilang"));
        System.out.println("Patch: " + patched.get("bahasa"));
    }
}
```

Dari folder `java/`, jalankan `java ProfileRoundTrip.java` dengan JDK 17 atau lebih baru. Hasilnya terlihat di bawah.

```text
Tulis ulang: hilang
Patch: ja
```

#### Different values written at different times

Record lama dapat tetap memakai encoding sebelumnya selama bertahun-tahun. Rewrite seluruh dataset mahal; engine dapat menerapkan migrasi lazy atau transformasi ketika membaca/compaction.

**Ilustrasi tambahan.** Satu juta akun lama mungkin tidak pernah login lagi. Migrasi saat login saja akan menyisakan dua bentuk record tanpa batas pasti. Job pelaporan harus mampu membaca keduanya atau didahului backfill yang diverifikasi.

#### Archival storage

Snapshot atau archive sering ditulis menggunakan schema konsisten pada waktu tertentu. Format dan metadata harus memungkinkan data lama dipahami ketika dibuka kembali.

**Ilustrasi tambahan.** Simpan snapshot 2024 bersama schema, satuan, dan identitas versi transformasi. Dua tahun kemudian, lakukan percobaan pemulihan dan cocokkan beberapa nilai yang diketahui. Berhasil membaca byte baru membuktikan tahap pertama.

**Perspektif praktis:** Gunakan expand-contract migration: tambah field kompatibel, deploy kode yang dapat bekerja dengan kedua bentuk, backfill bila perlu, lalu hapus field lama setelah semua consumer bermigrasi. Uji rollback dan old-reader/new-writer secara eksplisit.

### Dataflow Through Services: REST and RPC

**Isi buku (hlm. 180–187):** Client mengirim request melalui network; server mengeksekusi logic dengan interface yang dapat menyembunyikan implementasi dan database internal.

**Ilustrasi tambahan.** Pada perubahan API, versi lama klien dapat mengirim request ke server baru dan menerima respons versi baru. Artinya kompatibilitas perlu diperiksa di dua arah dalam satu interaksi, termasuk cara klien menangani field tambahan.

#### Web services

REST adalah gaya desain berbasis resource dan prinsip HTTP; RPC adalah pemanggilan operasi remote. Interface definition language (IDL), misalnya OpenAPI atau schema gRPC, dapat menghasilkan dokumentasi, client/server scaffolding dan pemeriksaan kontrak.

**Ilustrasi tambahan.** Permintaan HTTP untuk membaca pesanan dan operasi RPC untuk membatalkannya sama-sama bisa dideskripsikan dengan kontrak. Pastikan kontrak menjelaskan apa yang terjadi saat pembatalan diulang, sebab nama operasi saja tidak menentukan jaminannya.

#### The problems with remote procedure calls

Network call tidak memiliki semantik sama dengan local call: latensi variabel, timeout, partial failure, retry yang dapat menggandakan efek, encoding parameter, serta versi client/server yang berbeda. Abstraksi location transparency tidak boleh menyembunyikan masalah tersebut.

**Ilustrasi tambahan.** Server menyelesaikan pembayaran, lalu koneksi putus sebelum respons tiba. Timeout di klien cocok dengan dua keadaan, yakni pembayaran berhasil atau belum terjadi. Kirim ID operasi yang sama saat retry dan simpan hasilnya bersama efek pembayaran agar percobaan ulang aman.

#### Load balancers, service discovery, and service meshes

- Hardware load balancer: perangkat khusus mendistribusikan request.
- Software load balancer: proxy mendistribusikan traffic ke backend.
- DNS: pemetaan nama ke alamat, dengan keterbatasan caching dan perubahan endpoint.
- Service discovery: registrasi dan penemuan instance dinamis.
- Service mesh: pengelolaan traffic antarlayanan, keamanan transport dan observability dengan tambahan kompleksitas.

**Ilustrasi tambahan.** Satu instance dikeluarkan dari daftar tujuan, tetapi sebagian klien masih memakai daftar lama. Permintaan dapat tetap terkirim ke sana. Health check membantu mengarahkan trafik baru, sedangkan timeout dan kebijakan retry menentukan nasib permintaan yang sudah berjalan.

#### Data encoding and evolution for RPC

Jika seluruh server diperbarui dulu, request memerlukan backward compatibility dan response forward compatibility untuk client lama. Jika kedua versi client/server bebas bercampur, keduanya perlu diuji di kedua arah. Aturan Protobuf dan Avro berlaku juga pada RPC; penambahan field opsional pada JSON biasanya kompatibel apabila consumer memang menerima unknown fields.

**Penjelasan tambahan:** Tabel arah compatibility:

| Kombinasi | Request | Response |
|---|---|---|
| Client lama → server baru | Backward | Forward |
| Client baru → server lama | Forward | Backward |

Perubahan makna field dapat merusak kontrak walaupun encoding masih dapat dibaca.

**Ilustrasi tambahan.** Server baru menambah status PENDING_REVIEW pada respons. Decoder klien lama mungkin mampu membaca nilai atau mempertahankan angka tak dikenal, sementara tampilan hanya menangani PAID dan FAILED. Uji perilaku aplikasi pada nilai baru selain sekadar decode.

### Durable Execution and Workflows

**Isi buku (hlm. 187–189):** Workflow adalah graph/rangkaian task. Engine mengatur scheduling, dependencies, concurrency dan failure recovery; orchestrator mengatur urutan, executor menjalankan task. Istilah task, activity dan durable function dapat berbeda antar-framework.

Durable execution menyimpan riwayat langkah dan hasil secara persisten agar eksekusi bisa dilanjutkan melalui replay, tanpa mengulangi hasil call yang sudah tercatat. Figure 5-7 menunjukkan contoh workflow pembayaran dengan beberapa langkah lintas service. Namun external API tetap harus idempotent: crash setelah side effect terjadi tetapi sebelum hasil dicatat dapat menyebabkan retry. Deterministic replay juga memerlukan urutan call konsisten, versioning workflow dan penanganan waktu/randomness melalui mekanisme framework.

**Ilustrasi tambahan.** Workflow berhenti setelah penyedia menyetujui pembayaran dan sebelum hasil tercatat lokal. Replay dapat memanggil aktivitas lagi. Gunakan identitas pembayaran stabil yang dihormati penyedia dan rekonsiliasi hasil yang belum pasti sebelum mengirim barang.

**Perspektif praktis:** Gunakan idempotency key stabil pada payment activity. Jangan menyamakan durable workflow dengan transaksi ACID lintas semua pihak; rencanakan reconciliation/compensation untuk kegagalan yang tidak dapat di-rollback.

### Event-Driven Architectures

**Isi buku (hlm. 189–191):** Sender mengirim event/message tanpa menunggu consumer menyelesaikan pekerjaan. Messaging mengurangi temporal coupling dan mendukung buffering, redelivery serta pengiriman ke beberapa penerima, tergantung jaminan broker.

**Ilustrasi tambahan.** Order dibuat ketika gudang sedang offline. Produsen dapat selesai setelah broker menerima event, lalu gudang memprosesnya saat pulih. Definisikan apakah status yang terlihat pengguna berarti “diterima” atau “selesai diproses gudang”.

#### Message brokers

Queue mendistribusikan pesan ke salah satu consumer dalam pola kerja bersama; topic mendistribusikan kepada subscriber terkait. Broker umumnya memperlakukan payload sebagai bytes; schema registry membantu validasi compatibility. Consumer yang menerbitkan ulang pesan perlu menjaga unknown fields. Delivery, ordering dan acknowledgment bergantung pada konfigurasi/implementasi.

**Ilustrasi tambahan.** Consumer memperbarui stok lalu mati sebelum mengakui pesan. Broker bisa mengirimnya lagi. Simpan ID event yang sudah diterapkan bersama perubahan stok dalam satu transaksi agar stok tidak berkurang dua kali.

#### Distributed actor frameworks

Actor mengisolasi state dan memproses satu pesan pada satu waktu; actor berkomunikasi melalui asynchronous messages. Distributed actor framework memperluas mekanisme ini antar-node. Location transparency lebih cocok karena model sudah mengakui kemungkinan pesan hilang, tetapi tidak menghilangkan delay atau kegagalan.

**Ilustrasi tambahan.** Aktor keranjang menerima pesan tambah barang. Jika aktor dipindahkan ke mesin lain, pengirim masih menggunakan identitas logis yang sama, tetapi pengiriman kini melewati jaringan. Tentukan aturan urutan, pengulangan, dan versi pesan sesuai jaminan framework.

**Perspektif praktis:** Untuk event consumer, uji duplicate delivery, restart setelah commit sebelum acknowledgment, perubahan schema, dan backlog. Jangan menjadikan event sebagai metode tersembunyi meminta transaksi synchronous yang membutuhkan jawaban langsung.

## Summary

**Isi buku (hlm. 191–192).** Representasi byte memengaruhi ukuran data sekaligus cara aplikasi berevolusi. Saat rolling upgrade, versi lama dan baru melayani permintaan bersamaan. Versi baru perlu membaca data lama, dan versi lama mungkin menerima data baru. Dengan kompatibilitas dua arah, tim dapat merilis sedikit demi sedikit dan mengembalikan versi ketika masalah muncul.

Format bawaan bahasa praktis tetapi mengikat pembaca pada ekosistem tertentu. Format teks seperti JSON, XML, dan CSV mudah dipertukarkan, dengan kesepakatan tambahan untuk tipe dan perubahan struktur. Format biner berbasis schema seperti Protocol Buffers dan Avro menyediakan aturan evolusi dan encoding ringkas. Membaca byte tersebut memerlukan decoder yang tepat.

Pada database, penulis dan pembaca dapat terpisah jauh dalam waktu. Pada layanan, klien dan server bergantian menjadi pengirim request dan respons. Pada sistem berbasis event, produsen serta penerima bertukar pesan melalui broker atau aktor. Menelusuri siapa menulis apa dan siapa yang masih harus membacanya membuat perubahan bertahap dapat direncanakan.

### Ilustrasi tambahan — Rollback berhasil, preferensi pengguna hilang

Versi 2 menambah field bahasa dan menulis nilai “ja”. Versi 1 masih melayani perubahan alamat. Anggap kedua versi memakai dokumen yang ditulis ulang seluruhnya.

| Langkah | Komponen | Yang terjadi |
|---|---|---|
| 1 | Penulis v2 | Menyimpan alamat lama dan bahasa “ja”. |
| 2 | Pembaca v1 | Memahami alamat dan melewati field bahasa. Pembacaan sukses. |
| 3 | Penulis v1 | Menyimpan alamat baru dari objek yang hanya memuat field yang dikenalnya. |
| 4 | Pembaca v2 | Menemukan bahasa hilang dan menampilkan nilai default. |

Uji kompatibilitas dua arah dengan data sungguhan dan tambahkan satu uji *round trip*, yakni data baru melewati perubahan oleh kode lama lalu dibaca lagi oleh kode baru. Bila penyimpanan mendukung pembaruan satu field, versi lama dapat mengganti alamat tanpa membangun ulang dokumen. Jika seluruh record harus ditulis ulang, pastikan lapisan yang mengubahnya benar-benar mempertahankan field tak dikenal.

### Key takeaways

- Uji forward dan backward compatibility secara terpisah.
- Tidak mengenali field baru tidak boleh otomatis berarti menghapusnya.
- Protobuf mengandalkan tag stabil; Avro menggunakan writer/reader schema.
- Network call tidak setara dengan local function.
- Durable execution tidak menggantikan idempotency external API.

### Active recall

1. Apa arah backward compatibility?
2. Mengapa kode lama yang melakukan read-modify-write berbahaya?
3. Mengapa tag Protobuf tidak boleh digunakan ulang?
4. Mengapa Avro memerlukan writer's schema?
5. Apa kebutuhan compatibility client lama terhadap server baru?
6. Mengapa workflow replay harus deterministic?
7. Apakah durable execution menjamin external payment tidak terulang?
8. Apa perbedaan pola queue dan topic?

### Jawaban singkat

1. Pembaca baru memahami data penulis lama.
2. Field tak dikenal bisa hilang saat record ditulis ulang.
3. Encoded data lama akan memperoleh arti berbeda.
4. Bytes tidak menyimpan identitas field; layout berasal dari schema penulis.
5. Request backward-compatible, response forward-compatible.
6. Riwayat replay harus berhubungan dengan urutan langkah sebelumnya.
7. Tidak tanpa idempotency atau mekanisme koordinasi yang tepat.
8. Queue membagi pekerjaan; topic menyebarkan pesan ke subscriber.

## References

Daftar pustaka akhir chapter tidak disalin; gunakan sumber asli untuk spesifikasi encoding, RPC, workflow engine dan actor model.
