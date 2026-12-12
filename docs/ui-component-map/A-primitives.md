# Grup A — Primitives, Form, Wizard

Pemetaan kebutuhan UI layar **02, 03, 04, 05, 06, 11, 18** ke kode yang sudah ada di
`adopt/`. Sumber kebenaran adalah kode di `adopt/<repo>/`; README, MDX, dan situs demo
tidak dipakai sebagai bukti. Daftar kebutuhan diambil dari tabel seed
`docs/prompts/ui-component-map-agents.md` dan diperiksa terhadap
`docs/DESIGN-SYSTEM.md` §4–5. Berkas `layout/*.png` berisi shell HTML, bukan raster
desain, sehingga tidak ada kebutuhan tambahan yang diambil dari gambar.

## Definisi verdict yang dipakai (ketat)

- **AS-IS** — file disalin tanpa perubahan; hanya path import dan dependency yang sudah
  dideklarasikan komponen yang berubah. Token tema global (warna/radius/font) adalah
  setup aplikasi, bukan edit komponen.
- **ADAPT-LIGHT** — file tidak diubah; pemakaian menuntut className, varian, atau props
  non-default (ukuran sentuh 44px, radius 28px, shadow tactile, reduced-motion).
- **ADAPT** — logika/struktur file diubah, atau komposisi baru ditulis karena tidak ada
  komponen utuh untuk kebutuhan itu.
- **SEARCH_ONLINE** — tidak dipakai di grup ini.

## Matriks versi repo sumber (dibaca dari package.json, bukan diasumsikan)

| Repo | next | react | tailwindcss | motion | Status Tailwind | Lisensi |
|---|---|---|---|---|---|---|
| shadcn-ui-ui (`apps/v4`) | 16.4.5 | 19.2.3 | 4.3.0 | 12.12.1 | TW4 di `apps/v4`; root repo masih TW3.4.18 | MIT |
| irsyadadl-intentui | 16.4.6 | 19.2.6 | 4.3.5 | 12.38.0 | TW4 | MIT |
| untitleduico-react | 16.3.6 | 19.3.0 | 4.3.3 | 13.4.4 | TW4 | MIT |
| keenthemes-reui | 16.3.8 | 19.2.7 | 4.3.1 | 12.38.0 | TW4 | MIT |
| shadcnblocks-kibo (`apps/docs`) | 16.1.6 | 19.2.4 | 4.2.1 | 12.35.1 | TW4 (monorepo) | MIT (teks; tanpa header SPDX) |

Bukti versi: `adopt/shadcn-ui-ui/apps/v4/package.json#L81-L125`,
`adopt/irsyadadl-intentui/package.json#L50-L95`,
`adopt/untitleduico-react/package.json#L41-L53`,
`adopt/keenthemes-reui/package.json#L253-L292`,
`adopt/shadcnblocks-kibo/apps/docs/package.json#L73-L101`.
Bukti lisensi: `adopt/shadcn-ui-ui/LICENSE.md#L1-L1`,
`adopt/irsyadadl-intentui/LICENSE#L1-L1`,
`adopt/untitleduico-react/LICENSE#L1-L1`,
`adopt/keenthemes-reui/LICENSE.md#L1-L1`,
`adopt/shadcnblocks-kibo/license.md#L1-L3`.

### Temuan versi

1. Tidak ada repo yang persis **Next 16 + React 19.3 + TW4 + motion 12**.
   `untitleduico-react` satu-satunya yang React 19.3.0, tetapi memakai **motion 13.4.4**
   (`adopt/untitleduico-react/package.json#L41-L45`); komponen yang dipakai dari repo itu
   tidak mengimpor motion, jadi konflik major tidak masuk ke kode komponen.
2. `shadcn-ui-ui` root menulis `tailwindcss ^3.4.18`
   (`adopt/shadcn-ui-ui/package.json#L75-L75`), tetapi seluruh file yang dipakai di grup
   ini berada di `apps/v4` yang memakai `tailwindcss ^4.3.0`
   (`adopt/shadcn-ui-ui/apps/v4/package.json#L125-L125`). Label “TW3” hanya berlaku
   untuk root, bukan registry `new-york-v4`.
