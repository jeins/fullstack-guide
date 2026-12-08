export const deliveryAndRetrievalConcepts = [
  {
    id: 'C08',
    title: 'Content Delivery Networks',
    category: 'SYSTEM DESIGN CORE',
    section: 'system-design-core',
    tag: 'cdn',
    shortDesc: 'Mengurangi latency dan origin load melalui edge caching, request routing, dan cache policy yang benar.',
    detail: `CDN menyimpan static atau cacheable content di edge Point of Presence yang dekat dengan user. DNS/anycast mengarahkan client ke edge; edge mengembalikan cached response atau mengambilnya dari origin pada miss. Selain latency, CDN mengurangi bandwidth origin, menyerap traffic spike, membantu TLS termination, dan sering terintegrasi dengan WAF serta DDoS protection.

Static asset dengan content hash dapat diberi TTL panjang dan immutable. HTML/API response memerlukan policy lebih hati-hati: Cache-Control, ETag, Vary, authorization, query string, cookie, dan surrogate key menentukan cacheability. Origin shield atau tiered caching mengurangi miss serentak dari banyak edge. Signed URL/cookie melindungi private content.

Invalidation global tidak instan dan dapat mahal. Strategi yang lebih aman adalah versioned URL untuk asset serta stale-while-revalidate untuk content yang boleh sedikit lama. Principal architect juga memperhatikan cache poisoning, personalized response leakage, data residency, failover origin, dan observability hit/miss per region.`,
    springBoot: `Implementasi praktis:
- Backend menetapkan Cache-Control, ETag, Last-Modified, dan Vary secara konsisten.
- Static build memakai filename fingerprint agar immutable caching aman.
- Jangan melewatkan file besar melalui Spring Boot; gunakan object storage + CDN + signed URL.
- Gunakan CDN logs/metrics untuk hit ratio, origin latency, 4xx/5xx, egress, dan regional skew.
- Uji purge/version rollout serta origin failover.`,
    comparison: `Trade-off utama:
- Long TTL: hit ratio tinggi; perubahan lambat terlihat tanpa versioning.
- Purge/invalidation: URL tetap; propagasi dan biaya tidak selalu predictable.
- Public cache: efisien; tidak boleh mencampur personalized/security context.
- Signed URL: private delivery scalable; key rotation dan expiry perlu dikelola.
- Single CDN: sederhana; multi-CDN menambah resilience tetapi routing/operasi kompleks.`,
    bestPractices: `Best practices:
- Gunakan content-addressed/versioned URL untuk immutable asset.
- Pisahkan public, private, dan personalized cache policy.
- Lindungi origin dari direct access bila memungkinkan.
- Tambahkan origin shield dan request collapsing untuk hot miss.
- Ukur user latency dan origin offload, bukan hanya CDN hit ratio.`,
    pitfalls: `Red flags:
- Cache personalized response tanpa Vary/key yang benar.
- Mengandalkan purge sebagai deployment strategy utama.
- TTL terlalu pendek sehingga CDN hanya menjadi proxy mahal.
- Query parameter tidak dinormalisasi dan memecah cache key.
- CDN dianggap menggantikan origin capacity planning dan disaster recovery.`,
    rule: 'CDN efektif jika cache key, freshness, security, dan origin protection dirancang sebagai satu kontrak.',
    code: `Browser -> nearest CDN edge
           | HIT  -> response
           | MISS -> origin shield -> object storage/origin

Immutable asset:
Cache-Control: public, max-age=31536000, immutable
URL: /assets/app.a8f31c.js

Revalidatable content:
Cache-Control: public, max-age=60, stale-while-revalidate=300`,
  },
  {
    id: 'C09',
    title: 'API Design & Rate Management',
    category: 'SYSTEM DESIGN CORE',
    section: 'system-design-core',
    tag: 'api',
    shortDesc: 'Mendesain contract yang dapat berevolusi, efisien diakses, dan terlindungi oleh quota serta rate policy.',
    detail: `REST cocok untuk resource-oriented API, memanfaatkan HTTP semantics, caching, dan tooling yang matang. GraphQL cocok ketika client membutuhkan graph data dengan shape berbeda-beda, tetapi query cost, N+1, authorization per field, caching, dan schema governance harus dikelola. Pilihan dapat berbeda antara public API, internal API, dan Backend-for-Frontend.

Pagination offset sederhana namun melambat dan tidak stabil pada dataset yang sering berubah. Cursor/keyset pagination menggunakan sort key stabil dan lebih cocok untuk feed atau data besar. Filtering dan sorting harus dibatasi pada field yang di-index serta memiliki maximum page size. Versioning tidak selalu berarti /v2; perubahan additive biasanya backward compatible, sedangkan rename/removal atau semantic change memerlukan deprecation plan, telemetry consumer, dan migration window.

Rate limiting melindungi fairness, security, cost, dan dependency capacity. Token bucket mengizinkan burst dengan average rate; leaky bucket meratakan output; sliding window lebih fair tetapi lebih mahal; fixed window paling sederhana namun punya boundary burst. Policy perlu mempertimbangkan user, tenant, API key, endpoint cost, dan global vs regional limit.

API gateway dapat menjadi entry point untuk routing, authentication handoff, quota, request shaping, dan telemetry lintas service. Ia berguna ketika banyak API membutuhkan policy konsisten, tetapi bukan kewajiban untuk setiap arsitektur: monolith atau sedikit service dapat cukup dengan load balancer/reverse proxy. Hindari memindahkan business authorization dan orchestration kompleks ke gateway; sentralisasi policy tanpa redundancy, capacity isolation, dan configuration safety hanya menciptakan bottleneck serta blast radius baru.`,

    springBoot: `Implementasi praktis:
- Spring MVC/WebFlux untuk REST; Spring for GraphQL + DataLoader untuk GraphQL.
- Cursor harus opaque, signed bila perlu, dan berbasis deterministic ordering.
- Spring Cloud Gateway/Bucket4j/Redis dapat menerapkan distributed rate policy.
- Pisahkan edge gateway policy dari authorization domain; propagasikan identity yang terverifikasi dan trace context.
- Return 429 dengan Retry-After dan quota headers yang konsisten.
- Observasi top consumer, rejection rate, query cost, payload size, dan deprecated-version traffic.`,
    comparison: `Trade-off utama:
- REST: operasional sederhana dan cache-friendly; beberapa UI dapat over/under-fetch.
- GraphQL: flexible aggregation; cost control serta observability lebih kompleks.
- Offset pagination: mudah; buruk untuk deep page dan concurrent insert.
- Cursor pagination: stabil/efisien; random page jump dan implementation lebih sulit.
- Token bucket: burst-friendly; leaky bucket memberi output lebih halus.
- API gateway: policy edge konsisten; dependency, latency, dan blast radius tambahan.
- Version in path: eksplisit; version by header/media type lebih bersih tetapi kurang terlihat.`,
    bestPractices: `Best practices:
- Mulai dari consumer journey, resource/invariant, dan error contract.
- Batasi GraphQL depth, complexity, timeout, dan resolver fan-out.
- Pakai deterministic sort dengan tie-breaker unik untuk cursor pagination.
- Version hanya untuk breaking change dan publikasikan deprecation timeline.
- Rate limit berdasarkan cost/fairness, bukan satu angka global untuk semua endpoint.
- Buat gateway stateless/redundant, version-kan konfigurasi, dan canary-kan perubahan routing/policy.`,

    pitfalls: `Red flags:
- GraphQL dipilih hanya untuk menghindari mendesain API.
- Offset pagination tanpa maximum limit pada table besar.
- API version lama dihentikan tanpa usage telemetry dan migration support.
- Rate limit hanya per IP sehingga NAT/shared clients dihukum.
- Gateway memuat business logic atau menjadi single point of failure.
- Retry-after dan idempotency tidak dipikirkan bersama throttling.`,
    rule: 'API yang matang menjaga contract, query cost, evolusi, dan fairness sekaligus.',
    code: `Cursor query:
SELECT * FROM orders
WHERE (created_at, id) < (:createdAt, :id)
ORDER BY created_at DESC, id DESC
LIMIT 50;

Token bucket:
- capacity = burst allowance
- refill rate = sustainable rate
- consume weighted tokens per endpoint cost
- reject with 429 + Retry-After when empty`,
  },
  {
    id: 'C10',
    title: 'Search Systems',
    category: 'SYSTEM DESIGN CORE',
    section: 'system-design-core',
    tag: 'search',
    shortDesc: 'Membangun indexing pipeline, full-text retrieval, ranking, dan relevance feedback tanpa membebani source database.',
    detail: `Search engine membuat inverted index yang memetakan term ke document, lalu memakai analyzer untuk tokenization, normalization, stemming, synonym, dan language handling. Elasticsearch/OpenSearch atau Azure AI Search menyediakan distributed indexing, full-text query, filter, aggregation, dan ranking capabilities. Database LIKE query cukup untuk skala kecil, tetapi bukan pengganti search engine saat relevance, typo tolerance, faceting, dan volume meningkat.

Source database tetap authoritative; search index adalah derived read model. Perubahan dikirim lewat CDC/outbox/event pipeline, di-bulk index, lalu menjadi visible setelah refresh. Karena itu search biasanya eventually consistent. Sistem perlu menangani backfill, replay, reindex ke versioned index, alias swap, delete/tombstone, dan mapping evolution tanpa downtime.

Ranking klasik sering memakai BM25: term frequency, inverse document frequency, dan document length. Production ranking menggabungkan textual relevance dengan freshness, popularity, personalization, business rules, dan semantic/vector signal. Quality harus dinilai offline dengan labeled set seperti NDCG/MRR dan online lewat click/conversion experiment, sambil mencegah feedback loop.`,
    springBoot: `Implementasi praktis:
- Spring Boot menjadi query/indexing service; gunakan Elasticsearch/OpenSearch client atau Azure SDK.
- CDC/outbox lebih andal daripada dual write database + search.
- Pisahkan filter exact-match dari full-text scoring.
- Gunakan index alias/version untuk zero-downtime reindex.
- Monitor indexing lag, rejected bulk request, shard size, query p95/p99, zero-result rate, dan relevance metrics.`,
    comparison: `Trade-off utama:
- DB search: sederhana dan transactional; relevance serta scale terbatas.
- Full-text engine: retrieval/ranking kuat; index consistency dan operasi cluster bertambah.
- Lexical/BM25: explainable dan presisi term; semantic intent terbatas.
- Vector search: semantic recall baik; cost, freshness, filtering, dan explainability lebih sulit.
- Sync indexing: freshness tinggi; write path rapuh.
- Async indexing: resilient dan scalable; hasil baru tidak langsung terlihat.`,
    bestPractices: `Best practices:
- Definisikan search intent, fields, filters, freshness, dan quality metric.
- Gunakan versioned schema/index serta reproducible reindex pipeline.
- Buat analyzer sesuai bahasa/domain dan uji synonym dengan data nyata.
- Pisahkan candidate retrieval dari reranking bila kompleksitas bertambah.
- Sediakan fallback saat search cluster degraded dan jangan jadikan index source of truth.`,
    pitfalls: `Red flags:
- Dual write ke DB dan search tanpa recovery/replay.
- Satu giant index dengan shard count arbitrer.
- Ranking dinilai hanya dari latency, bukan relevance.
- Wildcard query bebas pada field besar tanpa guardrail.
- Vector search ditambahkan tanpa baseline lexical, evaluation set, atau cost model.`,
    rule: 'Search index adalah derived model: desain ingestion, freshness, relevance, dan rebuild sebelum memilih engine.',
    code: `Source DB -> Outbox/CDC -> Indexing pipeline -> Search index alias
                                      | failure -> retry/DLQ

Query:
text + filters -> candidate retrieval (BM25/vector)
               -> ranking/reranking
               -> top K + explanation/telemetry

Reindex: build index_v2 -> validate -> alias swap -> retire index_v1`,
  },
  {
    id: 'C16',
    title: 'Probabilistic Data & AI Retrieval',
    category: 'SYSTEM DESIGN CORE',
    section: 'system-design-core',
    tag: 'modern-systems',
    shortDesc: 'Memahami Bloom filter, embeddings, vector search, dan RAG sebagai komponen sistem—termasuk quality dan failure mode.',
    detail: `Bloom filter adalah probabilistic set membership structure. Ia dapat memastikan item tidak ada, atau mengatakan item mungkin ada dengan false-positive rate terukur; tidak menghasilkan false negative selama struktur digunakan sesuai desain. Database dapat menghindari disk lookup untuk key yang pasti tidak ada; crawler dapat menyaring URL yang kemungkinan sudah dilihat. Capacity dan false-positive target harus ditentukan di awal, dan deletion memerlukan counting Bloom filter atau struktur lain.

Embedding merepresentasikan teks, gambar, atau entitas sebagai vector sehingga kedekatan geometris mencerminkan kemiripan semantik. Approximate Nearest Neighbor index seperti HNSW mempercepat pencarian vector dengan trade-off recall, latency, memory, dan build/update cost. Hybrid search menggabungkan lexical/BM25 dan vector retrieval agar exact terms serta semantic intent sama-sama tertangani.

Retrieval-Augmented Generation (RAG) mengambil context eksternal sebelum LLM menjawab. Pipeline ingestion melakukan parsing, chunking, metadata, embedding, dan indexing; query path melakukan retrieval, filtering, optional reranking, prompt construction, lalu generation. RAG mengurangi ketergantungan pada pengetahuan model, tetapi tidak otomatis menghapus hallucination. Ukur retrieval recall, context precision, groundedness, answer correctness, latency, freshness, security filtering, dan cost.`,
    springBoot: `Implementasi praktis:
- Bloom filter cocok sebagai negative-check sebelum cache/database/object lookup mahal.
- Gunakan vector store/engine yang mendukung metadata filter dan lifecycle index.
- Version-kan embedding model, chunking strategy, dan index; perubahan memerlukan re-embedding.
- Terapkan authorization sebelum context diberikan ke model untuk mencegah cross-tenant leakage.
- Simpan provenance internal dan telemetry retrieval tanpa merekam data sensitif sembarangan.`,
    comparison: `Trade-off utama:
- Bloom filter: memory sangat efisien; false positive dan sizing harus diterima.
- Exact set: hasil presisi; memory/storage lookup lebih mahal.
- Lexical search: exact term kuat; semantic mismatch.
- Vector search: semantic recall; explainability, cost, dan freshness lebih sulit.
- RAG: knowledge dapat diperbarui; pipeline quality dan latency bertambah.`,
    bestPractices: `Best practices:
- Hitung Bloom filter dari expected cardinality dan target false-positive rate.
- Bangun evaluation set sebelum memilih embedding, chunk size, top-k, atau reranker.
- Pisahkan retrieval quality dari generation quality saat debugging.
- Filter tenant/permission di retrieval layer, bukan setelah jawaban dibuat.
- Sediakan fallback saat vector store/model unavailable dan kendalikan prompt injection dari dokumen.`,
    pitfalls: `Red flags:
- Menganggap Bloom filter selalu benar ketika menjawab “mungkin ada”.
- Vector database dipilih sebelum access pattern dan evaluation metric jelas.
- RAG disebut menyelesaikan hallucination secara otomatis.
- Re-embedding dilakukan in-place tanpa versioned index dan rollback.
- Dokumen tenant berbeda masuk ke context karena authorization terlambat.`,
    rule: 'Probabilistic structure menghemat resource dengan error terukur; AI retrieval hanya layak jika quality, security, freshness, dan cost dapat dievaluasi.',
    code: `Bloom filter:
key -> h1,h2,h3 -> bit array
any bit = 0  => definitely absent
all bits = 1 => possibly present

RAG ingestion: documents -> parse -> chunk -> embed -> vector index
RAG query: question -> hybrid retrieve -> rerank -> authorized context
                   -> LLM -> grounded answer + evidence`,
  },
  {
    id: 'C17',
    title: 'Object Storage & Data Integrity',
    category: 'SYSTEM DESIGN CORE',
    section: 'system-design-core',
    tag: 'storage',
    shortDesc: 'Menyimpan blob besar di object storage dengan metadata, upload flow, lifecycle, checksum, dan recovery yang terukur.',
    detail: `Object storage cocok untuk image, video, document, backup, dan artifact yang diakses sebagai object utuh melalui key—bukan untuk query relasional atau update byte kecil berfrekuensi tinggi. Database biasanya menyimpan metadata bisnis, ownership, status, serta object key; payload berada di object storage. Pemisahan ini mengurangi beban database, tetapi menciptakan consistency boundary antara metadata dan object yang harus direkonsiliasi.

Client dapat upload/download langsung memakai short-lived presigned URL agar file besar tidak melewati application server. Service tetap mengotorisasi intent, membatasi ukuran/type, membuat upload session, lalu memfinalisasi metadata setelah object tervalidasi. Multipart upload membantu file besar dan resume, tetapi part yang ditinggalkan perlu lifecycle cleanup. CDN cocok untuk delivery object public/cacheable; private object memerlukan signed URL/cookie serta cache policy yang tidak membocorkan tenant.

Checksum mendeteksi corruption selama transfer atau penyimpanan; checksum bukan bukti authenticity kecuali dilindungi dengan MAC/signature dan key yang benar. Pilih algorithm berdasarkan threat model: CRC cepat untuk accidental corruption, sedangkan SHA-256 lebih tepat ketika collision resistance relevan. ETag provider tidak selalu merupakan hash isi—terutama pada multipart upload atau encryption—jadi jangan mengasumsikannya sebagai checksum universal. Versioning, retention/object lock, replication, backup catalog, dan restore drill menyelesaikan risiko yang berbeda; replication saja bukan backup karena deletion atau corruption dapat ikut tersalin.`,
    springBoot: `Implementasi praktis:
- Spring Boot membuat upload intent dan presigned URL; client mengirim payload langsung ke S3/GCS/Azure Blob.
- Simpan object key opaque, owner, content type, expected size/checksum, status, dan version pada database.
- Finalization worker melakukan HEAD/metadata check, checksum atau malware validation sesuai risiko, lalu mengubah status menjadi READY.
- Lifecycle rule membersihkan abandoned multipart upload, orphan object, dan memindahkan object dingin ke storage tier yang sesuai.
- Monitor upload success, checksum mismatch, orphan rate, storage growth, egress cost, 4xx/5xx, dan restore success.`,
    comparison: `Trade-off utama:
- Object storage: durability, capacity, dan biaya blob baik; query/update granular serta transaction dengan database terbatas.
- Blob di database: satu transaction/backup boundary; ukuran database, WAL, replication, dan query performance dapat memburuk.
- Proxy upload via service: kontrol terpusat; bandwidth, memory, dan scaling service terpakai.
- Direct presigned upload: data path scalable; finalization, expiry, dan orphan cleanup lebih kompleks.
- CRC: cepat untuk corruption accidental; bukan pilihan untuk adversarial integrity.
- Cryptographic hash: collision resistance lebih kuat; tetap tidak membuktikan pengirim tanpa MAC/signature.`,
    bestPractices: `Best practices:
- Pisahkan metadata authoritative dari blob dan definisikan state machine PENDING -> READY -> DELETING.
- Gunakan key acak/opaque; jangan percaya filename atau content type dari client.
- Batasi ukuran, MIME yang diizinkan, expiry, method, dan scope presigned operation.
- Verifikasi checksum end-to-end dan simpan algorithm beserta nilainya, bukan hash tanpa konteks.
- Uji restore, legal retention, key rotation, regional failure, dan reconciliation orphan secara berkala.`,
    pitfalls: `Red flags:
- Semua file selalu disimpan di database atau selalu di object storage tanpa melihat access pattern dan transaction boundary.
- Application server menjadi proxy file besar tanpa alasan keamanan/transformasi yang jelas.
- Menganggap ETag selalu MD5 atau checksum berarti file pasti autentik.
- Bucket private berubah public karena policy longgar; tenant tidak masuk authorization check.
- Replication/versioning disebut backup tanpa restore test dan protection dari destructive credential.`,
    rule: 'Pisahkan blob dari metadata bila access pattern mendukungnya; integritas, authorization, lifecycle, dan reconciliation tetap harus end-to-end.',
    code: `Upload state machine:
Client -> API: request upload intent
API -> DB: PENDING(key, size, checksum, owner)
API -> Client: short-lived presigned URL
Client -> Object Storage: multipart upload + checksum
Finalize worker: verify metadata/integrity -> DB: READY

Recovery:
- PENDING expired -> abort multipart + delete orphan
- DB row without object -> mark failed / request re-upload
- object without DB row -> quarantine, then lifecycle cleanup`,
  },
  {
    id: 'C19',
    title: 'Graph & Geospatial Access Patterns',
    category: 'SYSTEM DESIGN CORE',
    section: 'system-design-core',
    tag: 'specialized-data',
    shortDesc: 'Memilih graph model dan spatial index ketika traversal relasi atau pencarian lokasi benar-benar menjadi access pattern dominan.',
    detail: `Graph database memodelkan entity sebagai node dan hubungan sebagai edge, sering dengan property pada keduanya. Ia bernilai ketika pertanyaan utamanya adalah traversal multi-hop, path, neighborhood, dependency impact, fraud ring, atau recommendation graph. Namun relasi tidak otomatis membutuhkan graph database: foreign key, adjacency table, recursive CTE, atau precomputed relation di relational database sering cukup untuk depth terbatas dan skala moderat.

Biaya traversal bergantung pada branching factor, depth, selectivity, dan supernode. Query tanpa bound dapat meledak walau setiap hop cepat. Graph store juga tidak menghapus kebutuhan schema discipline, index untuk menemukan starting node, constraint, partitioning, dan consistency design. Pada sistem besar, graph dapat menjadi derived model sementara transaksi utama tetap berada di relational source of truth.

Geospatial query seperti nearby, within radius, contains, dan intersects membutuhkan spatial index. Geohash/S2/H3 mengubah lokasi menjadi hierarchical cell dan cocok untuk partitioning, coarse candidate search, serta aggregation. R-tree/GiST mengindeks bounding box dan kemudian melakukan exact geometry check; hasil candidate bukan selalu hasil akhir. Quadtree berguna untuk subdivisi ruang adaptif. Pilihan dipengaruhi distribusi titik, precision, bentuk geometry, update rate, query radius, pole/dateline behavior, serta kemampuan engine seperti PostGIS.`,
    springBoot: `Implementasi praktis:
- Mulai dengan PostgreSQL adjacency table/recursive CTE atau PostGIS sebelum menambah datastore khusus.
- Gunakan Neo4j/managed graph engine ketika variable-depth traversal dan graph algorithm menjadi workload inti yang terukur.
- Untuk nearby query, gunakan ST_DWithin atau spatial predicate yang dapat memakai index, lalu exact distance/filter.
- Simpan coordinate reference system (CRS), unit, precision, dan boundary semantics secara eksplisit.
- Monitor traversal depth/fan-out, supernode latency, rows/candidates examined, spatial index hit, false candidates, dan freshness derived graph.`,
    comparison: `Trade-off utama:
- Relational adjacency: transaction dan operasi familiar; traversal dalam/berubah-ubah lebih sulit dioptimalkan.
- Graph database: relationship traversal ekspresif; datastore, operasi, dan consistency boundary bertambah.
- Geohash/cell index: partition/fan-out mudah; cell boundary dapat memerlukan neighbor expansion dan exact filter.
- R-tree/GiST: geometry/range query kuat; index memakai bounding box sehingga perlu refinement.
- Precomputed neighborhood/path: read cepat; write amplification dan freshness lag.`,
    bestPractices: `Best practices:
- Tulis traversal atau spatial query dominan beserta depth/radius dan cardinality sebelum memilih engine.
- Batasi depth, path count, timeout, dan result size; perlakukan supernode sebagai hotspot.
- Mulai dari candidate generation murah lalu lakukan exact predicate/distance.
- Gunakan versioned rebuild/CDC bila graph atau spatial read model berasal dari source lain.
- Uji distribusi dunia nyata, termasuk dense city, sparse area, boundary cell, dateline, dan pole.`,
    pitfalls: `Red flags:
- Memilih graph database hanya karena domain mempunyai hubungan.
- Variable-length traversal tanpa bound atau query dimulai dari node yang tidak selective.
- Menganggap geohash prefix selalu sama dengan exact radius atau polygon containment.
- Menyimpan latitude/longitude tanpa CRS/unit dan menghitung jarak Euclidean secara naif.
- Derived graph menerima dual write tanpa replay, reconciliation, atau freshness SLO.`,
    rule: 'Gunakan specialized index ketika query dominan membutuhkannya; tetap ukur candidate set, exactness, freshness, dan biaya operasional.',
    code: `Graph decision:
bounded joins, strong transactions -> relational adjacency
deep/variable traversal dominates -> graph read model/store

Spatial two-stage query:
location/radius -> spatial index or cells -> candidate IDs
                -> exact distance/polygon predicate -> ranked result

PostGIS example:
WHERE ST_DWithin(place.geom, :point, :radiusMeters)`,
  },
];
