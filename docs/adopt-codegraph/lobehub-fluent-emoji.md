# lobehub-fluent-emoji

**Niche:** Komponen React tipis untuk menampilkan **Microsoft Fluent Emoji** (3d/flat/modern/mono/anim) dari karakter emoji, dengan aset diambil dari CDN npm, bukan dibundel. Repo juga berisi generator yang memecah aset animasi ke empat paket berdasarkan rentang codepoint, plus situs galeri. Kode sangat kecil; nilai repo ada di konvensi URL/aset dan kompatibilitas `next/image`.

**Stack:** TypeScript, React (`'use client'`, `forwardRef`-style `ref` prop), `url-join`, `glob` + `p-map` untuk script aset, docs app Next-style. Aset `.webp`/`.svg` berada di paket `@lobehub/fluent-emoji-*`.

**Entry point:** `src/index.ts` → re-export `FluentEmoji` dan `getFluentEmojiCDN`; komponen utama `src/FluentEmoji/index.tsx:43`.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `FluentEmojiProps` | `src/FluentEmoji/index.tsx:8-41` | `emoji`, `type`, `size`, `cdn`, `as`, `unoptimized` |
| `FluentEmoji` | `src/FluentEmoji/index.tsx:43` | Merender `<img>`/komponen custom dari URL CDN |
| `getFluentEmojiCDN` | `src/getFluentEmojiCDN/index.tsx:26-31` | Resolusi URL; default `3d` + `aliyun` |
| `ALIYUN_ICON_CDN`/`UNPKG_ICON_CDN` | `src/getFluentEmojiCDN/index.tsx:18-21` | Dua sumber: npmmirror vs unpkg |
| `EmojiType` | `src/getFluentEmojiCDN/utils.ts:1` | `anim`, `flat`, `modern`, `mono`, `3d` |
| `genEmojiUrl` | `src/getFluentEmojiCDN/utils.ts:25-55` | Pilih ekstensi + nama paket per tipe |
| `emojiToUnicode` | `src/getFluentEmojiCDN/utils.ts:8-10` | Codepoint hex digabung `-` menjadi nama file |
| `emojiAnimPkg` | `src/getFluentEmojiCDN/utils.ts:12-23` | Bagi animasi ke `anim-1..4` via batas codepoint |
| `groupAnim` | `scripts/groupAnim.ts:1-50` | Hapus lalu salin ulang aset ke paket anim1–4 |

**Alur kerja singkat:**
1. Consumer menulis `<FluentEmoji emoji="😄" type="3d" size={40} />` (`index.tsx:8-41`).
2. `getFluentEmojiCDN(emoji, {type, cdn})` dipanggil (`index.tsx` via import `:5`).
3. `genEmojiUrl` mengubah emoji → codepoint (`utils.ts:8-10`) dan memilih `webp` untuk `anim`/`3d`, `svg` lainnya (`:26`).
4. Paket aset dipilih: `@lobehub/fluent-emoji-3d|flat|modern|mono` atau `anim-1..4` (`:28-55`).
5. URL dirakit lewat `urlJoin` ke npmmirror/unpkg (`index.tsx:18-21`).
6. `type="pure"` melewati gambar dan merender karakter emoji native (`index.tsx:33`).

**Yang menarik / gotcha:**
- Nama file = urutan codepoint, sehingga emoji ZWJ/sequence bergantung pada representasi string; `isFlagEmoji` ada (`utils.ts:3-6`) tetapi tidak dipakai di `genEmojiUrl` — flag bisa salah resolve.
- Emoji animasi dipisah ke 4 paket dengan perbandingan **string** codepoint (`utils.ts:14-21`), duplikat logikanya di `scripts/groupAnim.ts:11-23` — dua sumber kebenaran yang mudah berbeda.
- Default CDN `aliyun` (npmmirror) di-hardcode (`src/getFluentEmojiCDN/index.tsx:6-11,27`); untuk audiens non-Cina biasanya perlu `cdn="unpkg"`.
- Seluruh aset ada di npm package eksternal, bukan repo; clone repo tidak memberi emoji apa pun kecuali menjalankan script aset.
- Tidak ada test pada komponen maupun resolver URL.

**Relevansi untuk Family Travel Co-Pilot:** Berguna untuk ikon suasana/destinasi (pantai, pesawat, keluarga) dengan kualitas Fluent; adopsi `FluentEmoji` langsung dengan `cdn="unpkg"`, jangan tiru skema pembagian paket animasi. Perhatikan biaya request CDN untuk grid emoji besar.