3. `shadcnblocks-kibo` adalah monorepo: `apps/docs` memakai Next 16.1.6/React 19.2.4/
   TW4.2.1, sedangkan paket `status` hanya mendeklarasikan React 19.2.0
   (`adopt/shadcnblocks-kibo/packages/status/package.json#L7-L9`). Versi root tidak
   dipakai sebagai dasar.
4. React 19.2.x pada tiga repo adalah patch di bawah target 19.3; tidak ada sumber
   React <19. Tailwind yang dipakai seluruh komponen terpilih adalah TW4.

### Cakupan lisensi

Lima repo di atas memiliki file lisensi MIT. Empat repo tanpa LICENSE
(`David-Pjs-Aide`, `PankajKumardev-ai-voice-agent`, `Crowdsense`,
`vercel-ai-sdk-rag-starter`) tidak dipakai di grup ini.

### Ringkasan verdict

19 kebutuhan dipetakan: **AS-IS 1**, **ADAPT-LIGHT 15**, **ADAPT 3**, AS-IS + CLI 0,
SEARCH_ONLINE 0. Satu-satunya AS-IS adalah Stepper onboarding; 18 kebutuhan lain
membutuhkan setidaknya className/varian, atau komposisi baru, untuk memenuhi aturan
tactile, radius, atau reduced-motion di `docs/DESIGN-SYSTEM.md`.

---

## 02 — Onboarding Step 1: Identity & Family

### 02 Onboarding Step 1 — input teks

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/input.tsx#L4-L18` (`Input`) |
| Alternatif | `adopt/irsyadadl-intentui/src/components/ui/input.tsx#L13-L35` (`Input`, ADAPT-LIGHT — butuh `cn` 0.5.2 dan `@/lib/primitive`) |
| Dependency | `cn` 0.2.2 (`adopt/shadcn-ui-ui/apps/v4/package.json#L65-L65`); import path boleh diarahkan ke `@/lib/utils` bila target sudah memilikinya; React 19 |
| Versi | next 16.4.5 · react 19.2.3 · TW 4.3.0 · motion 12.12.1 (`adopt/shadcn-ui-ui/apps/v4/package.json#L81-L125`) |
| Lisensi | MIT (`adopt/shadcn-ui-ui/LICENSE.md#L1-L1`) |
| Catatan integrasi | Ganti import `cn` ke `@/lib/utils`. Tambah `h-11 rounded-xl text-base` agar tinggi 44px dan radius 12px sesuai DESIGN-SYSTEM §4; petakan `--border-input` ke warm stone `#8C867B`. Tidak ada logika yang berubah. |

### 02 Onboarding Step 1 — segmented control peran

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/toggle-group.tsx#L22-L83` (`ToggleGroup`, `ToggleGroupItem`) + `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/toggle.tsx#L8-L46` (`toggleVariants`) |
| Alternatif | `adopt/irsyadadl-intentui/src/components/ui/toggle-group.tsx#L36-L76` (`ToggleGroup`, ADAPT-LIGHT — ukuran `md` default 40px, perlu `size="lg"` dan className) |
| Dependency | `radix-ui` 1.4.3, `class-variance-authority` 0.7.1, `cn` 0.2.2; file lokal `toggle.tsx` |
| Versi | next 16.4.5 · react 19.2.3 · TW 4.3.0 · motion 12.12.1 (`adopt/shadcn-ui-ui/apps/v4/package.json#L81-L125`) |
| Lisensi | MIT (`adopt/shadcn-ui-ui/LICENSE.md#L1-L1`) |
| Catatan integrasi | Pakai `type="single"` + `spacing={0}` + `variant="outline"` untuk bentuk segmented. Tambah `h-11 rounded-[16px]` dan `data-[state=on]:bg-[var(--accent-voice-soft)] data-[state=on]:text-[#9A3412]` agar sesuai token peran. |

### 02 Onboarding Step 1 — progress step

