---
title: "13. A Philosophy of Streaming Systems"
---

# 13. A Philosophy of Streaming Systems

Sumber: 13Designing Data-Intensive Applications.pdf. Rujukan di bawah memakai halaman cetak.

## Overview

Bagaimana beberapa layanan menghasilkan satu perilaku yang benar bagi pengguna?

**Konsep dari buku.** Database, indeks pencarian, aplikasi seluler, dan laporan dapat menampilkan fakta yang sama melalui bentuk berbeda. Pertanyaannya adalah jaminan yang tetap berlaku sepanjang perjalanan fakta itu. Jika pengguna melihat dua debit, keberhasilan setiap komponen menurut metriknya sendiri belum menjawab apakah sistem memenuhi janji bisnis.

## Data Integration

**Konsep dari buku (hlm. 539).** Data integration menghubungkan sistem yang masing-masing unggul untuk akses berbeda. Tentukan fakta otoritatif dan arah perubahan agar perbedaan antarsalinan dapat dijelaskan.

**Contoh.** Katalog memiliki harga resmi, indeks menyimpan harga untuk pencarian, dan aplikasi seluler menyimpan salinan sementara. Jika ketiganya berbeda, arah pembaruan harus diketahui. Tanpa sumber yang berwenang, job “sinkronisasi” dapat menyalin harga lama dari ponsel kembali ke katalog.

### Combining Specialized Tools by Deriving Data

**Konsep dari buku (hlm. 540).** Dari satu riwayat write, bangun index, cache atau warehouse melalui transformasi. Urutan yang konsisten penting saat beberapa jalur menghasilkan view dari fakta yang sama.

**Ilustrasi tambahan.** Produk diberi harga 80 lalu 90. Dua consumer yang membaca log terurut bisa mencapai harga akhir yang sama meski kecepatannya berbeda. Jika salah satu mengambil nilai “saat ini” dari layanan lain dalam proses replay, hasilnya juga bergantung pada waktu replay. Simpan versi input yang memengaruhi keputusan atau jelaskan mengapa hasil boleh berbeda.

### Batch and Stream Processing

**Konsep dari buku (hlm. 544).** Batch memudahkan perhitungan ulang sejarah, stream memperbarui hasil ketika input datang. Menyatukan definisi transformasi mengurangi perbedaan antara hasil historis dan hasil live.

**Contoh dari buku, disederhanakan.** Perubahan cara mengindeks nama memerlukan pembangunan ulang sejarah sekaligus penanganan perubahan baru. Batch dapat membangun indeks baru dari snapshot, lalu consumer mengejar perubahan sejak posisi snapshot. Dalam Lambda architecture, jalur batch dan jalur cepat yang diimplementasikan terpisah bisa memberikan jawaban berbeda. Satu definisi transformasi memudahkan pengujian kesetaraan sebelum beralih.

## Unbundling Databases

**Konsep dari buku (hlm. 546).** Fungsi database seperti index dan materialized view dapat tersebar di beberapa produk. Aplikasi lalu harus mempertahankan sebagian jaminan yang sebelumnya ditangani engine.

**Ilustrasi tambahan.** Database biasanya memperbarui tabel dan indeks internal melalui protokolnya sendiri. Jika indeks dipindah ke mesin pencari di luar database, implementasi aplikasi kini harus menjawab kapan indeks mutakhir, bagaimana membangunnya ulang, dan apa yang dilihat pengguna sementara itu.

### Composing Data Storage Technologies

**Konsep dari buku (hlm. 547).** Perubahan basis data menjadi input untuk storage lain melalui log atau CDC. Antarmuka komposisi perlu menjelaskan urutan, kemampuan replay, dan perilaku ketika consumer tertinggal.

**Contoh.** Menyimpan ulang semua dokumen ke indeks baru perlu kemampuan membaca kembali data sumber. Federated query menyatukan akses ketika query datang. Unbundling melalui log justru menyiapkan representasi sebelumnya ketika perubahan terjadi. Pilihan pertama memindahkan kerja ke jalur baca, pilihan kedua membutuhkan penyimpanan dan pengelolaan keterlambatan.

### Designing Applications Around Dataflow

**Konsep dari buku (hlm. 551).** Pisahkan command yang menerima keputusan pengguna dari aliran fakta yang menggerakkan derived data. Log memberi batas pemulihan tetapi menambah jarak waktu antara keputusan dan tampilan.

