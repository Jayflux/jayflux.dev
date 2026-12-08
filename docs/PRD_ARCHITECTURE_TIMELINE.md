# PRD, Arsitektur Sistem & Timeline Pengembangan — `najwan.dev`

Dokumen ini merumuskan **Product Requirements Document (PRD)**, **High-Level Architecture**, dan **Implementation Timeline** untuk meningkatkan website portfolio `najwan-portfolio` milik **Muhamad Najwan** agar mencapai kesetaraan visual, animasi (*motion*), dan data *real-time* dengan referensi `https://zxce3.net/`, tanpa meninggalkan *tech stack* utama di CV (**Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4**).

---

## 1. Product Requirements Document (PRD)

### 1.1 Ringkasan Eksekutif & Tujuan
Portfolio versi awal sudah berhasil mengimplementasikan struktur 10 seksi (`00 / INTRO` s.d. `09 / IMPACT`), palet warna OKLCH (*light/dark/system*), tipografi *Space Grotesk* & *JetBrains Mono*, *Command Palette* (`⌘K`), peta 3D *Journey*, dan radar orbital 3D.

Tujuan fase lanjutan ini adalah menutup celah pengalaman (*parity gaps*) dibandingkan `zxce3.net` sehingga portfolio terasa hidup, imersif, dan terhubung ke aktivitas *engineering* nyata di GitHub `@Jayflux` — sekaligus menghilangkan kekurangan pada referensi aslinya (seperti error CORS pada proxy klien `cors.zxce3.net`).

### 1.2 Analisis Celah (*Gap Analysis*)

| Fitur / Aspek | Referensi (`zxce3.net`) | Kondisi Saat Ini (`najwan-portfolio`) | Target Paritas (`najwan.dev` v2) |
|---|---|---|---|
| **Preloader Pembuka** | Layar gelap dengan teks monospaced (`MEMET ZX_` + *progress bar*) sebelum masuk ke hero | Langsung menampilkan hero tanpa transisi pembuka | Komponen `Preloader` sekali per sesi (`sessionStorage`) dengan animasi *progress bar* & *reveal* halus |
| **Animasi Scroll** | **GSAP + ScrollTrigger** untuk *staggered reveal*, *counter* angka, dan sinkronisasi jalur jalan | Transisi CSS statis tanpa *scroll-triggered reveal* | Integrasi **GSAP + ScrollTrigger** dengan dukungan penuh `prefers-reduced-motion` |
| **Avatar & Masking** | SVG transparan (`new-mascot.svg`) melayang menyatu dengan *dot grid* dan *holographic foil* | `avatar.jpg` berlatar hitam kotak (kontras saat *Light Mode*) | Aset **PNG/WebP transparan** (`avatar-cutout.png`) dengan siluet stiker putih & CSS `mask-image` untuk efek *holo foil* |
| **Data GitHub Live** | Statistik *followers/repos/stars*, grafik kontribusi 365 hari, & daftar aktivitas terbaru | Angka statis CV (`24+`, `5`, `3.89`) & daftar pencapaian statis | Endpoint server `/api/github` untuk `@Jayflux` (ISR 1 jam + *fallback* data CV jika *rate-limited*) |
| **Winding Road SVG** | Jalur jalan putus-putus dengan *scroll bead* yang menyusuri seksi `02`–`09` presisi | Overlay `fixed` sederhana dengan kurva aproksimasi | Path SVG dinamis mengikuti tinggi kontainer `<main>` dengan `getPointAtLength()` |
| **Halaman Arsip / Detail** | Rute `/archive` untuk seluruh daftar tulisan & catatan | Hanya satu halaman (`/`), belum ada halaman detail/arsip | Rute `/archive` untuk arsip lengkap proyek, sertifikasi, dan studi kasus arsitektur |
| **Stabilitas Jaringan** | Permintaan RSS klien ke `cors.zxce3.net` sempat terblokir CORS | Aman (statis) | Seluruh *fetch* eksternal diproses *server-side* melalui Next.js Route Handler (0 error CORS) |

