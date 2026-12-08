export const springSecurityConcepts = [
  {
    id: 'S01',
    title: 'Spring Security Architecture',
    category: 'SECURITY',
    section: 'security',
    tag: 'spring-security',
    shortDesc: 'Memahami filter chain, authentication pipeline, SecurityContext, dan authorization boundary pada Spring Boot 3.',
    detail: `Spring Security bekerja terutama sebagai rangkaian Servlet Filter sebelum request mencapai controller. DelegatingFilterProxy menjembatani Servlet container dengan bean Spring bernama springSecurityFilterChain, sedangkan FilterChainProxy memilih SecurityFilterChain yang cocok untuk request. Pada Spring Boot 3 dan Spring Security 6, konfigurasi modern memakai bean SecurityFilterChain; WebSecurityConfigurerAdapter, XML intercept-url, dan javax.servlet dari banyak tutorial lama sudah bukan baseline yang tepat.

Authentication dan authorization adalah dua tahap berbeda. AuthenticationFilter atau filter spesifik seperti UsernamePasswordAuthenticationFilter membentuk Authentication request, lalu AuthenticationManager meneruskannya ke AuthenticationProvider yang sesuai. Provider dapat memakai UserDetailsService + PasswordEncoder, JwtDecoder, opaque-token introspection, LDAP, atau mekanisme lain. Jika berhasil, Authentication yang sudah terverifikasi disimpan dalam SecurityContext untuk request tersebut.

Authorization terjadi setelah identitas tersedia. Request-level rule melindungi endpoint berdasarkan path dan HTTP method; method security seperti @PreAuthorize melindungi operasi bisnis yang bisa dipanggil dari lebih dari satu entry point. Engineer senior tidak menganggap controller sebagai satu-satunya security boundary: rule kepemilikan resource, tenant, scope, dan business permission sebaiknya dekat dengan service/domain boundary.

Urutan filter dan matcher bersifat penting. Rule yang spesifik harus dinyatakan dengan sadar dan konfigurasi harus ditutup dengan denyAll agar endpoint baru tidak terbuka tanpa sengaja. Custom filter hanya ditambahkan jika concern tersebut benar-benar berada di HTTP security boundary—misalnya correlation untuk audit atau autentikasi proprietary—dan posisinya harus eksplisit terhadap filter bawaan.`,
    springBoot: `Baseline modern Spring Boot 3 / Spring Security 6:
- Definisikan SecurityFilterChain sebagai bean; gunakan authorizeHttpRequests dan requestMatchers.
- Aktifkan method security dengan @EnableMethodSecurity, lalu gunakan @PreAuthorize untuk rule berbasis permission, ownership, atau tenant.
- Untuk bearer token, gunakan oauth2ResourceServer().jwt() atau opaqueToken(); jangan membuat parser JWT sendiri.
- Gunakan AuthenticationEntryPoint untuk response 401 dan AccessDeniedHandler untuk 403 yang konsisten.
- Jika menambah custom filter, turunkan dari OncePerRequestFilter dan tempatkan dengan addFilterBefore/addFilterAfter secara eksplisit.
- Pahami bahwa SecurityContext biasanya terkait execution context. Pada @Async, scheduler, atau eksekusi lintas thread, propagasi identity harus disengaja dan tidak boleh mengandalkan ThreadLocal secara naif.

Komponen yang perlu bisa dijelaskan saat interview:
- DelegatingFilterProxy -> FilterChainProxy -> SecurityFilterChain.
- AuthenticationManager -> AuthenticationProvider -> identity source.
- SecurityContextHolder -> Authentication -> principal/authorities.
- AuthorizationManager untuk request/method authorization.
- Perbedaan role, authority, OAuth scope, dan domain permission.`,
    comparison: `Perbandingan boundary:
- Request authorization
  - Bagus untuk public/private route, HTTP method, dan coarse-grained scope.
  - Tidak cukup untuk ownership, tenant isolation, atau rule yang juga dipakai job/message consumer.

- Method authorization
  - Dekat dengan operasi bisnis dan tetap berlaku ketika service dipanggil dari entry point lain.
  - Proxy/AOP boundary harus dipahami; self-invocation dan test yang salah bisa memberi rasa aman palsu.

- Custom filter vs built-in support
  - Built-in OAuth2 Resource Server menangani validasi token dan error semantics dengan matang.
  - Custom filter memberi fleksibilitas, tetapi menambah risiko salah urutan, double execution, context leak, dan parsing security protocol yang rapuh.

- Stateful session vs stateless bearer token
  - Session cocok untuk browser/server-rendered app, mudah direvoke, tetapi butuh proteksi CSRF dan strategi session scaling.
  - Bearer token cocok untuk API dan service boundary, tetapi revocation, key rotation, claim staleness, dan token replay perlu dipikirkan.`,
    bestPractices: `Best practices level senior:
- Mulai dari deny-by-default dan buat allow-list endpoint publik sekecil mungkin.
- Pisahkan authentication mechanism dari authorization policy; token valid belum berarti boleh mengakses resource.
- Gunakan permission/domain rule, bukan ledakan role generik yang sulit diaudit.
- Kembalikan 401 untuk belum/tidak valid terautentikasi dan 403 untuk identity valid tanpa izin.
- Pastikan rule URL lebih spesifik dievaluasi sebelum rule umum, lalu tutup dengan anyRequest().denyAll().
- Uji security boundary dengan MockMvc/WebTestClient, termasuk anonymous, wrong role/scope, ownership lain, dan happy path.
- Catat keputusan akses penting dengan subject, action, resource, tenant, outcome, dan correlation ID—tanpa token atau credential.
- Saat membuat lebih dari satu SecurityFilterChain, beri @Order eksplisit dan pastikan tidak ada request matcher yang jatuh ke chain yang salah.`,
    pitfalls: `Pitfalls / red flags:
- Masih merekomendasikan WebSecurityConfigurerAdapter atau konfigurasi XML sebagai default Spring Boot modern.
- Menonaktifkan CSRF dan CORS tanpa bisa menjelaskan browser threat model.
- Mempercayai role dari request body/header buatan client.
- Menulis custom JWT filter padahal resource-server support sudah memenuhi kebutuhan.
- Menganggap menyembunyikan tombol di frontend sebagai authorization.
- Menaruh semua rule di URL dan lupa object-level authorization/IDOR.
- Salah menempatkan custom filter sehingga berjalan sebelum context tersedia atau berkali-kali pada dispatch berbeda.
- Tidak menguji negative path dan hanya membuktikan user admin bisa masuk.`,
    rule: 'Bangun security boundary berlapis: autentikasi di filter chain, coarse authorization di HTTP layer, dan domain authorization di service—selalu deny by default.',
    code: `@Configuration
@EnableMethodSecurity
class SecurityConfig {

  @Bean
  SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {
    return http
      .securityMatcher("/api/**")
      .sessionManagement(s -> s.sessionCreationPolicy(STATELESS))
      .csrf(csrf -> csrf.disable()) // valid hanya untuk bearer-token API tanpa cookie auth
      .authorizeHttpRequests(auth -> auth
        .requestMatchers(HttpMethod.GET, "/api/catalog/**").permitAll()
        .requestMatchers("/api/admin/**").hasRole("ADMIN")
        .anyRequest().authenticated())
      .oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))
      .build();
  }
}

@PreAuthorize("hasAuthority('order:read') and @orderAccess.canRead(#orderId, authentication)")
OrderResponse findOrder(UUID orderId) { ... }`,
  },
  {
    id: 'S02',
    title: 'Spring Security Production Hardening',
    category: 'SECURITY',
    section: 'security',
    tag: 'secure-backend',
    shortDesc: 'Password, CSRF/CORS, session/JWT, security headers, testing, audit, dan respons insiden untuk backend produksi.',
    detail: `Konfigurasi yang berhasil login belum otomatis aman untuk produksi. Hardening dimulai dari threat model: siapa client-nya, apakah browser mengirim cookie otomatis, di mana trust boundary berada, data apa yang sensitif, dan serangan apa yang paling realistis. Dari sana barulah dipilih session cookie, OAuth2/OIDC, JWT resource server, mTLS, atau kombinasinya.

Password harus di-hash dengan adaptive one-way function, bukan dienkripsi atau di-hash cepat seperti SHA-256. Spring Security menyediakan PasswordEncoder dan DelegatingPasswordEncoder agar format hash membawa algorithm identifier serta memungkinkan migrasi bertahap. BCrypt, PBKDF2, SCrypt, atau Argon2 dipilih dengan work factor yang diuji terhadap kapasitas dan target latency. Salt ditangani encoder; pepper bila digunakan harus berada di secret manager, bukan database yang sama.

CSRF dan CORS menyelesaikan problem berbeda. CSRF melindungi aksi state-changing ketika browser otomatis mengirim credential seperti cookie. CORS adalah policy browser tentang origin mana yang boleh membaca response; CORS bukan authentication dan bukan perlindungan server-to-server. Stateless API yang hanya menerima bearer token dari Authorization header dapat memiliki analisis CSRF berbeda, tetapi menonaktifkannya tetap harus berdasarkan cara credential dikirim, bukan karena endpoint memakai JSON.

Produksi juga membutuhkan cookie flags, session fixation protection, timeout, logout/revocation, key rotation, claim validation, security headers, rate limit pada login/reset, serta observability. Authentication failure spike, access-denied anomaly, token validation error, dan perubahan policy harus bisa dideteksi tanpa mencatat password, raw token, session ID, atau data sensitif.`,
    springBoot: `Checklist implementasi:
- Password: PasswordEncoderFactories.createDelegatingPasswordEncoder(); lakukan upgradeEncoding saat work factor/algorithm berubah.
- Cookie session: Secure, HttpOnly, SameSite sesuai flow; rotate session ID setelah login dan batasi concurrent session bila diperlukan.
- CSRF: gunakan token untuk cookie-authenticated browser flow; abaikan endpoint tertentu hanya dengan alasan yang teruji.
- CORS: allow-list origin, method, dan header secara sempit; hindari wildcard bersama credentials.
- JWT: validasi signature, issuer, audience, expiry/not-before, algorithm allow-list, dan mapping scope/authority.
- Key rotation: gunakan JWK set dengan cache/refresh yang aman; siapkan overlap key dan failure behavior.
- Headers: pertahankan default Spring Security dan tambahkan CSP/HSTS sesuai deployment setelah diuji.
- Brute force: rate limit, progressive delay, monitoring, dan recovery flow yang tidak membocorkan apakah account terdaftar.
- Tests: spring-security-test dengan @WithMockUser, jwt(), csrf(), serta integration test terhadap policy nyata.
- Supply chain: update dependency, audit CVE, dan jangan log credential pada exception atau debug filter.`,
    comparison: `Pilihan penting:
- BCrypt vs Argon2
  - BCrypt matang dan mudah dioperasikan; batas input dan work factor perlu dipahami.
  - Argon2 memory-hard dan kuat terhadap hardware paralel, tetapi tuning memory/CPU serta dukungan runtime perlu diuji.

- JWT validation lokal vs opaque-token introspection
  - JWT mengurangi network hop dan scale baik, tetapi revocation/claim freshness lebih sulit.
  - Introspection memberi kontrol terpusat dan revocation cepat, tetapi auth server menjadi dependency runtime.

- CSRF token vs SameSite saja
  - SameSite membantu mengurangi cross-site cookie send, tetapi bukan pengganti universal untuk CSRF token di semua flow/browser.
  - Token memberi binding request yang lebih eksplisit, dengan integrasi frontend tambahan.

- Role-based vs permission/attribute-based
  - Role sederhana untuk coarse access.
  - Permission + resource attribute lebih tepat untuk multi-tenant, ownership, approval limit, dan object-level access.`,
    bestPractices: `Best practices produksi:
- Definisikan threat model dan data classification sebelum memilih mekanisme.
- Gunakan secure defaults Spring; setiap disable/ignore harus punya alasan dan test regresi.
- Terapkan least privilege pada endpoint, method, database credential, dan service-to-service identity.
- Rancang rotasi signing key/secret sebelum insiden; uji overlap key dan rollback.
- Buat response login/reset generik untuk mencegah account enumeration.
- Gunakan short-lived access token; batasi refresh token, lakukan rotation/reuse detection sesuai risiko.
- Audit perubahan role/policy dan operasi sensitif; lindungi audit trail dari modifikasi.
- Ukur auth latency, failure rate, 401/403 ratio, lockout/reset anomaly, dan dependency auth health.
- Jalankan negative integration tests pada CI dan review policy seperti code biasa.
- Pisahkan public client, confidential client, resource server, dan authorization server responsibility.`,
    pitfalls: `Pitfalls / red flags:
- Menyimpan plaintext password atau menyebut password “encrypted” tanpa memahami one-way adaptive hashing.
- Menggunakan NoOpPasswordEncoder atau fast hash di produksi.
- cors().permitAll() dianggap membuat API aman, atau wildcard origin dipakai bersama cookie credentials.
- JWT hanya di-decode tanpa verifikasi signature/issuer/audience.
- Access token hidup terlalu lama tanpa strategi revocation dan key compromise.
- Raw token, password, OTP, reset link, atau session ID masuk log/APM.
- Error login membedakan “user tidak ada” dan “password salah”, memudahkan enumeration.
- Security test hanya happy path; IDOR, tenant crossover, CSRF, dan wrong-scope tidak diuji.
- Menambah CAPTCHA sebagai satu-satunya mitigasi brute force tanpa rate limit dan monitoring.`,
    rule: 'Hardening harus mengikuti threat model: hash password secara adaptif, bedakan CSRF dari CORS, validasi seluruh trust claim, dan uji negative path secara otomatis.',
    code: `@Bean
PasswordEncoder passwordEncoder() {
  return PasswordEncoderFactories.createDelegatingPasswordEncoder();
}

@Bean
CorsConfigurationSource corsConfigurationSource() {
  var config = new CorsConfiguration();
  config.setAllowedOrigins(List.of("https://app.example.com"));
  config.setAllowedMethods(List.of("GET", "POST", "PATCH", "DELETE"));
  config.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-CSRF-TOKEN"));
  config.setAllowCredentials(true);

  var source = new UrlBasedCorsConfigurationSource();
  source.registerCorsConfiguration("/api/**", config);
  return source;
}

// Negative-path tests are part of the security contract
mockMvc.perform(post("/api/orders").with(jwt().authorities(new SimpleGrantedAuthority("order:read"))))
  .andExpect(status().isForbidden());`,
  },
];
