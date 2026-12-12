# Plan — 03 Onboarding Step 2: Roster Keluarga (`/setup/2`)

**Goal:** Host menambah 1–7 **Member** (total maks 8) dengan kelompok usia dan chip
kebutuhan khusus, tersimpan langsung di `pb.setup`, plus PTT `VoiceSetupButton`.

**Spec:** `docs/prompts/pages/03-setup-2.md` §1–§8 · `docs/prompts/STACK-CONTRACT.md` §3–§5, §8
**Reuse (Step 1):** `StepShell`, `VoiceSetupButton`, `useVoiceFill`, `lib/setup-draft.ts`,
`lib/i18n.ts`, `lib/api.ts`, `components/ui/button.tsx`, `OfflineBanner`, `Toaster`.

## File map (1 file = 1 responsibility)

| File | Action | Responsibility | Est. lines |
|---|---|---|---|
| `app/setup/2/page.tsx` | replace (33 → 5) | Server Component tipis → `<SetupStep2 />` | 5 |
| `app/setup/3/page.tsx` | create | Placeholder navigasi `Next` (brief 04 menggantikan) | ~28 |
| `components/setup/SetupStep2.tsx` | create | Screen: draft state, host card, list, add/cap, PTT, Prev/Next | ≤ 180 |
| `components/setup/MemberCard.tsx` | create | 1 kartu **Member**: nama, peran, usia, chip, hapus 44×44 | ≤ 90 |
| `components/setup/AddMemberForm.tsx` | create | Form tambah cepat: nama + peran + usia + chip + error inline | ≤ 150 |
| `components/setup/SpecialNeedsChips.tsx` | create | Multi-select chip (`aria-pressed`), adaptasi `tag-group` | ≤ 80 |
| `lib/setup-draft.ts` | modify | Domain roster: `SetupMemberRole`, `SPECIAL_NEEDS`, cap, validasi, toggle | +40 |
| `lib/i18n.ts` | modify | 23 key copy EN/ID (judul, peran, usia, chip, error, aria) | +46 |

No new hook file: roster state lives in `SetupStep2` (5 field/3 handler); pure rules live in
`lib/setup-draft.ts`. A `useSetupRoster` hook would only wrap `useState` — YAGNI.

## `pb.setup.members` shape (already normalized by `loadDraft`)

```json
{ "displayName": "Anak", "role": "anak", "ageGroup": "KID", "specialNeeds": ["mabuk-darat"] }
```

- `SetupMemberRole = "ibu" | "anak" | "lainnya"`; `role` stored as lowercase string.
- `ageGroup: AgeGroup` = `ADULT | KID | TODDLER | SENIOR` (`lib/types.ts`).
- `specialNeeds: string[]` ∈ `mabuk-darat | alergi | jadwal-susu-obat | stroller`.
- `spec.setup.members` tidak memuat host; host = `displayName`/`role` Step 1 (locked).

## Domain helpers (lib/setup-draft.ts)

```ts
export type SetupMemberRole = "ibu" | "anak" | "lainnya";
export const SPECIAL_NEEDS = ["mabuk-darat","alergi","jadwal-susu-obat","stroller"] as const;
export const MAX_ADDITIONAL_MEMBERS = 7;               // 7 tambahan + 1 host = 8
export function validateMemberName(name: string): "required" | "max" | null; // ≤ 40
export function defaultAgeGroup(role: SetupMemberRole): AgeGroup;            // anak→KID, else ADULT
export function toggleSpecialNeed(needs: string[], need: string): string[];
export function withMember(members: SetupMember[], member: SetupMember): SetupMember[]; // cap-safe
export function withoutMember(members: SetupMember[], index: number): SetupMember[];
export function isRosterFull(members: SetupMember[]): boolean;
```

## `adopt/*` mapping

| Kebutuhan | Sumber | Target |
|---|---|---|
| Multi-select chip | `adopt/irsyadadl-intentui/src/components/ui/tag-group.tsx#L16-L60` | `SpecialNeedsChips.tsx` — ganti `selected:` react-aria dengan `aria-pressed` + token `--accent-voice-soft`; tanpa react-aria (tidak perlu dependency baru) |
| Array tambah/hapus + validasi per baris | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/examples/form-rhf-array.tsx#L46-L160` | `AddMemberForm.tsx` + `MemberCard.tsx`: id per baris, error per baris, tombol hapus `aria-label`, fokus pindah setelah hapus; tanpa react-hook-form/zod |
| PTT + toast | `VoiceSetupButton` + `adopt/emilkowalski-sonner` | dipakai apa adanya; `onFilled` → `draftFromVoice` |

## State → UI

| State | Implementasi |
|---|---|
| ideal | host card terkunci + kartu **Member** + chip aktif |
| loading | `VoiceSetupButton` internal (`recording`/`filling`) |
| error | `validateMemberName` → `role="alert"` + fokus input (`AddMemberForm`) |
| offline | `OfflineBanner` global; roster tetap lokal (tanpa network) |
| empty | solo host + kartu dashed "Tambah anggota keluarga" |

## AC trace

| AC | Bukti rencana |
|---|---|
| 1 stepper 2/4, host locked, add ≥44px | `StepShell step={2}`; kartu host tanpa tombol hapus; `min-h-14` |
| 2 tambah Ibu+Anak, chip mabuk-darat, reload | `withMember` + `saveDraft`; `loadDraft` di mount |
| 3 hapus + fokus aman | `withoutMember` + `focusRef` → `remove-member-{i}` / `add-member-button` |
| 4 cap 8 | `isRosterFull` → tombol disabled + notice `role="status"` |
| 5 solo host Next/Prev | `router.push("/setup/3")` / `"/setup/1"`, `saveDraft({lastStep:2})` |
| 6 PTT mock | `VoiceSetupButton` → `api.voiceSetupFill` → `draftFromVoice` |
| 7 360×740, 44px, keyboard | `max-w-[480px]`, chip `min-h-11`, hapus `size-11`, ring 2px |