### 1.3 Kebutuhan Fungsional (*Functional Requirements*)

- **FR-01 — Session-Aware Preloader:** Menampilkan *preloader* bertema gelap (`MUHAMAD NAJWAN_` / `FULL-STACK ENGINEER`) dengan *progress bar* cepat (`~900ms`) pada kunjungan pertama tiap tab, dapat dilewati (*skip*), dan tidak menghalangi SSR/SEO.
- **FR-02 — GSAP Motion & ScrollTrigger:** Setiap seksi (`01` s.d. `09`) dan kartu di dalamnya memiliki animasi masuk (*staggered fade-up*), serta angka statistik (`3.89`, `24+`, `~20`, jumlah *commits/repos*) menganimasikan hitungan (*count-up*) saat memasuki *viewport*.
- **FR-03 — Transparent Cutout Avatar & Holo Foil:** Mengganti kotak JPEG di `00 / INTRO` dan `01 / ORIGIN` menjadi gambar transparan (`public/avatar-cutout.png`) sehingga menyatu sempurna baik di *Dark Mode* maupun *Light Mode*, lengkap dengan *holographic foil* yang mengikuti sudut kursor pada kartu ID.
- **FR-04 — Live GitHub `@Jayflux` Integration:** Menarik profil publik, daftar repositori unggulan, dan aktivitas publik terbaru dari GitHub API untuk `@Jayflux` melalui `/api/github`, lalu menampilkannya di `01 / ORIGIN` dan `09 / IMPACT` (dengan tetap mempertahankan sorotan proyek CV seperti *TikTok Analytics Dashboard* dan *CREATORS*).
- **FR-05 — Sinkronisasi 3D Orbital Radar:** Menghubungkan intensitas titik hijau pada `src/components/OrbitalCommits.tsx` ke data aktivitas GitHub 12 bulan terakhir (atau pola deterministik CV saat *offline*).
- **FR-06 — Precision Winding Road:** Menyelaraskan jalur jalan SVG di `src/components/CustomEffects.tsx` agar menempel pada kontainer `main` dan menggerakkan titik cahaya `.road-marker` tepat di sepanjang kurva Bézier menggunakan panjang path aktual.
- **FR-07 — Halaman `/archive` & Studi Kasus:** Menyediakan rute `/archive` yang dapat diakses dari navigasi/Command Palette (`⌘K`) dan *footer*, berisi rincian lengkap PRD/ERD proyek, 5 sertifikasi Dicoding, serta penghargaan EBIFEST 2025 & GenBi.

### 1.4 Kebutuhan Non-Fungsional (*Non-Functional Requirements*)

- **NFR-01 — Performa & Core Web Vitals:** *First Contentful Paint* (FCP) < 1.5s, *Cumulative Layout Shift* (CLS) < 0.05, dan aset avatar terkompresi (< 150 KB).
- **NFR-02 — Aksesibilitas & Reduced Motion:** Mematuhi `prefers-reduced-motion: reduce` (menonaktifkan animasi *preloader*, *count-up*, dan *parallax* otomatis), kontras warna OKLCH memenuhi WCAG AA di mode terang & gelap, serta navigasi keyboard penuh pada `⌘K` dan akordeon.
- **NFR-03 — Zero Client CORS & Resilient Fallback:** Tidak ada pemanggilan API lintas-asal yang gagal di browser; jika GitHub API mengembalikan `403` / *rate limit* / *timeout*, backend wajib mengembalikan *fallback* tervalidasi dari `src/data/portfolio.ts`.
- **NFR-04 — Type Safety & Runtime Validation:** Seluruh payload API eksternal divalidasi dengan skema TypeScript/Zod sebelum diteruskan ke komponen UI.
- **NFR-05 — Theme Parity:** Seluruh komponen kustom (`Preloader`, `JourneyTerrain`, `OrbitalCommits`, `WindingRoad`) beradaptasi otomatis terhadap `system`, `light`, dan `dark`.

