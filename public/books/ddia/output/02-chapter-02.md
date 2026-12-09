---
title: "2. Defining Nonfunctional Requirements"
---

# 2. Defining Nonfunctional Requirements

**Sumber:** 2(1).pdf, halaman cetak 33–63; materi utama 33–56. 

## Overview

**Isi buku:** Functional requirements menentukan apa yang dikerjakan aplikasi; nonfunctional requirements menentukan bagaimana kualitas layanan tersebut dipertahankan. Performance, reliability, scalability dan maintainability harus diukur dalam konteks workload nyata.

**Ilustrasi tambahan.** Tombol “tampilkan timeline” dapat lulus uji fungsi dengan sepuluh pengguna. Ulangi pengujian saat banyak pengguna membuka aplikasi bersamaan, satu worker mati, atau skema post berubah. Masing-masing percobaan menguji sifat yang berbeda.

## Case Study: Social Network Home Timelines

**Konsep dari buku (hlm. 34–36).** Home timeline menyatukan unggahan terbaru akun yang diikuti seorang pengguna. Setiap akun memiliki daftar pengikut berbeda, sehingga satu unggahan muncul pada banyak daftar pribadi. Sistem harus menentukan kapan pekerjaan penggabungan itu dilakukan.

**Ilustrasi tambahan.** Pada jejaring sosial dalam buku, pertanyaan desainnya adalah kapan menyusun daftar unggahan akun yang diikuti. Daftar bisa dirakit ketika dibuka atau dipersiapkan ketika seseorang mengunggah. Dua rancangan bisa menghasilkan isi layar yang sama dengan biaya yang sangat berbeda.

### Representing Users, Posts, and Follows

**Isi buku (hlm. 34–35):** Model relasional memisahkan users, posts dan follows; timeline dibentuk dengan mencari semua akun yang diikuti, mengambil post mereka, lalu mengurutkan hasil. Dengan asumsi 10 juta user online polling tiap 5 detik, terdapat 2 juta query/detik. Jika rata-rata mengikuti 200 akun, dibutuhkan sekitar 400 juta lookup post per detik. Jadi query sederhana secara logis belum tentu murah secara fisik.

**Contoh dari buku, diceritakan kembali.** Dalam perhitungan buku, sepuluh juta pengguna meminta timeline tiap lima detik. Itu berarti dua juta pembacaan timeline per detik. Tiap permintaan kemudian bercabang lagi mengikuti akun yang dibaca.

**Ilustrasi tambahan.** Jika Dina mengikuti Bima dan Cici, satu baris relasi untuk setiap pasangan cukup untuk mewakilinya. Saat Dina membuka aplikasi, sistem mengambil post Bima dan Cici, menggabungkannya, lalu memilih yang terbaru. Mengikuti akun baru mengubah himpunan sumber yang harus dibaca.

### Materializing and Updating Timelines

**Isi buku (hlm. 35–36):** Materialized timeline menyimpan hasil query yang dipersiapkan saat post dibuat. Fan-out menambah pekerjaan write tetapi membuat read murah; 5.800 post/detik × 200 follower berarti sekitar 1,16 juta update timeline/detik. Queue menyerap lonjakan, dengan konsekuensi freshness berkurang. Untuk akun selebriti, simpan post terpisah dan gabungkan saat read karena fan-out ekstrem mahal.

**Contoh dari buku, diceritakan kembali.** Buku memindahkan penggabungan dari saat membaca ke saat mengunggah. Ketika satu akun memiliki pengikut luar biasa banyak, satu unggahan saja menciptakan pekerjaan pengiriman yang timpang. Inilah alasan untuk mempertimbangkan strategi campuran.

**Ilustrasi tambahan.** Bima mengunggah P7. Worker menambahkan ID P7 ke daftar Dina dan pengikut lain. Jika antrean tertunda, P7 sudah ada di profil Bima sementara timeline Dina belum berubah. Ukur umur pekerjaan tertua untuk membedakan keterlambatan distribusi dari kehilangan data.

**Perspektif praktis:** Ukur jumlah follower dan distribusinya, bukan sekadar rata-rata. Hybrid fan-out-on-write dan fan-out-on-read dapat mengurangi biaya kasus ekstrem; monitor backlog dan umur event.

**Ilustrasi tambahan · Siapa yang membayar biaya fan-out?**

![Siapa yang membayar biaya fan-out?](visual/ch02-1.svg)

Jalur atas membayar biaya ketika post dibuat. Untuk akun dengan banyak pengikut, menggabungkan post saat dibaca menghindari jutaan penulisan sekaligus, tetapi menambah pekerjaan setiap pembaca.