| | |
|---|---|
| Verdict | AS-IS |
| Sumber | `adopt/keenthemes-reui/registry-reui/bases/radix/reui/stepper.tsx#L77-L477` (`Stepper`, `StepperItem`, `StepperIndicator`, `StepperSeparator`, `StepperNav`) |
| Alternatif | `adopt/irsyadadl-intentui/src/components/ui/progress-bar.tsx#L14-L103` (`ProgressBar`, ADAPT-LIGHT — hanya bar linear, bukan penanda 4 langkah) |
| Dependency | `radix-ui` 1.4.3 (`Slot`), `cn` 0.3.0; tidak memakai motion |
| Versi | next 16.3.8 · react 19.2.7 · TW 4.3.1 · motion 12.38.0 (`adopt/keenthemes-reui/package.json#L253-L292`) |
| Lisensi | MIT (`adopt/keenthemes-reui/LICENSE.md#L1-L1`) |
| Catatan integrasi | Render `Stepper` + `StepperNav` + empat `StepperItem` (`step={1..4}`) berisi `StepperIndicator`, `StepperTitle`, `StepperSeparator`; tanpa `StepperTrigger` bila progres hanya informatif. Warna mengikuti `--primary`/`--accent` global; varian `style-*` di `StepperSeparator` hanya berlaku bila tema reui dipasang. |

---

## 03 — Onboarding Step 2: Family Roster & Needs

### 03 Step 2 Roster — list dinamis (tambah/hapus anggota)

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/examples/form-rhf-array.tsx#L46-L160` (`FormRhfArray`, `useFieldArray`) |
| Alternatif | `adopt/shadcnblocks-kibo/packages/list/index.tsx#L35-L152` (`ListItems`, `ListItem`, `ListProvider`, ADAPT — hanya drag-sort, tombol tambah/hapus tidak ada) |
| Dependency | `react-hook-form` 7.62.0, `@hookform/resolvers` 3.10.0, `zod` 3.25.76, `sonner` 2.0.0, `lucide-react`; komponen lokal `button`, `card`, `field`, `input-group` |
| Versi | next 16.4.5 · react 19.2.3 · TW 4.3.0 · motion 12.12.1 (`adopt/shadcn-ui-ui/apps/v4/package.json#L81-L125`) |
| Lisensi | MIT (`adopt/shadcn-ui-ui/LICENSE.md#L1-L1`) |
| Catatan integrasi | Ganti skema `emails: { address }` menjadi `members: { name, role, needs[] }`; ganti `append({ address: "" })` dan `remove(index)` dengan field anggota. Pola `Controller` + `Field` + `InputGroupButton` + `XIcon` sudah lengkap dan tidak perlu komponen baru. Batas 5 anggota di `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/examples/form-rhf-array.tsx#L42-L43` dan `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/examples/form-rhf-array.tsx#L136-L138` diubah sesuai aturan keluarga. |

### 03 Step 2 Roster — chip kebutuhan khusus

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/irsyadadl-intentui/src/components/ui/tag-group.tsx#L16-L60` (`TagGroup`, `TagList`, `Tag`) |
| Alternatif | `adopt/shadcnblocks-kibo/packages/tags/index.tsx#L68-L221` (`Tags`, ADAPT-LIGHT — bentuk picker popover, bukan chip inline) |
| Dependency | `react-aria-components` 1.23.0, `@heroicons/react` 2.2.0, `cn` 0.5.2; file lokal `@/lib/primitive` |
| Versi | next 16.4.6 · react 19.2.6 · TW 4.3.5 · motion 12.38.0 (`adopt/irsyadadl-intentui/package.json#L50-L95`) |
| Lisensi | MIT (`adopt/irsyadadl-intentui/LICENSE#L1-L1`) |
| Catatan integrasi | Pakai `<TagGroup selectionMode="multiple">` + `TagList` + `Tag id="alergi">`; `Tag` sudah punya state `selected:` (`adopt/irsyadadl-intentui/src/components/ui/tag-group.tsx#L41-L41`) dan tombol hapus `slot="remove"` (`adopt/irsyadadl-intentui/src/components/ui/tag-group.tsx#L48-L56`). Tambah `min-h-11 px-3 text-sm` pada `Tag` agar chip interaktif mencapai 44px; warna terpilih memakai `--primary-subtle` yang dipetakan ke `--accent-voice-soft`. |

---

## 04 — Onboarding Step 3: Route, Schedule & Car