---

## 2. High-Level System Architecture

### 2.1 Diagram Arsitektur Sistem

```mermaid
flowchart TD
    User["Pengunjung Browser (Desktop / Mobile)"] --> NextApp["Next.js 16 App Router (SSR + Client Hydration)"]

    subgraph ClientLayer["Client Layer (React 19 + Tailwind CSS v4)"]
        Preloader["Preloader.tsx (Session Intro)"]
        NavCmd["Navbar.tsx + CommandPalette.tsx (Cmd+K)"]
        Motion["lib/gsap.ts (GSAP + ScrollTrigger)"]
        Sections["PortfolioApp.tsx (Sections 00 - 09)"]
        Terrain["JourneyTerrain.tsx (HTML5 3D Canvas)"]
        Orbital["OrbitalCommits.tsx (3D Perspective SVG)"]
        Road["CustomEffects.tsx (PointerRing + WindingRoad)"]
    end

    subgraph ServerLayer["Server / API Layer (Next.js Route Handlers)"]
        GitHubRoute["GET /api/github (ISR revalidate = 3600s)"]
        Validator["Schema Validator & Normalizer"]
    end

    subgraph DataLayer["Data & Asset Layer"]
        GitHubAPI["GitHub API (users/Jayflux, repos, events)"]
        CVData["src/data/portfolio.ts (Static CV & Fallback)"]
        Assets["public/avatar-cutout.png (Transparent Cutout)"]
    end

    NextApp --> ClientLayer
    Sections --> Motion
    Sections --> Terrain
    Sections --> Orbital
    Sections --> Road
    Sections --> Assets
    Sections -->|"Fetch /api/github"| GitHubRoute
    GitHubRoute --> Validator
    Validator -->|"Cache Miss / Revalidate"| GitHubAPI
    Validator -->|"Rate Limit / Offline Fallback"| CVData
```

### 2.2 Alur Pengambilan Data GitHub & Fallback

```mermaid
sequenceDiagram
    participant B as Browser (PortfolioApp)
    participant R as Next.js Route (/api/github)
    participant C as Next.js Data Cache (ISR 1h)
    participant G as GitHub API (@Jayflux)
    participant F as Static Fallback (portfolio.ts)

    B->>R: GET /api/github
    R->>C: Cek cached GitHub snapshot
    alt Cache Hit (Fresh)
        C-->>R: Cached normalized metrics & activity
        R-->>B: 200 OK (source: "github-cache")
    else Cache Miss / Stale
        R->>G: Fetch user, repos, & public events
        alt GitHub 200 OK
            G-->>R: Raw JSON payload
            R->>C: Validate, normalize & store (3600s)
            R-->>B: 200 OK (source: "github-live")
        else Rate Limit / Network Error
            R->>F: Load static CV & milestone baseline
            R-->>B: 200 OK (source: "cv-fallback")
        end
    end
```

### 2.3 Blueprint Struktur Direktori