## Describing Performance

**Isi buku (hlm. 37–38):** Throughput mengukur pekerjaan per satuan waktu; response time mengukur waktu dari request sampai jawaban. Ketika throughput mendekati kapasitas, queueing membuat response time meningkat tajam (Figure 2-3).

**When an Overloaded System Won’t Recover:** Retry storm dapat menghasilkan feedback loop: timeout menambah retry, lalu beban semakin besar. Metastable failure bahkan dapat bertahan setelah beban awal turun. Exponential backoff dengan jitter, circuit breaker, load shedding dan backpressure membantu mencegahnya.

**Ilustrasi tambahan.** Satu worker menyelesaikan 100 pekerjaan per detik, sementara 120 pekerjaan per detik datang selama sepuluh detik. Tanpa penolakan, sekitar 200 pekerjaan menumpuk meski setiap pekerjaan tetap memerlukan waktu proses yang sama. Pengguna mengalami tambahan waktu antre itu.

### Latency and Response Time

**Isi buku (hlm. 38–39):** Response time mencakup seluruh delay yang dialami client, termasuk service time, waktu antre dan perjalanan jaringan. Latency merujuk waktu request tidak sedang aktif diproses. Head-of-line blocking terjadi ketika request lambat menghambat request berikutnya; ukur dari client, bukan hanya durasi handler.

**Ilustrasi tambahan.** Permintaan menghabiskan 70 ms dalam antrean, 15 ms di handler, dan total 15 ms di perjalanan jaringan. Pengguna menunggu 100 ms. Memangkas handler menjadi 10 ms menghemat 5 ms, sedangkan antrean masih mendominasi.

### Average, Median, and Percentiles

**Isi buku (hlm. 40–41):** Mean berguna untuk memahami batas throughput, tetapi tidak menggambarkan pengalaman pengguna secara memadai. Median/p50 menunjukkan nilai tengah; p95, p99 dan p99.9 mengungkap tail latency. Figure 2-5 menggambarkan distribusi dengan outlier. Optimasi percentile ekstrem bisa mahal; target harus mengikuti kebutuhan bisnis.

**The User Impact of Response Times:** Buku mengingatkan bahwa studi korelasi latency dan conversion dapat bias akibat faktor lain, misalnya kualitas konten. Jangan menggeneralisasikan satu angka studi untuk semua produk.

**Ilustrasi tambahan.** Dari 100 permintaan terurut, 98 selesai dalam 20 ms dan dua perlu 1.000 ms. Dengan metode nearest rank, median dan p95 adalah 20 ms, tetapi p99 mencapai 1.000 ms. Rata-ratanya 39,6 ms, angka yang tidak dialami satu pun pengguna.

**Ilustrasi tambahan · Distribusi 100 waktu respons**

![Distribusi 100 waktu respons](visual/ch02-2.svg)

Urutkan 100 pengamatan. Posisi ke-95 masih berada pada kelompok cepat. Posisi ke-99 sudah berada di kelompok lambat. Contoh memakai definisi nearest rank.

**Contoh Java · [ResponsePercentiles.java](java/ResponsePercentiles.java)**

Dua request lambat ditempatkan di awal input, lalu data diurutkan. Nearest rank memilih posisi dengan pembulatan ke atas. Fungsi ini menerima sampel terurut yang tidak kosong dan percentile 1–100.

```java
import java.util.*;

class ResponsePercentiles {
    static long nearestRank(long[] sorted, int percentile) {
        int rank = (int) Math.ceil(sorted.length * (percentile / 100.0));
        return sorted[rank - 1];
    }
    public static void main(String[] args) {
        long[] times = new long[100];
        Arrays.fill(times, 20);
        times[0] = times[1] = 1000;
        Arrays.sort(times);
        for (int p : new int[]{50, 95, 99}) {
            System.out.printf("p%d = %d ms%n", p, nearestRank(times, p));
        }
    }
}
```

Dari folder `java/`, jalankan `java ResponsePercentiles.java` dengan JDK 17 atau lebih baru. Hasilnya terlihat di bawah.

```text
p50 = 20 ms
p95 = 20 ms
p99 = 1000 ms
```

### Use of Response Time Metrics

**Isi buku (hlm. 41–42):** Fan-out memperbesar peluang pengguna menunggu call terlambat. SLO mendefinisikan target layanan; SLA adalah kontrak yang dapat menetapkan akibat ketika target tidak dipenuhi. Computing Percentiles: histogram/sketch memungkinkan estimasi efisien; jangan merata-ratakan percentile dari beberapa node, gabungkan distribusi/histogram.