### 04 Step 3 Route — date/time picker

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/irsyadadl-intentui/src/components/ui/date-picker.tsx#L25-L76` (`DatePicker`, `DatePickerTrigger`) + `adopt/irsyadadl-intentui/src/components/ui/time-field.tsx#L12-L22` (`TimeField`, `TimeInput`) |
| Alternatif | `adopt/untitleduico-react/components/application/date-picker/date-picker.demo.tsx#L67-L198` (`DateTimePickerDemo`, ADAPT — kode demo, slot waktu 09:00–22:00 hardcoded di `adopt/untitleduico-react/components/application/date-picker/date-picker.demo.tsx#L28-L37`) |
| Dependency | `react-aria-components` 1.23.0, `@heroicons/react` 2.2.0, `tailwind-variants` 4.0.2, `cn` 0.5.2; internal `calendar`, `dialog`, `popover`, `field`, `input`, `date-field`, `hooks/use-mobile` |
| Versi | next 16.4.6 · react 19.2.6 · TW 4.3.5 · motion 12.38.0 (`adopt/irsyadadl-intentui/package.json#L50-L95`) |
| Lisensi | MIT (`adopt/irsyadadl-intentui/LICENSE#L1-L1`) |
| Catatan integrasi | Susun `DatePicker` + `TimeField` berdampingan. `DatePicker` otomatis memakai `Dialog` di mobile dan `Popover` di desktop (`adopt/irsyadadl-intentui/src/components/ui/date-picker.tsx#L43-L57`). Tambah `min-h-11 rounded-xl` pada `DatePickerTrigger` dan `TimeField` agar 44px/12px; `DateInput` sudah memakai `tabular-nums` lewat segmen react-aria. `DateTimePickerDemo` di repo untitled adalah satu kontrol gabungan, tetapi masih berupa kode contoh dengan slot waktu tetap, jadi tidak bisa dipakai tanpa edit. |

### 04 Step 3 Route — field rute

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/input-group.tsx#L11-L170` (`InputGroup`, `InputGroupAddon`, `InputGroupInput`, `InputGroupText`) |
| Alternatif | `adopt/untitleduico-react/components/base/input/input-group.tsx#L59-L157` (`InputGroup`, ADAPT-LIGHT — butuh `@untitledui/icons` dan `utils/cx`) |
| Dependency | `class-variance-authority` 0.7.1, `cn` 0.2.2; file lokal `button`, `input`, `textarea` |
| Versi | next 16.4.5 · react 19.2.3 · TW 4.3.0 · motion 12.12.1 (`adopt/shadcn-ui-ui/apps/v4/package.json#L81-L125`) |
| Lisensi | MIT (`adopt/shadcn-ui-ui/LICENSE.md#L1-L1`) |
| Catatan integrasi | Dua `InputGroup` (asal, tujuan) dengan `InputGroupAddon align="inline-start"` berisi ikon pin Lucide, dan `InputGroupInput placeholder="Bandung"`. Tambah `h-11 rounded-xl`. Tidak ada komponen pencarian lokasi/geocoding di file ini; peta dan pemilihan pin adalah lingkup Grup E, bukan field teks. |

### 04 Step 3 Route — select kendaraan

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/select.tsx#L9-L189` (`Select`, `SelectTrigger`, `SelectContent`, `SelectItem`, `SelectValue`) |
| Alternatif | `adopt/shadcnblocks-kibo/packages/combobox/index.tsx#L72-L309` (`Combobox`, ADAPT-LIGHT — bisa dicari, tetapi butuh Popover/Command/Badge) |
| Dependency | `radix-ui` 1.4.3, `lucide-react`, `cn` 0.2.2 |
| Versi | next 16.4.5 · react 19.2.3 · TW 4.3.0 · motion 12.12.1 (`adopt/shadcn-ui-ui/apps/v4/package.json#L81-L125`) |
| Lisensi | MIT (`adopt/shadcn-ui-ui/LICENSE.md#L1-L1`) |
| Catatan integrasi | `SelectTrigger` default `h-9`; tambah `h-11 rounded-xl w-full` dan `SelectContent` `rounded-xl`. Isi item: `MPV`, `SUV`, `Sedan`, `Motor`. Bila desain menuntut chip kendaraan, ganti ke `ToggleGroup` 02 dengan `type="single"`; keduanya sudah tersedia. |

---

## 05 — Onboarding Step 4: Plan Ready & Flashback