```text
najwan-portfolio/
├── public/
│   ├── avatar.jpg                  # Aset existing (dipertahankan sebagai cadangan)
│   └── avatar-cutout.png           # [BARU] Avatar transparan tanpa kotak latar
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── github/
│   │   │       └── route.ts        # [BARU] Server proxy + ISR cache + fallback CV
│   │   ├── archive/
│   │   │   └── page.tsx            # [BARU] Arsip lengkap proyek, sertifikasi & PRD
│   │   ├── globals.css             # [UPDATE] Keyframe preloader, mask-image holo, scroll-snap
│   │   ├── layout.tsx              # [UPDATE] Metadata OG/Twitter + font optimization
│   │   └── page.tsx                # [UPDATE] Server fetch initial data + render PortfolioApp
│   ├── components/
│   │   ├── BrandIcons.tsx          # Existing (SVG GitHub & LinkedIn)
│   │   ├── CommandPalette.tsx      # [UPDATE] Tambah rute /archive & aksi cepat
│   │   ├── CustomEffects.tsx       # [UPDATE] Presisi getPointAtLength() WindingRoad
│   │   ├── JourneyTerrain.tsx      # [UPDATE] GSAP camera ease & pin tooltip polish
│   │   ├── Navbar.tsx              # [UPDATE] Active state lintas rute (/ & /archive)
│   │   ├── OrbitalCommits.tsx      # [UPDATE] Konsumsi data aktivitas GitHub 12 bulan
│   │   ├── PortfolioApp.tsx        # [UPDATE] Integrasi Preloader, GSAP, Avatar transparan & Live stats
│   │   ├── Preloader.tsx           # [BARU] Intro preloader sekali per sesi
│   │   └── ThemeProvider.tsx       # Existing (system / light / dark)
│   ├── data/
│   │   └── portfolio.ts            # [UPDATE] Data CV terstruktur + arsip studi kasus
│   └── lib/
│       └── gsap.ts                 # [BARU] Registrasi GSAP + ScrollTrigger & hook aman SSR
└── docs/
    └── PRD_ARCHITECTURE_TIMELINE.md
```

### 2.4 Keputusan Teknis Utama

1. **Tetap Next.js 16 + GSAP (bukan migrasi ke SvelteKit):**
   - Menjaga kesesuaian langsung dengan keahlian utama di CV Anda (`Next.js 16 App Router`, `React 19`, `TypeScript`, `Tailwind CSS v4`), sekaligus mendapatkan *choreography* animasi yang setara dengan `zxce3.net` lewat paket `gsap`.
2. **Server-Side Route Handler untuk Data Eksternal:**
   - Di `zxce3.net`, pengambilan feed via `cors.zxce3.net` dari browser memicu error CORS. Dengan Next.js Route Handler (`/api/github`) dan `next: { revalidate: 3600 }`, seluruh pemanggilan ke `api.github.com` berjalan aman di server tanpa CORS dan tetap cepat melalui ISR.
3. **Avatar Transparan Berbasis Alpha Mask:**
   - Menggunakan gambar PNG transparan (`public/avatar-cutout.png`) dengan *drop-shadow* lembut dan `mask-image: url(/avatar-cutout.png)` pada lapisan `.id-card-holo` agar efek *holographic foil* hanya menyapu siluet karakter seperti `new-mascot.svg` di `zxce3.net`.

---

## 3. Implementation Timeline (Roadmap & Milestones)

### 3.1 Alur Tahapan (*Phased Roadmap*)

```mermaid
flowchart LR
    P1["Phase 1: Avatar Cutout & Visual Polish (Hari 1)"] --> P2["Phase 2: Preloader & GSAP Motion (Hari 2-3)"]
    P2 --> P3["Phase 3: Live GitHub API & Orbital Sync (Hari 4)"]
    P3 --> P4["Phase 4: Halaman /archive & Case Studies (Hari 5)"]
    P4 --> P5["Phase 5: QA, A11y Audit & Vercel Deploy (Hari 6)"]
```

### 3.2 Matriks Eksekusi Terperinci