**Ilustrasi tambahan.** Perintah “batalkan pesanan” masih dapat ditolak jika pesanan sudah dikirim. Fakta “pesanan dibatalkan” mencatat keputusan yang sudah dibuat. Consumer dapat memakainya untuk menyusun riwayat. Saat membangun ulang riwayat, jangan otomatis mengirim lagi email pembatalan. Pembaruan data turunan dan tindakan yang dirasakan pengguna memerlukan perlakuan berbeda.

### Observing Derived State

**Konsep dari buku (hlm. 555).** Read dapat dilayani dari view yang dipelihara di server, cache atau bahkan client. Push mengurangi polling, tetapi disconnect memerlukan mekanisme mengejar pembaruan yang terlewat.

**Contoh dari buku.** Indeks pencarian adalah tempat jalur tulis dan jalur baca bertemu. Menulis dokumen menyiapkan posting list per kata. Membaca query menggabungkan daftar yang sudah tersedia. Titik pertemuan itu bisa bergeser lagi sampai perangkat pengguna. Client offline perlu melacak posisi atau versi terakhir agar sambungan yang pulih dapat mengejar perubahan yang terlewat.

![Titik temu jalur tulis dan jalur baca](visual/13-1.svg)

**Adaptasi Figure 13-1.** Titik temu jalur tulis dan jalur baca. Biaya tokenisasi dibayar ketika dokumen berubah, sehingga pembaca dapat langsung mencari daftar dokumen untuk kata tertentu.

## Aiming for Correctness

**Konsep dari buku (hlm. 561).** Correctness menyangkut hasil yang diamati end user sepanjang seluruh jalur. Komponen yang masing-masing andal masih dapat menghasilkan efek ganda pada batas antarkomponen.

**Ilustrasi tambahan.** Jika server berhasil melakukan debit lalu balasan hilang, transport yang andal pada permintaan berikutnya hanya memastikan permintaan itu tiba. Kebenaran yang dibutuhkan pengguna adalah “satu niat membayar menghasilkan satu debit”. Definisikan identitas niat tersebut sebelum memilih mekanisme retry.

### The End-to-End Argument for Databases

**Konsep dari buku (hlm. 562).** Retry setelah respons hilang dapat mengulang operasi meski transaksi pertama sukses. ID permintaan yang stabil dari client hingga pencatatan efek memungkinkan deduplikasi end-to-end.

**Contoh dari buku, diadaptasi.** Client memberikan request ID sebelum pengiriman pertama dan membawanya lagi saat mencoba ulang. Server perlu mengenali ID sampai ke tempat efek dicatat. Simpan hasil sebelumnya agar retry masih menerima bukti transaksi yang sama, bahkan setelah pembayaran lain mengubah saldo.

**Java · Ledger.** Jalankan dari direktori `java` dalam paket dengan JDK 17 atau lebih baru.

```sh
java Ledger.java
```

```java
import java.util.*;

class Ledger {
    record Receipt(long amount, long balanceAfter) {}
    private long balance = 100;
    private final Map<String, Receipt> receipts = new HashMap<>();

    synchronized Receipt debit(String id, long amount) {          // 1
        var prior = receipts.get(id);
        if (prior != null) {
            if (prior.amount() != amount)
                throw new IllegalArgumentException("ID dipakai untuk nilai berbeda");
            return prior;                                         // 2
        }
        if (amount <= 0 || amount > balance)
            throw new IllegalArgumentException("Nominal tidak valid");
        balance -= amount;
        var receipt = new Receipt(amount, balance);
        receipts.put(id, receipt);                                // 3
        return receipt;
    }
    public static void main(String[] args) {
        Ledger ledger = new Ledger();
        System.out.println(ledger.debit("P7", 30));
        System.out.println(ledger.debit("P8", 10));
        System.out.println(ledger.debit("P7", 30));               // 4
        System.out.println("Saldo sekarang " + ledger.balance);
    }
}
```

**Cara membaca kode**

1. Untuk satu objek dalam satu JVM, `synchronized` membuat dua panggilan tidak bisa memeriksa saldo lama secara bersamaan.
2. Cocokkan isi ketika ID sudah dikenal. Retry P7 mengembalikan receipt pertama. ID yang sama dengan nominal berbeda ditolak agar tidak diam-diam menukar arti permintaan.
3. Catat saldo setelah debit bersama receipt. Dalam contoh, keduanya hanya ada di memori. Layanan nyata membutuhkan transaksi durable untuk perubahan saldo dan catatan permintaan, serta batas unik ID yang berlaku di semua instance yang melayani rekening tersebut.
4. Setelah P7 dan P8, saldo nyata 60. Retry P7 mengembalikan saldo historis pada receipt, yaitu 70. Pengguna tetap memperoleh bukti untuk operasi yang sama dan debit kedua tidak terjadi.