### 05 Step 4 Plan Ready — kartu ringkasan

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/card.tsx#L4-L91` (`Card`, `CardHeader`, `CardTitle`, `CardContent`, `CardFooter`) |
| Alternatif | `adopt/irsyadadl-intentui/src/components/ui/card.tsx#L3-L90` (`Card`, `CardHeader`, `CardTitle`, `CardContent`, `CardFooter`, ADAPT-LIGHT — spacing `--card-spacing` 24px) |
| Dependency | `cn` 0.2.2; React 19 |
| Versi | next 16.4.5 · react 19.2.3 · TW 4.3.0 · motion 12.12.1 (`adopt/shadcn-ui-ui/apps/v4/package.json#L81-L125`) |
| Lisensi | MIT (`adopt/shadcn-ui-ui/LICENSE.md#L1-L1`) |
| Catatan integrasi | Tambah className `rounded-[28px] border-[#948F86]/40 shadow-[0_6px_0_0_#D4CFC5,0_12px_24px_rgba(24,24,27,0.06)]` pada `Card`; gunakan `CardHeader`/`CardContent`/`CardFooter` untuk ringkasan rute, tanggal, kendaraan, dan tombol `MULAI PACKING`. Tidak ada struktur ringkasan domain di komponen; isi disusun aplikasi. |

### 05 Step 4 Plan Ready — badge Flashback

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/badge.tsx#L6-L47` (`Badge`, `badgeVariants`) |
| Alternatif | `adopt/irsyadadl-intentui/src/components/ui/badge.tsx#L42-L44` (`Badge`, ADAPT-LIGHT — punya `intent` tetapi tidak ada intent warna `#FFF3EB`/`#9A3412`) |
| Dependency | `class-variance-authority` 0.7.1, `radix-ui` 1.4.3, `cn` 0.2.2 |
| Versi | next 16.4.5 · react 19.2.3 · TW 4.3.0 · motion 12.12.1 (`adopt/shadcn-ui-ui/apps/v4/package.json#L81-L125`) |
| Lisensi | MIT (`adopt/shadcn-ui-ui/LICENSE.md#L1-L1`) |
| Catatan integrasi | `Badge` default sudah `rounded-full text-xs`; pakai `variant="secondary"` lalu tambah `bg-[var(--accent-voice-soft)] text-[#9A3412]` (DESIGN-SYSTEM §3). Isi teks `Flashback` + ikon Lucide `History`; untuk cold-start ganti teks menjadi `Destinasi Baru`. Tidak ada logika badge yang perlu diubah. |

### 05 Step 4 Plan Ready — kartu cuaca

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/card.tsx#L4-L15` (`Card`) + `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/badge.tsx#L28-L44` (`Badge`) sebagai basis |
| Alternatif | Tidak ada komponen cuaca utuh; `rg -il 'weather' adopt/` hanya menemukan teks i18n/LLM, bukan komponen UI |
| Dependency | `cn` 0.2.2, `lucide-react` (ikon `CloudRain`, `Sun`, `Wind`) |
| Versi | next 16.4.5 · react 19.2.3 · TW 4.3.0 · motion 12.12.1 (`adopt/shadcn-ui-ui/apps/v4/package.json#L81-L125`) |
| Lisensi | MIT (`adopt/shadcn-ui-ui/LICENSE.md#L1-L1`) |
| Catatan integrasi | Tidak ada widget cuaca di `adopt/`, jadi verdict ADAPT: tulis `WeatherCard` baru yang memakai `Card` + `Badge` + ikon Lucide, dengan data Open-Meteo (suhu, kondisi, angin) dari SPEC. Token `--info-weather` `#0369A1`/`#E0F2FE` dipakai untuk badge kondisi. Ini komposisi baru, bukan SEARCH_ONLINE, karena primitif kartu dan badge tersedia. |

---

## 06 — Join Family (1-Step) & Hardware Sync

### 06 Join Family — input kode 6 digit

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/input-otp.tsx#L8-L76` (`InputOTP`, `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator`) |
| Alternatif | `adopt/untitleduico-react/components/base/input/pin-input.tsx#L49-L170` (`PinInput`, ADAPT-LIGHT — perlu `size="lg"` dan `@untitledui/icons`) |
| Dependency | `input-otp` 1.4.2, `lucide-react`, `cn` 0.2.2 |
| Versi | next 16.4.5 · react 19.2.3 · TW 4.3.0 · motion 12.12.1 (`adopt/shadcn-ui-ui/apps/v4/package.json#L81-L125`) |
| Lisensi | MIT (`adopt/shadcn-ui-ui/LICENSE.md#L1-L1`) |
| Catatan integrasi | Pakai `<InputOTP maxLength={6} pattern="^[0-9]+$">` + 6 `InputOTPSlot` (atau `InputOTPSeparator` untuk format `482 • 910`). Ganti `size-9` slot menjadi `size-11` dan tambah `tabular-nums` sesuai DESIGN-SYSTEM §4. Tidak ada logika OTP yang perlu diubah. |