**Penjelasan tambahan:** Jika probabilitas call lambat 1% dan terdapat 20 call independen yang semuanya diperlukan, peluang minimal satu lambat adalah 1 − 0,99²⁰ ≈ 18,2%. Asumsi independensi belum tentu berlaku di production.

**Ilustrasi tambahan.** Untuk target 99% permintaan selesai dalam 200 ms, simpan jumlah permintaan yang memenuhi ambang dan jumlah total. Jika host A menangani 100 kali beban host B, keduanya harus berkontribusi sesuai volume permintaannya saat menghitung tingkat keberhasilan gabungan.

## Reliability and Fault Tolerance

**Isi buku (hlm. 43):** Reliability berarti layanan tetap memenuhi kebutuhan ketika masalah terjadi. Fault adalah gangguan komponen; failure terjadi ketika sistem keseluruhan tidak memenuhi SLO. Fault yang dapat ditoleransi bergantung pada batas sistem.

**Ilustrasi tambahan.** Satu salinan disk rusak. Jika pembacaan dialihkan dan pengguna tetap mendapat data yang dijanjikan, gangguan komponen berhasil ditoleransi. Jika sistem membalas sukses dengan data keliru, respons yang cepat itu sendiri sudah merupakan kegagalan layanan.

### Fault Tolerance

**Isi buku (hlm. 43–44):** Single point of failure (SPOF) membuat fault komponen berkembang menjadi failure sistem. Fault tolerance mempunyai batas jenis/jumlah fault; fault injection dan chaos engineering menguji mekanisme recovery. Pada timeline, worker pengganti harus melanjutkan delivery tanpa kehilangan atau menggandakan post. Gangguan keamanan tertentu perlu dicegah karena tidak dapat dibatalkan.

**Ilustrasi tambahan.** Matikan worker tepat setelah ia mengirim post, sebelum ia menandai pekerjaan selesai. Worker pengganti akan mengulang pekerjaan. Bila timeline menggunakan pasangan unik penerima dan ID post, pengulangan dapat menghasilkan tampilan yang sama tanpa entri ganda.

### Hardware and Software Faults

**Isi buku (hlm. 44–47):** Disk, RAM, CPU, power supply, jaringan, bahkan datacenter dapat gagal. Pada skala besar, fault menjadi kejadian rutin.

**Ilustrasi tambahan.** Disk pada satu mesin bisa rusak sendiri. Sebaliknya, input yang memicu bug parser yang sama bisa menjatuhkan semua replika secara berurutan. Tambahan replika melindungi dua kasus itu secara berbeda karena penyebab gangguannya berbeda.

#### Tolerating hardware faults through redundancy

Replica, RAID, power supply cadangan dan distribusi availability zone membantu. Redundancy efektif ketika fault tidak berkorelasi; satu rack atau zona dapat gagal bersamaan. Toleransi kehilangan node juga memungkinkan rolling upgrade tanpa menghentikan layanan.

**Ilustrasi tambahan.** Dua server pada satu sumber listrik dapat saling menggantikan ketika sebuah server mati. Saat sumber listrik bersama terputus, keduanya ikut mati. Pilih pemisahan fisik sesuai jenis kegagalan yang ingin ditoleransi.

#### Software faults

Bug identik dapat menjatuhkan seluruh replica sekaligus, sehingga redundancy bukan solusi universal. Resource exhaustion, dependency lambat, cascading failures dan asumsi tersembunyi perlu ditangani dengan testing, isolasi, recovery, monitoring serta pencegahan feedback loop.

**Ilustrasi tambahan.** Versi baru menghabiskan memori hanya ketika membaca post berukuran tertentu. Menjalankan versi yang sama di sepuluh node memperbanyak titik terdampak. Rilis bertahap dengan sampel trafik yang mewakili input tersebut memberi kesempatan mendeteksi masalah lebih awal.

### Humans and Reliability

**Isi buku (hlm. 47–49):** Human error merupakan gejala sistem sosial-teknis, bukan titik akhir investigasi. Rollback, gradual rollout, property testing, observability dan blameless postmortem membantu organisasi belajar. **How Important Is Reliability?** Data corruption atau sistem yang salah dapat merugikan manusia bahkan ketika layanan terlihat tersedia; contoh buku termasuk skandal Horizon. Prioritaskan reliability menurut konsekuensi failure.

**Ilustrasi tambahan.** Operator salah mengirim konfigurasi ke seluruh cluster. Dalam postmortem, telusuri mengapa pratinjau perubahan, pembatasan cakupan, dan rollback gagal melindunginya. Hasil yang dapat diuji adalah satu perubahan berikutnya hanya mengenai kelompok kecil sebelum diperluas.

