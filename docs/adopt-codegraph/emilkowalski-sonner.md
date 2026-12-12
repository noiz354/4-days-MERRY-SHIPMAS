# emilkowalski-sonner

**Niche:** "An opinionated toast component for React" — library notifikasi ringan yang terkenal karena animasinya: toast menumpuk, mengembang saat hover, bisa di-swipe untuk ditutup, dan tetap bisa dipanggil dari mana saja (termasuk sebelum `<Toaster/>` ter-mount). Targetnya developer React/Next.js yang butuh umpan balik non-blocking. Posisinya **library npm publik** (satu komponen + satu singleton state), dan repo ini juga memuat app uji Playwright.

**Stack:** TypeScript + React (peer dep), CSS variable-driven styling (`src/styles.css`), bundel `tsup`; test E2E Playwright di folder `test/`.

**Entry point:** `src/index.tsx:604` `Toaster` (komponen yang dipasang user) · `src/state.ts:350` `toast()` (API imperatif) · `src/types.ts` kontrak `ToastT`/`ToasterProps`.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `Toaster` | src/index.tsx:604-... | host: props position/offset/gap/visibleToasts/theme/dir, state `toasts`, `heights`, `expanded` |
| `Toast` | src/index.tsx:64 | satu item: ikon per tipe, swipe, close button, aksi |
| `ToastState` / `Observer` | src/state.ts:326, 27-58 | singleton pub/sub; `subscribe` me-replay toast aktif agar tidak hilang |
| `addToast` / `create` / `dismiss` | src/state.ts:60, 82, 142 | mutasi daftar toast + trim history |
| `getToastId` | src/state.ts:23-25 | id eksplisit atau `toastsCounter++` |
| `MAX_HISTORY_SIZE` | src/state.ts:17 | batas 100 toast untuk `toast.getHistory()` |
| `assignOffset` | src/index.tsx:531 | hitung `--offset`/`--front-toast-height` per posisi |
| `getDampening` | src/index.tsx:387-391 | redam gerakan swipe di luar arah yang diizinkan |

**Alur kerja singkat:**
1. User memanggil `toast.success('...')` → `create` di src/state.ts:82 membangun `ToastT` dan `addToast` (src/state.ts:60-64).
2. `addToast` → `publish` menyebar ke subscriber, **lalu** menyimpan ke riwayat dan `trimHistory` (src/state.ts:56-79).
3. `<Toaster>` berlangganan lewat `ToastState.subscribe` dan menyimpan toast di state lokal, difilter per `toasterId` (src/index.tsx:628-633, 667-673).
4. Setiap `Toast` mengukur tingginya dan melaporkan ke `heights`; `assignOffset` memakai angka itu untuk menumpuk toast (src/index.tsx:531, 639).
5. Gesture pointer dihitung: arah dikunci x/y, delta di luar arah diredam `getDampening`, lalu ditulis sebagai CSS variable `--swipe-amount-x/y` (src/index.tsx:380-426).
6. Dismiss menghapus dari state dan memanggil `ToastState.dismiss` bila bukan animasi delete (src/index.tsx:657-665).

**Yang menarik / gotcha:**
- Ada solusi eksplisit untuk race "toast dipanggil sebelum Toaster mount": `subscribe` me-replay semua toast aktif ke subscriber baru (src/state.ts:45-48). Pola ini yang membuat `toast()` bisa dipanggil dari modul non-React.
- Riwayat dibatasi 100 dan **tidak pernah membuang toast yang masih tampil** (src/state.ts:15-17, `trimHistory` 66-79) — penanganan memori yang jarang ada di library kecil.
- Semua animasi lewat CSS variable yang ditulis imperative (`style.setProperty`), bukan state React (src/index.tsx:425-426) — hemat render, tapi menyulitkan testing unit.
- Satu file `src/index.tsx` >700 baris memuat `Toast` + `Toaster` + helper; tidak ada test unit, hanya E2E (`test/tests/basic.spec.ts`).

**Relevansi untuk Family Travel Co-Pilot:** pakai langsung sebagai dependency untuk notifikasi in-app (berhasil/gagal simpan itinerary). Jangan tiru arsitekturnya — menarik pelajaran `pub/sub singleton + replay` hanya jika butuh event bus lintas komponen.