### 06 Join Family — kartu konfirmasi identitas

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/irsyadadl-intentui/src/components/ui/card.tsx#L3-L90` (`Card`, `CardHeader`, `CardContent`) + `adopt/irsyadadl-intentui/src/components/ui/avatar.tsx#L25-L81` (`Avatar`) |
| Alternatif | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/card.tsx#L4-L91` (`Card`, ADAPT-LIGHT) — avatar tidak ada di registry yang sama, perlu komponen avatar lain |
| Dependency | `cn` 0.5.2; React 19 |
| Versi | next 16.4.6 · react 19.2.6 · TW 4.3.5 · motion 12.38.0 (`adopt/irsyadadl-intentui/package.json#L50-L95`) |
| Lisensi | MIT (`adopt/irsyadadl-intentui/LICENSE#L1-L1`) |
| Catatan integrasi | `Avatar` punya prop `initials`, `src`, `size` sampai `9xl` dan fallback inisial (`adopt/irsyadadl-intentui/src/components/ui/avatar.tsx#L25-L81`); pasang di dalam `Card` bersama nama dan `Badge` peran. Tambah `rounded-[28px]` dan shadow tactile pada `Card`. Tidak ada komponen “identity card” khusus; ini komposisi dari dua primitive yang sudah ada. |

---

## 11 — Settings & Hardware Sync

### 11 Settings & Hardware — list toggle

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/switch.tsx#L7-L34` (`Switch`) |
| Alternatif | `adopt/irsyadadl-intentui/src/components/ui/switch.tsx#L11-L79` (`SwitchField`, `Switch`, ADAPT-LIGHT — label/description bawaan, tetapi warna switch hardcoded biru di `adopt/irsyadadl-intentui/src/components/ui/switch.tsx#L29-L30`) |
| Dependency | `radix-ui` 1.4.3, `cn` 0.2.2 |
| Versi | next 16.4.5 · react 19.2.3 · TW 4.3.0 · motion 12.12.1 (`adopt/shadcn-ui-ui/apps/v4/package.json#L81-L125`) |
| Lisensi | MIT (`adopt/shadcn-ui-ui/LICENSE.md#L1-L1`) |
| Catatan integrasi | `Switch` default hanya `sm`/`default` (tinggi 1.15rem); tambah `data-[size=default]:h-7 data-[size=default]:w-12` dan bungkus dengan `Label` + deskripsi dalam baris 56px. Daftar toggle memakai map data (ADHD Alarm, Mi Band, Telegram, TTS, Bahasa, Weather) dan satu `Switch` per baris; tidak ada komponen list khusus yang dibutuhkan. |

### 11 Settings & Hardware — status koneksi

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/shadcnblocks-kibo/packages/status/index.tsx#L5-L62` (`Status`, `StatusIndicator`, `StatusLabel`) |
| Alternatif | `adopt/irsyadadl-intentui/src/components/ui/badge.tsx#L42-L44` (`Badge`, ADAPT-LIGHT — dot status disusun sebagai child; tidak ada dot bawaan) |
| Dependency | `@repo/shadcn-ui` `Badge` (`adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/badge.tsx#L28-L44`), `cn`; tanpa paket eksternal |
| Versi | next 16.1.6 · react 19.2.4 · TW 4.2.1 · motion 12.35.1 (`adopt/shadcnblocks-kibo/apps/docs/package.json#L73-L101`); paket status React 19.2.0 (`adopt/shadcnblocks-kibo/packages/status/package.json#L7-L9`) |
| Lisensi | MIT, teks permisif tanpa header SPDX (`adopt/shadcnblocks-kibo/license.md#L1-L3`) |
| Catatan integrasi | `status` sudah bertipe `"online" \| "offline" \| "maintenance" \| "degraded"` (`adopt/shadcnblocks-kibo/packages/status/index.tsx#L5-L7`); `StatusLabel` default berbahasa Inggris, ganti dengan children `Terhubung`/`Terputus`. Tambah `className="[&_span]:motion-reduce:animate-none"` untuk mematikan `animate-ping` (`adopt/shadcnblocks-kibo/packages/status/index.tsx#L22-L27`) sesuai DESIGN-SYSTEM §6; tanpa itu animasi berdenyut terus. Ganti import `@/components/ui/badge` dan `@/lib/utils` ke path proyek. |