| Fase | Estimasi | Deliverables Utama | File Terkait | Kriteria Verifikasi (*Done*) |
|---|---|---|---|---|
| **Phase 1: Transparent Avatar & Visual Polish** | 0.5 Hari | Menghapus latar hitam kotak pada avatar menjadi PNG transparan (`avatar-cutout.png`), menerapkan `mask-image` pada `.id-card-holo`, dan memoles tampilan kartu di *Light Mode*. | `src/components/PortfolioApp.tsx`, `src/app/globals.css`, `public/avatar-cutout.png` | Avatar menyatu mulus di *Light & Dark mode* tanpa bingkai kotak hitam; efek *holo foil* mengikuti siluet karakter. |
| **Phase 2: Preloader & GSAP ScrollTrigger** | 1.5 Hari | Instalasi `gsap`, pembuatan `Preloader.tsx` (*session-aware*), `src/lib/gsap.ts`, *staggered scroll reveals* di seksi `01`–`09`, *count-up* angka statistik, dan kurva jalan presisi dengan `getPointAtLength()`. | `src/components/Preloader.tsx`, `src/lib/gsap.ts`, `src/components/CustomEffects.tsx`, `src/components/PortfolioApp.tsx` | Animasi *scroll* berjalan mulus 60fps; `prefers-reduced-motion` menonaktifkan animasi berat; 0 *hydration mismatch*. |
| **Phase 3: Live GitHub `@Jayflux` Integration** | 1 Hari | Route handler `/api/github` dengan *caching* 1 jam, integrasi jumlah repositori/*stars*/aktivitas terbaru `@Jayflux`, dan sinkronisasi data ke `OrbitalCommits.tsx` dengan *fallback* CV. | `src/app/api/github/route.ts`, `src/components/OrbitalCommits.tsx`, `src/data/portfolio.ts` | `GET /api/github` selalu `200 OK`; data `@Jayflux` tampil otomatis atau kembali ke baseline CV tanpa error konsol. |
| **Phase 4: Halaman `/archive` & Studi Kasus** | 1 Hari | Rute baru `/archive` yang merangkum studi kasus teknis (*TikTok Analytics Dashboard* PRD/ERD/Hamilton-Hare, *CREATORS* EBIFEST, Bot SAFE Kimia Farma) + daftar lengkap sertifikasi Dicoding, terhubung ke `Navbar` & `⌘K`. | `src/app/archive/page.tsx`, `src/components/Navbar.tsx`, `src/components/CommandPalette.tsx` | Navigasi antar `/` dan `/archive` lancar; item muncul di pencarian `⌘K`. |
| **Phase 5: QA, Accessibility & Production Deploy** | 1 Hari | Uji lintas-tema (`system/light/dark`), uji responsif *mobile/desktop* di browser, audit *Lighthouse* (Performance/A11y/SEO >= 95), *build* produksi, dan konfigurasi *deploy* Vercel. | `src/app/layout.tsx`, `package.json`, `next.config.ts` | `npx tsc --noEmit` & `npm run build` lulus; 0 error browser; skor *Lighthouse* memenuhi target. |

---

## 4. Keputusan Terbuka (*Open Decisions*)

> [!IMPORTANT]
> Sebelum mengeksekusi **Phase 1–5**, mohon konfirmasi 3 keputusan desain berikut agar hasil akhir tepat sesuai preferensi Anda:

1. **Pilihan Tech Stack:** Apakah tetap menggunakan **Next.js 16 + GSAP** (direkomendasikan karena sesuai dengan CV Anda), atau ingin dibuat ulang sepenuhnya dengan **SvelteKit + GSAP** agar identik secara teknis dengan `zxce3.net`?
2. **Cakupan Data GitHub `@Jayflux`:** Apakah cukup menggunakan **GitHub REST API publik** (tanpa perlu *environment variable* / token, menampilkan repositori, *followers*, *stars*, dan aktivitas terbaru), atau ingin memakai **GitHub GraphQL API + `GITHUB_TOKEN`** di Vercel untuk grafik kontribusi 365 hari penuh?
3. **Arah Seksi `06` & Halaman `/archive`:** Apakah seksi `06` tetap fokus pada **`06 / CREDENTIALS`** (penghargaan & sertifikasi CV) dengan detail studi kasus di `/archive`, atau ingin diubah menjadi **`06 / WRITING`** berisi artikel teknis yang Anda tulis?