**Keluaran**

```text
Receipt[amount=30, balanceAfter=70]
Receipt[amount=10, balanceAfter=60]
Receipt[amount=30, balanceAfter=70]
Saldo sekarang 60
```

### Enforcing Constraints

**Konsep dari buku (hlm. 566).** Constraint unik memerlukan satu keputusan otoritatif untuk key terkait. Merutekan semua klaim ke pemilik key dapat melokalkan koordinasi. Constraint yang melibatkan beberapa key lebih sulit dipisahkan.

**Contoh dari buku.** Dua pengguna memilih nama akun yang sama. Mengarahkan keduanya ke pemilik partisi nama memungkinkan satu keputusan berurutan mengenai siapa yang mendapat nama itu. Untuk transfer, batasnya lebih rumit. Rekening asal memeriksa dana, sedangkan rekening tujuan dan biaya bisa berada di shard lain. ID, urutan lokal, reservasi dan pengolahan ulang yang konsisten menjadi bagian dari protokol.

![Pemrosesan transfer lintas shard](visual/13-2.svg)

**Adaptasi Figure 13-2.** Pemrosesan transfer lintas shard. Dana direservasi pada sumber sebelum kejadian debit, kredit penerima, dan biaya diselesaikan. ID yang sama mengikuti seluruh cabang. Pengiriman ulang harus dikenali tiap pemroses dan perubahan lokal serta progresnya harus bisa dipulihkan. Ketiga tampilan saldo bisa mengejar pada saat berbeda.

### Timeliness and Integrity

**Konsep dari buku (hlm. 571).** Timeliness mengukur seberapa cepat state terbaru terlihat. Integrity mengukur apakah fakta dan invariant tetap benar. Dashboard yang terlambat dapat mengejar log, sedangkan debit ganda memerlukan koreksi.

**Ilustrasi tambahan.** Tiket terakhir dipesan dan status kursi di dashboard baru berubah lima detik kemudian. Itu persoalan kesegaran jika hanya satu penjualan sah. Dua pemesan yang masing-masing menerima konfirmasi final untuk kursi itu melanggar aturan penjualan. Sebagian proses bisnis mengizinkan reservasi sementara dan kompensasi. Teks di layar harus sesuai dengan janji yang benar-benar bisa dipenuhi.

### Trust, but Verify

**Konsep dari buku (hlm. 575).** Audit dan rekonsiliasi independen membandingkan hasil aktual dengan invariant. Riwayat yang dapat ditelusuri membantu menemukan sumber selisih, lalu memperbaiki projection atau mencatat kompensasi.

**Ilustrasi tambahan.** Cocokkan debit, kredit, dan biaya per transfer serta per mata uang. Jumlah global yang seimbang bisa menyembunyikan dua kesalahan yang kebetulan saling meniadakan. Audit independen memerlukan bukti asal dan jejak perubahan. Hash dapat membantu mendeteksi perubahan bukti, tetapi tidak membuktikan transaksi yang dicatat memang sah atau lengkap sejak awal.

## Summary

**Isi buku, hlm. 579–580.** Aplikasi sering membutuhkan beberapa alat penyimpanan yang saling melengkapi. Penetapan sumber otoritatif dan transformasi menuju data turunan memungkinkan indeks, ringkasan, model, serta view diperbarui tanpa memaksa semua komponen tersedia secara bersamaan. Riwayat yang dapat diulang juga memberi jalan untuk membangun struktur baru dan memulihkan hasil yang salah.

Pola ini menyerupai kerja internal database yang dipisahkan menjadi komponen. Aliran perubahan bahkan dapat diteruskan hingga perangkat pengguna agar antarmuka bereaksi terhadap perubahan dan mengejar pembaruan setelah offline. Kebenaran perlu dijaga sampai ke batas yang dialami pengguna. Request ID dari ujung ke ujung dan pemeriksaan constraint pada pemiliknya membantu menjaga integritas. Saat validasi berlangsung asinkron, produk harus memilih antara menunggu hasil atau mengizinkan tindakan sementara yang mungkin membutuhkan kompensasi.