### 11 Settings & Hardware — tombol pairing

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/irsyadadl-intentui/src/components/ui/button.tsx#L97-L112` (`Button`) |
| Alternatif | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/button.tsx#L40-L63` (`Button`, ADAPT-LIGHT — tidak punya state pending bawaan) |
| Dependency | `react-aria-components` 1.23.0, `tailwind-variants` 4.0.2, `cn` 0.5.2; file lokal `@/lib/primitive` |
| Versi | next 16.4.6 · react 19.2.6 · TW 4.3.5 · motion 12.38.0 (`adopt/irsyadadl-intentui/package.json#L50-L95`) |
| Lisensi | MIT (`adopt/irsyadadl-intentui/LICENSE#L1-L1`) |
| Catatan integrasi | `Button` sudah menangani `isPending` lewat `pending:opacity-50` (`adopt/irsyadadl-intentui/src/components/ui/button.tsx#L18-L18`) dan slot `loader` (`adopt/irsyadadl-intentui/src/components/ui/button.tsx#L17-L17`); tampilkan spinner di children saat pairing. Tambah className `rounded-[16px] shadow-[0_6px_0_0_#D4CFC5] active:translate-y-[4px] transition-[transform,box-shadow] duration-75 ease-out` agar menjadi tombol tactile; base tidak memuat kelas `transition`, jadi kelas itu ditambahkan lewat className. |

---

## 18 — Overlay: Demo Controls Jury Drawer

### 18 Overlay Demo Controls — drawer

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/drawer.tsx#L7-L134` (`Drawer`, `DrawerTrigger`, `DrawerContent`, `DrawerHeader`, `DrawerTitle`, `DrawerFooter`, `DrawerClose`) |
| Alternatif | `adopt/irsyadadl-intentui/src/components/ui/sheet.tsx#L48-L108` (`Sheet`, `SheetHeader`, `SheetBody`, `SheetFooter`, ADAPT-LIGHT — sheet samping, bukan bottom drawer) |
| Dependency | `vaul` 1.1.2 (`adopt/shadcn-ui-ui/apps/v4/package.json#L106-L106`), `cn` 0.2.2 |
| Versi | next 16.4.5 · react 19.2.3 · TW 4.3.0 · motion 12.12.1 (`adopt/shadcn-ui-ui/apps/v4/package.json#L81-L125`) |
| Lisensi | MIT (`adopt/shadcn-ui-ui/LICENSE.md#L1-L1`) |
| Catatan integrasi | Pakai `Drawer direction="bottom"` + `DrawerContent`; `DrawerContent` membungkus `DrawerPrimitive.Content` dari vaul (`adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/drawer.tsx#L55-L57`). Tambah `rounded-t-[28px]` pada `DrawerContent` (`adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/drawer.tsx#L57-L69`) dan `bg-black/40` pada `DrawerOverlay` (`adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/drawer.tsx#L36-L44`); batasi tinggi `max-h-[70vh]` agar daftar 6 pintasan bisa di-scroll. Tidak ada logika drawer yang perlu diubah. |

### 18 Overlay Demo Controls — daftar pintasan

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/irsyadadl-intentui/src/components/ui/keyboard.tsx#L6-L17` (`Keyboard`) |
| Alternatif | `adopt/keenthemes-reui/registry/bases/radix/ui/kbd.tsx#L3-L26` (`Kbd`, `KbdGroup`, ADAPT-LIGHT — memakai token `cn-kbd` yang harus didefinisikan di tema) |
| Dependency | `react-aria-components` 1.23.0, `cn` 0.5.2 |
| Versi | next 16.4.6 · react 19.2.6 · TW 4.3.5 · motion 12.38.0 (`adopt/irsyadadl-intentui/package.json#L50-L95`) |
| Lisensi | MIT (`adopt/irsyadadl-intentui/LICENSE#L1-L1`) |
| Catatan integrasi | `Keyboard` default `hidden ... lg:inline` (`adopt/irsyadadl-intentui/src/components/ui/keyboard.tsx#L11-L11`); untuk drawer mobile, ganti kelas itu menjadi `inline-flex` di file (satu baris). Susun baris `flex items-center justify-between` berisi label pintasan dan `Keyboard`/`Kbd`. Tidak ada komponen list pintasan utuh; daftar adalah komposisi. |