**Perspektif praktis:** Saat insiden, pertanyakan mengapa perubahan berbahaya bisa lolos, apakah recovery teruji, dan apakah tekanan organisasi mendorong keputusan tersebut; jangan hanya menyalahkan operator.

## Scalability

**Isi buku (hlm. 49–50):** Scalability adalah kemampuan menghadapi bentuk pertumbuhan load tertentu, bukan label mutlak. Hindari premature optimization ketika produk masih mencari kebutuhan pengguna; ukur kapan batas desain tercapai.

**Ilustrasi tambahan.** Saat jumlah pembaca naik dua kali lipat, latensi naik dan database mendekati batas I/O. Menambah server aplikasi hanya membantu bila database masih mampu mengikuti. Ulangi pengukuran setelah setiap perubahan untuk mengetahui batas berikutnya.

### Understanding Load

**Isi buku (hlm. 50–51):** Load parameter dapat berupa request/detik, data/hari, concurrent users, read/write ratio, cache hit rate atau distribusi follower. Evaluasi dua arah: perubahan performance ketika resource tetap, dan resource tambahan untuk mempertahankan performance saat load naik. Linear scalability berarti dua kali resource memungkinkan dua kali load pada kualitas yang sama.

**Ilustrasi tambahan.** Dua jam masing-masing mencatat 1.000 post. Pada jam pertama semuanya berasal dari akun kecil, pada jam kedua satu post berasal dari akun dengan sejuta pengikut. Beban penulisan timeline dapat melonjak meski angka post per jam sama.

### Shared-Memory, Shared-Disk, and Shared-Nothing Architectures

**Isi buku (hlm. 51):**

| Arsitektur | Mekanisme | Trade-off |
|---|---|---|
| Shared-memory | Banyak core/thread dalam satu mesin | Sederhana, batas mesin dan contention |
| Shared-disk | Compute terpisah, storage bersama | Storage terpusat, biaya locking/koordinasi |
| Shared-nothing | Node memiliki resource sendiri | Skala horizontal dan isolasi fault, perlu sharding |
| Disaggregated cloud | Compute berbagi layanan storage dengan API khusus | Scaling lebih independen, bergantung jaringan |

**Ilustrasi tambahan.** Menambah core pada satu mesin memungkinkan pemakaian memori bersama. Menambah mesin dengan disk bersama memindahkan persaingan ke penyimpanan. Membagi pengguna antar-mesin dengan disk mandiri mengurangi persaingan itu, tetapi pencarian lintas pengguna kini perlu menggabungkan jawaban beberapa mesin.

### Principles for Scalability

**Isi buku (hlm. 52):** Pola workload menentukan desain; jumlah byte/detik sama tidak berarti kebutuhan sama. Pecah komponen agar dapat bekerja independen bila dibutuhkan, tetapi hindari kompleksitas sebelum ada bukti manfaat.

**Ilustrasi tambahan.** Membagi pekerjaan menurut ID pengguna memungkinkan timeline Dina dan Bima diproses terpisah. Satu akun dengan jutaan pengikut masih bisa membebani satu pembagian kerja. Ukur distribusi per bagian, lalu bagi pengiriman akun besar menjadi pekerjaan lebih kecil.

## Maintainability

**Isi buku (hlm. 52–53):** Biaya terbesar software sering muncul setelah development awal, ketika lingkungan dan kebutuhan berubah.

**Ilustrasi tambahan.** Bayangkan insinyur baru harus menambah aturan pemblokiran akun. Ia perlu menemukan lokasi aturan, mengujinya, dan memulihkan versi lama saat gagal. Biaya ketiga langkah itu memberi gambaran maintainability yang tidak terlihat dalam benchmark latensi.

### Operability: Making Life Easy for Operations

**Isi buku (hlm. 53–54):** Sistem harus mudah dipantau, dioperasikan dan dipulihkan. Automation, dokumentasi, predictable behavior dan visibilitas membantu operator menjaga layanan.

**Ilustrasi tambahan.** Ketika pengguna mengeluh post terlambat, tampilkan umur antrean, laju konsumsi worker, dan waktu pembaruan terakhir. Operator dapat membedakan worker berhenti dari lonjakan trafik, lalu memilih tindakan yang sesuai.

### Simplicity: Managing Complexity

**Isi buku (hlm. 54–55):** Accidental complexity berasal dari implementasi yang tidak esensial bagi masalah. Abstraksi yang tepat menyembunyikan detail tanpa menutup pemahaman penting; konsistensi pola mengurangi cognitive load.