Memisahkan integritas dari kesegaran mengurangi kebutuhan koordinasi pada sebagian rancangan. Audit tetap diperlukan untuk mendeteksi penyimpangan dan memeriksa bukti secara independen. Buku menutup dengan kaitan antara log kejadian, verifikasi, dan beberapa teknik yang juga dipakai dalam blockchain.

## Bedah kasus — Satu pembayaran, tiga tampilan yang harus dipercaya

**Penjelasan tambahan untuk hlm. 540–555 dan 561–579.** Setelah pelanggan membayar, aplikasi menulis ledger, memperbarui riwayat transaksi, dan mengirim notifikasi. Tiga call berurutan mudah dibaca dalam kode. Namun crash sesudah call pertama meninggalkan debit sah tanpa riwayat di layar. Jika client mengulang seluruh request, debit kedua dapat terjadi sebelum tampilan pertama menyusul.

| Tahap | Bukti yang dicatat |
|---|---|
| Client | Identitas niat pembayaran P. |
| Transaksi sumber | P dan fakta pembayaran dalam satu commit. |
| Consumer | Riwayat dan agregat mengikuti log. Pengirim notifikasi mencatat identitas efeknya sendiri. |

ID P harus merujuk pada *niat pembayaran*. Jika server membuat ID baru setiap kali client mengulang request, dua percobaan akan terlihat seperti dua pembayaran sah. Simpan ID bersama keputusan bisnis secara atomik. Ketika retry datang, cocokkan isi permintaannya dan kembalikan hasil sebelumnya untuk niat yang sama. Tentukan juga berapa lama bukti deduplikasi harus tersedia relatif terhadap masa retry.

**Memisahkan dua jenis keluhan.** Pelanggan berkata, “Saldo saya sudah berkurang tetapi riwayat masih kosong.” Periksa apakah projection tertinggal dari posisi commit P. Jika ya, dashboard dapat memberi tanda sedang diproses atau menunggu posisi tertentu. Keluhan “saya ditagih dua kali” memerlukan pemeriksaan ledger dan pihak pembayaran. Mengejar consumer lag tidak akan mengoreksi dua debit yang benar-benar tercatat. Keduanya tampak seperti ketidakkonsistenan UI, tetapi tindakan pemulihannya berbeda.

**Buktikan recovery tanpa menggandakan efek.** Bangun riwayat baru dari log ke tabel sementara. Bandingkan jumlah pembayaran unik dan total per mata uang terhadap sumber, lalu telusuri selisih memakai ID. Saat replay, jangan menghubungkan hasil rekonstruksi langsung ke pengirim notifikasi. Fakta historis dapat digunakan untuk membangun tampilan berkali-kali, sementara instruksi ke pihak eksternal memerlukan identitas dan aturan eksekusinya sendiri.

**Latihan keputusan.** Tim ingin semua projection selalu mutakhir sebelum API menjawab. Apa akibatnya saat layanan laporan berhenti? **Pembahasan.** Availability pembayaran kini bergantung pada layanan laporan. Jika kebutuhan pengguna hanya kepastian debit tunggal, berikan receipt dari ledger dan tetapkan target freshness terpisah bagi laporan. Jika keputusan berikutnya memang bergantung pada laporan mutakhir, validasi pada sumber otoritatif atau tunggu posisi yang diperlukan.


### Key takeaways

- Data integration menghubungkan sistem yang masing-masing unggul untuk akses berbeda.
- Read dapat dilayani dari view yang dipelihara di server, cache atau bahkan client.
- Audit dan rekonsiliasi independen membandingkan hasil aktual dengan invariant.

**Perspektif praktis.** Untuk notifikasi pembayaran, telusuri satu ID permintaan dari client ke debit dan notifikasi. Pisahkan pengukuran selisih saldo dari pengukuran keterlambatan notifikasi.

### Active recall

1. Mengapa retry memerlukan identitas end-to-end?
2. Apa beda lag dan pelanggaran integrity?

### Jawaban singkat

1. Agar percobaan ulang dikenali sebagai permintaan yang sama hingga tujuan.
2. Lag dapat hilang ketika sistem mengejar input, sedangkan pelanggaran integrity membutuhkan perbaikan.

## References

Daftar pustaka pada akhir PDF memuat rujukan asli untuk pendalaman.