### 18 Overlay Demo Controls — tombol trigger

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/button.tsx#L40-L63` (`Button`) |
| Alternatif | `adopt/irsyadadl-intentui/src/components/ui/button.tsx#L97-L112` (`Button`, ADAPT-LIGHT — state `isPending` dan `loading` tersedia) |
| Dependency | `class-variance-authority` 0.7.1, `radix-ui` 1.4.3, `cn` 0.2.2 |
| Versi | next 16.4.5 · react 19.2.3 · TW 4.3.0 · motion 12.12.1 (`adopt/shadcn-ui-ui/apps/v4/package.json#L81-L125`) |
| Lisensi | MIT (`adopt/shadcn-ui-ui/LICENSE.md#L1-L1`) |
| Catatan integrasi | Gunakan `Button` `size="lg"` sebagai pemicu `DrawerTrigger asChild`; tambah `rounded-[16px]` dan hard shadow tactile. Teks `🎬 Demo` + ikon Lucide `Clapperboard`; posisi fixed kanan-bawah diatur wrapper, bukan di file button. `asChild` sudah didukung lewat `Slot.Root` (`adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/button.tsx#L46-L50`). |

---

## Micro-interaction pada komponen terpilih

Dipetakan terpisah dari komponen; Grup B tetap pemilik analisis motion mendalam.
Semua nilai di bawah dibaca dari kelas di file sumber.

| Komponen | Sumber | Trigger | Durasi/easing | Reduced motion | Haptic |
|---|---|---|---|---|---|
| Drawer overlay + content | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/drawer.tsx#L36-L69` (`DrawerOverlay`, `DrawerContent`) | `data-state=open/closed` | `animate-in`/`animate-out` + `fade-in-0`/`fade-out-0`; tanpa nilai durasi eksplisit | TIDAK ADA di file | TIDAK ADA |
| Tombol shadcn hover/press | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/button.tsx#L7-L7` (`buttonVariants`) | hover, focus-visible, disabled | `transition-all`; tanpa durasi/easing eksplisit | TIDAK ADA di file | TIDAK ADA |
| Tombol intentui pressed/pending | `adopt/irsyadadl-intentui/src/components/ui/button.tsx#L13-L18` (`buttonStyles`) | `pressed:`, `pending:`, `disabled:` | tidak ada kelas `transition`; `pending:opacity-50`; tanpa durasi eksplisit | TIDAK ADA di file | TIDAK ADA |
| Switch thumb | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/switch.tsx#L24-L29` (`SwitchPrimitive.Thumb`) | checked/unchecked | `transition-transform`; tanpa durasi eksplisit | TIDAK ADA di file | TIDAK ADA |
| OTP caret | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/input-otp.tsx#L60-L64` (`InputOTPSlot`) | slot aktif | `animate-caret-blink duration-1000` | TIDAK ADA di file | TIDAK ADA |

Catatan: DESIGN-SYSTEM §4 mewajibkan `transition-[transform,box-shadow] duration-75
ease-out` dan melarang `transition-all`; DESIGN-SYSTEM §6 mewajibkan
`MotionConfig reducedMotion="user"`. Tidak satu pun file di tabel ini memuat
`motion-reduce:` atau `navigator.vibrate`; karena itu verdict komponen turun ke
ADAPT-LIGHT atau ADAPT, dan kelas tersebut ditambahkan lewat props atau satu baris edit.

---

## Cek akhir

- Validasi sitasi: `python3 docs/ui-component-map/_validate_citations.py docs/ui-component-map/A-primitives.md`
  → 119 sitasi, 0 error, 0 warning.
- Larangan hedge: `rg -ni 'sepertiny[a]|mungk[i]n|biasany[a]|presumabl[y]' docs/ui-component-map/A-primitives.md`
  → nihil (exit 1).