**Ilustrasi tambahan.** Jika tiga endpoint masing-masing menafsirkan “post terlihat” dengan cara berbeda, satu perubahan privasi memerlukan tiga perbaikan. Satu abstraksi visibilitas dengan perilaku teruji mengurangi jumlah aturan yang harus diingat pengembang.

### Evolvability: Making Change Easy

**Isi buku (hlm. 55):** Perubahan kebutuhan tidak dapat dihindari. Struktur yang mudah dipahami dan diubah, testing serta batas tanggung jawab yang tepat membantu mengembangkan data system dalam jangka panjang.

**Ilustrasi tambahan.** Untuk mengganti format daftar post, buat pembaca memahami bentuk lama dan baru sebelum penulis mengirim bentuk baru. Urutan rilis ini memungkinkan perubahan bertahap sekaligus menjaga timeline tetap dapat dibuka.

**Perspektif praktis:** Tambahkan SLO, dashboard dan runbook pada definition of done. Usahakan interface yang stabil dan migration path sebelum mengganti datastore.

## Summary

**Isi buku (hlm. 56).** Kasus home timeline menunjukkan mengapa fitur yang mudah dijelaskan bisa sulit dioperasikan ketika jumlah pengguna dan hubungan membesar. Untuk membahas kinerja, nyatakan beban yang diberikan kepada sistem dan sebaran waktu respons yang dialami pemakai. Angka tersebut dapat menjadi dasar target layanan. Skalabilitas mempertanyakan bagaimana mempertahankan kinerja ketika beban bertambah. Salah satu caranya ialah memecah pekerjaan menjadi bagian yang dapat berjalan sendiri.

Reliability menuntut layanan tetap berfungsi ketika komponennya bermasalah. Redundansi dapat menolong saat perangkat rusak sendiri. Bug perangkat lunak lebih sulit dihadapi ketika penyebab yang sama mengenai banyak replika. Manusia juga merupakan bagian dari sistem. Postmortem tanpa menyalahkan individu membantu tim memperbaiki kondisi yang memungkinkan satu kesalahan berkembang menjadi insiden.

Maintainability mencakup kemudahan mengoperasikan layanan, memahami kompleksitasnya, dan mengubah fungsinya. Komponen dengan abstraksi yang dipahami tim membantu ketiganya.

### Ilustrasi tambahan — Timeline cepat yang diam-diam tertinggal

Worker mampu memperbarui 20.000 timeline per detik. Satu akun dengan sejuta pengikut membuat satu post. Bahkan jika worker hanya mengurus post ini, distribusinya memerlukan sedikitnya 50 detik. Endpoint timeline tetap bisa membalas dalam 30 ms karena ia membaca daftar yang sudah disiapkan.

| Yang diukur | Apa yang bisa disimpulkan |
|---|---|
| Waktu respons baca | Seberapa cepat pengguna mendapat daftar yang tersedia. |
| Umur post tertua yang belum dikirim | Seberapa jauh distribusi tertinggal. |
| Selisih waktu post dibuat hingga terlihat | Seberapa segar pengalaman yang sungguh diterima pengikut. |

Jika produk menjanjikan post penting terlihat dalam sepuluh detik, endpoint yang selalu cepat tetap bisa melanggar janji. Salah satu pilihan ialah menggabungkan post akun besar saat timeline dibuka. Uji biaya pembacaan tambahan itu pada jam sibuk, termasuk ketika banyak pengikut aktif bersamaan.

### Key takeaways

- Ukur p95/p99 dari sisi client beserta throughput dan error rate.
- Kenali skew, queueing dan retry amplification.
- Desain fault tolerance berdasarkan failure domain, termasuk fault berkorelasi.
- Optimasi arsitektur sesuai kebutuhan terukur; maintainability adalah investasi jangka panjang.

### Active recall

1. Mengapa fan-out-on-write mempercepat timeline?
2. Mengapa p99 tidak boleh dirata-ratakan?
3. Apa perbedaan fault dan failure?
4. Mengapa replica tidak selalu menoleransi bug software?
5. Apa dua metode menguji scalability?
6. Mengapa operability berbeda dari evolvability?

### Jawaban singkat

1. Pekerjaan query dipindahkan ke saat post dibuat.
2. Percentile bukan agregat aditif; gabungkan histogram.
3. Fault mengenai komponen, failure mengenai layanan keseluruhan.
4. Bug identik dapat terpicu pada semua replica.
5. Resource tetap dengan beban naik, atau kualitas tetap dengan resource naik.
6. Operability mempermudah operasi; evolvability mempermudah perubahan.

## References

Daftar referensi pada akhir chapter tidak disalin; gunakan rujukan asli untuk penelitian retry storm, percentile estimation, chaos engineering dan postmortem.
