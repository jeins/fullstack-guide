export const productionIncidentConcepts = [
  {
    id: 'C20',
    title: 'Distributed Incident Debugging',
    category: 'SYSTEM DESIGN CORE',
    section: 'system-design-core',
    tag: 'production-incidents',
    shortDesc: 'Mengikuti request lintas microservice, menemukan critical path, dan membuktikan causal chain dari symptom sampai limiting resource.',
    detail: `Insiden terdistribusi harus diinvestigasi dari user impact menuju critical path, bukan dari komponen yang paling keras mengeluarkan alarm. Timeout di gateway, thread penuh, connection pool habis, consumer lag, dan DLQ bertambah dapat menjadi gejala dari bottleneck yang sama. Mulai dengan SLI perjalanan pengguna—rate, error, p95/p99, availability—pilih satu request gagal atau lambat, lalu ikuti jalurnya sampai waktu tunggu dominan dan resource yang membatasinya ditemukan.

Latency budget harus mengikuti struktur eksekusi. Untuk call serial, durasi kira-kira merupakan jumlah setiap hop ditambah queueing dan overhead. Untuk cabang parallel, critical path mendekati cabang terlama, bukan jumlah semua span; fan-out tetap memperbesar peluang tail latency karena request menunggu hasil yang diwajibkan. Deadline end-to-end harus dipropagasikan dan setiap downstream mendapat sisa budget, sehingga pekerjaan yang hasilnya sudah tidak berguna dapat dibatalkan. Timeout lokal yang berdiri sendiri mudah melampaui deadline caller.

OpenTelemetry trace context menghubungkan parent-child span melalui process, HTTP, dan messaging boundary; W3C traceparent membawa trace ID, parent span ID, dan flags. Correlation ID adalah identifier bisnis/operasional tambahan—misalnya orderId atau requestId—yang membantu pencarian log dan menghubungkan workflow asynchronous, tetapi bukan pengganti trace context karena tidak menyimpan parentage, timing, atau sampling decision. Gunakan metrics untuk mendeteksi pola, traces untuk menemukan critical path, dan structured logs untuk bukti event/detail; korelasikan ketiganya lewat resource attributes, trace_id/span_id, dan identifier domain yang aman.

Setelah menemukan service lambat, pecah elapsed time menjadi wait chain: ingress queue -> application thread/event loop -> connection-pool acquisition -> database lock/I/O/CPU -> query execution. Pool penuh bukan diagnosis akhir. Query lambat menahan connection lebih lama; antrean acquisition membesar; thread menunggu; in-flight work naik; latency serta retry meningkat. Menaikkan HikariCP maximumPoolSize tanpa mengukur kapasitas database dapat menambah concurrency, contention, context switching, dan membuat throughput justru turun.

Missing atau tidak cocoknya index dapat menjadi trigger, tetapi buktikan dengan query fingerprint, pg_stat activity, wait events, serta EXPLAIN; gunakan EXPLAIN ANALYZE hanya ketika efek eksekusinya aman. Sequential scan tidak otomatis salah—ia dapat optimal untuk tabel kecil atau predicate yang tidak selektif. Jika index memang mitigasi, validasi urutan kolom/predicate terhadap workload. CREATE INDEX CONCURRENTLY menjaga write tetap berjalan, tetapi melakukan lebih banyak pekerjaan, dapat menunggu transaksi lama, menambah CPU/I/O, berjalan lebih lama, dan dapat meninggalkan invalid index ketika gagal; jadwalkan, monitor, dan siapkan rollback/cleanup.

Causal narrative yang baik memisahkan tiga kelas. Root cause adalah kondisi yang memulai chain, misalnya query plan buruk. Contributing factors memperbesar probabilitas atau blast radius: deadline terlalu longgar, retry berlapis, queue tanpa batas, pool tidak terisolasi, atau migration guardrail lemah. Victims adalah komponen yang terdampak—gateway, order service, consumer, notification, dan DLQ—tanpa menjadi penyebab awal. Klasifikasi ini mencegah restart atau scale-out acak pada korban sambil trigger tetap aktif.`,
    springBoot: `Implementasi praktis untuk Java/Spring Boot:
- Instrumentasi Micrometer + OpenTelemetry pada HTTP client/server, Spring Kafka, executor, JDBC, dan HikariCP; propagasikan W3C trace context lewat HTTP serta Kafka headers.
- Log JSON dengan service.name, trace_id, span_id, correlation_id/order_id, route, status, duration, attempt, partition, dan offset; jangan masukkan token atau PII mentah.
- Ukur http.server duration/error, executor active/queue/rejected, Hikari active/idle/pending/acquire timeout, DB wait/query fingerprint, Kafka records-lag-max, rebalance, retry, dan DLQ growth.
- Terapkan satu end-to-end deadline dan turunkan per-hop timeout dari remaining budget; batalkan pekerjaan ketika caller deadline sudah habis.
- Pisahkan pool interactive dan background bila profilnya berbeda; size pool dari load test dan DB capacity, bukan jumlah HTTP thread. Batasi transaction scope agar connection tidak ditahan saat memanggil network.
- Runbook database: capture query fingerprint dan wait state -> EXPLAIN pada data/statistics representatif -> canary mitigasi -> monitor index-build progress/locks/I/O -> validasi plan serta latency -> rollback/cleanup bila gagal.`,
    comparison: `Trade-off dan keputusan utama:
- Symptom-first dashboard hopping cepat membuka banyak data, tetapi mudah mengejar korban; request-first tracing mempersempit critical path, tetapi sampling dan context propagation harus utuh.
- Correlation ID mudah dipakai lintas log/workflow; trace context memberi causal tree dan timing. Gunakan keduanya untuk tujuan berbeda, bukan saling menggantikan.
- Pool lebih besar mengurangi wait di aplikasi hanya jika database masih memiliki kapasitas; jika DB sudah jenuh, pool kecil/bounded menjadi admission control yang lebih sehat.
- CREATE INDEX biasa lebih cepat dan murah tetapi memblokir write; CONCURRENTLY menjaga write berjalan dengan durasi, resource usage, wait, dan failure state yang lebih kompleks.
- Metrics memberi pola agregat, traces memberi causal path, dan logs memberi detail event; tidak satu pun menggantikan dua lainnya.`,
    bestPractices: `Playbook investigation senior/principal:
- Nyatakan user journey, SLO breach, blast radius, perubahan terbaru, serta apakah sistem overload, partial failure, atau correctness incident.
- Ikuti alur metric alert -> exemplar/trace -> longest required span -> local wait chain -> database/broker evidence. Bandingkan request sehat dan gagal.
- Hitung critical path sesuai dependency graph: SUM untuk serial; MAX cabang wajib untuk parallel; tambahkan queueing/coordination overhead dan cek deadline propagation.
- Bangun causal graph dengan timestamp dan bukti. Labeli root cause, contributing factors, victims, serta unknown; korelasi waktu saja belum membuktikan sebab.
- Capture evidence sebelum perubahan menghapus state diagnostik, tetapi jangan menunda containment bila user impact terus membesar.
- Dalam interview, jelaskan asumsi, bukti yang dicari, hipotesis yang dieliminasi, dan stop condition setiap tindakan—bukan sekadar daftar dashboard.`,
    pitfalls: `Red flags:
- Menjumlahkan latency semua service walau cabang berjalan parallel, atau mengabaikan queue wait karena CPU terlihat rendah.
- Menganggap correlation ID sama dengan trace ID/trace context atau menaruh PII di baggage dan metric label.
- Menyebut gateway, Kafka, pool, thread, atau DLQ sebagai root cause hanya karena alarm muncul di sana.
- Langsung restart/scale service atau menaikkan thread/pool tanpa mengetahui limiter downstream.
- Menganggap setiap Seq Scan buruk atau menjalankan CREATE INDEX CONCURRENTLY tanpa menilai lock/resource/failure risk.
- Menulis postmortem dengan satu penyebab tunggal dan mengabaikan contributing factors serta victims.`,
    rule: 'Ikuti request sampai critical path dan wait chain terbukti; alarm menunjukkan lokasi dampak, bukan otomatis lokasi penyebab.',
    code: `Investigation path:
user SLO breach
  -> choose one failed/slow request
  -> trace critical path
       serial branches   ~= SUM
       parallel required ~= MAX + coordination overhead
  -> local wait chain
       queue -> thread -> pool -> DB/broker/dependency
  -> evidence
       metrics + spans + structured logs + query/partition state

Classify:
root cause          -> condition that starts the chain
contributing factor -> increases probability or blast radius
victim              -> suffers impact without initiating it`,
  },
  {
    id: 'C21',
    title: 'Cascading Failure Containment & Recovery',
    category: 'SYSTEM DESIGN CORE',
    section: 'system-design-core',
    tag: 'production-incidents',
    shortDesc: 'Menghentikan retry amplification dan backpressure, memperbaiki trigger secara aman, lalu drain backlog tanpa memicu insiden kedua.',
    detail: `Cascading failure adalah positive feedback loop: latency menaikkan jumlah in-flight work, resource tertahan lebih lama, timeout dan retry menambah load, lalu useful throughput turun. Trigger dapat kecil—query plan buruk, lock, dependency slowdown—tetapi long deadline, layered retry, unbounded queue, dan pool tanpa isolasi memperbesar blast radius. Tujuan pertama incident response bukan langsung membuat semua request berhasil; tujuan pertama adalah menghentikan amplification agar sistem memperoleh ruang untuk pulih.

Retry hanya benar untuk kegagalan transient dan operasi yang idempotent. Setiap attempt harus berada di dalam shared end-to-end deadline, memakai exponential backoff, jitter, maximum attempts, dan retry budget. Retry di banyak layer melipatgandakan traffic; pilih satu layer yang memahami semantics bisnis. Circuit breaker, bounded concurrency, load shedding, admission control, dan graceful degradation membatasi pekerjaan baru. Fail fast mengorbankan sebagian request secara eksplisit, sedangkan antrean panjang sering menghabiskan deadline sambil tetap memakai memory/thread.

Pada sisi asynchronous, Kafka consumer lag adalah sinyal backpressure berupa selisih posisi producer dan consumer; interpretasikan bersama input rate, processing rate, oldest-event age, error, partition skew, serta rebalance. Consumer lambat karena downstream jenuh tidak sembuh hanya dengan menambah instance jika jumlah partition, database, atau API tujuan adalah limiter. Processing yang melampaui max.poll.interval dapat memicu reassignment/rebalance dan duplicate work. Pause/reduce concurrency, retry topic dengan backoff, quarantine/DLQ, dan idempotent effect adalah mekanisme kontrol; DLQ adalah antrian operasional yang harus punya owner, reason, retention, dan prosedur replay.

Recovery harus berurutan. Pertama contain: batasi admission, nonaktifkan retry non-esensial, buka circuit, turunkan concurrency, atau degrade fitur. Kedua hilangkan trigger dengan perubahan reversible dan terukur. Ketiga verifikasi leading signals—query latency, pool wait, thread/queue saturation, retry rate—sebelum hanya mengandalkan penurunan 5xx. Keempat ramp traffic secara bertahap.

Backlog tidak hilang ketika dependency kembali sehat. Drain hanya ketika service rate stabil lebih tinggi dari arrival rate dan masih menyisakan headroom untuk traffic live. Replay bertahap per cohort/partition, checkpoint progress, deduplicate side effect, awasi poison message, dan hentikan drain bila dependency kembali jenuh. Recovery selesai ketika SLO pulih, lag dan oldest age turun konsisten, DLQ berhenti tumbuh, invalid artifacts dibersihkan, serta invariant bisnis direkonsiliasi—not merely ketika alert diam.

Post-incident prevention harus memperbaiki trigger sekaligus amplifier. Untuk kasus database, tambahkan migration verification dan performance/query-plan regression pada critical path. Untuk runtime, standarkan deadline/retry policy, bounded queue, overload test, dan bulkhead. Untuk Kafka, miliki dashboard lag/age/rebalance, ownership DLQ, serta replay drill. Game day harus menguji dependency slowdown dan recovery backlog, bukan hanya hard failure.`,
    springBoot: `Implementasi praktis untuk Java/Spring Boot:
- Gunakan Resilience4j timeout, bulkhead, circuit breaker, dan retry; tempatkan retry hanya pada layer yang mengetahui idempotency key serta remaining deadline.
- Bound Tomcat/executor queue dan concurrency. Pisahkan interactive traffic dari background/replay agar drain tidak merebut connection milik request pengguna.
- Ukur retry attempt/rate, circuit state, rejected work, active/queued thread, Hikari pending/acquire timeout, DB saturation, Kafka records-lag-max, oldest-event age, processing rate, rebalance, dan DLQ growth.
- Untuk Kafka, selaraskan max.poll.records dan max.poll.interval.ms dengan processing time; gunakan pause/resume atau worker pattern yang commit-nya tetap benar.
- Simpan event ID/idempotency key dan checkpoint replay. Rate-limit DLQ replay, mulai dari canary cohort, lalu naikkan hanya saat dependency headroom stabil.
- Sediakan feature flag atau operational control untuk mematikan optional fan-out, retry, dan background work tanpa deployment darurat.`,
    comparison: `Trade-off dan keputusan utama:
- Retry dapat menyembuhkan transient failure; ketika dependency overload, retry memperbesar positive feedback loop.
- Fail fast/load shedding mengurangi success rate sesaat; queue panjang membuat latency, memory, dan wasted work membesar.
- Menambah consumer membantu jika tersedia partition dan downstream capacity; mengurangi concurrency lebih aman saat dependency tujuan yang jenuh.
- Drain agresif memulihkan freshness cepat; drain terkontrol menjaga traffic live dan mengurangi risiko incident kedua.
- Circuit breaker menahan blast radius; threshold buruk dapat membuka terlalu cepat atau menutup sebelum dependency benar-benar stabil.
- Hotfix langsung dapat cepat; canary reversible memberi recovery lebih lambat tetapi evidence dan rollback yang lebih aman.`,
    bestPractices: `Playbook containment dan recovery:
- Tetapkan incident commander, user-impact metric, prioritas traffic, dan perubahan yang harus dibekukan selama mitigation.
- Hentikan amplification: retry storm, unbounded admission, optional fan-out, dan consumer concurrency yang menekan downstream.
- Pilih mitigasi paling reversible; canary perubahan dan pantau leading indicators sebelum ramp.
- Pertahankan live-traffic headroom saat drain. Hitung net drain rate = processing rate - arrival rate dan gunakan oldest age sebagai freshness signal.
- Replay idempotently dengan rate limit, checkpoint, poison-message quarantine, audit trail, serta stop condition otomatis.
- Reconcile duplicate, missing side effect, payment/inventory state, dan DLQ sebelum menyatakan recovered.
- Setelah insiden, tambahkan guardrail, overload test, migration/performance test, runbook, alert SLO+saturation, ownership, serta game day.
- Dalam interview, jawab dengan urutan: impact -> causal chain -> containment -> safe fix -> staged recovery -> reconciliation -> prevention.`,
    pitfalls: `Red flags:
- Semua error di-retry tanpa shared deadline, idempotency, backoff+jitter, attempt cap, dan retry budget.
- Restart atau scale-out dipakai sebagai ritual walau database/API downstream adalah limiting resource.
- Menambah connection pool atau consumer concurrency saat dependency sudah saturated.
- Menganggap Kafka sehat berarti pipeline sehat, atau menganggap lag selalu masalah broker.
- Replay seluruh DLQ/backlog sekaligus tanpa rate limit, dedup, checkpoint, dan headroom.
- Menutup insiden saat 5xx turun sementara lag, oldest-event age, duplicate effect, atau business inconsistency belum beres.
- Postmortem berhenti pada “human error” atau “missing index” tanpa memperbaiki amplifier dan guardrail.`,
    rule: 'Hentikan amplification sebelum memperbaiki trigger; drain backlog hanya dalam capacity envelope dan akhiri recovery setelah invariant bisnis terbukti pulih.',
    code: `Causal loop:
slow dependency -> longer resource occupancy -> more in-flight work
       ^                                      |
       |------- timeout + retry + queue <-----|

Safe recovery:
1. Contain: shed / circuit open / retry budget / reduce concurrency
2. Fix trigger: canary and reversible change
3. Verify: latency + waits + saturation + errors
4. Ramp: restore traffic gradually
5. Drain: processing rate > arrival rate, preserve headroom
6. Reconcile: duplicates + DLQ + missing effects + invariants
7. Prevent: tests + guardrails + runbook + game day`,
  },
];
