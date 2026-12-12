# grammyjs-grammY

**Niche:** Framework bot Telegram untuk Deno/Node/browser — inti kecil (`Bot` + `Composer`) dengan model **middleware berlapis** seperti Express/Koa, tipe context yang diturunkan dari filter (`ctx.match` hanya ada setelah `bot.hears`, dst.), dan adaptor webhook per framework. Targetnya developer yang butuh bot Telegram terketik kuat tanpa framework besar. Posisi: **library/framework nyata**, pesaing utama `telegraf`.

**Stack:** TypeScript (dikompilasi ke Deno + Node), tanpa runtime dependency untuk inti · `grammy` types dari `@grammyjs/types` · test pakai runner bawaan Deno (`deno test`) di folder `test/`.

**Entry point:** `src/mod.ts` (barrel publik) · `src/bot.ts:161` `Bot` (extends `Composer`) · `src/composer.ts:190` `Composer` · `src/context.ts` `Context` + tipe turunan filter.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `Bot` | src/bot.ts:161-... | memegang token, `botInfo`, `on`/`reaction` override yang mencatat `observedUpdateTypes` |
| `botInfo` getter | src/bot.ts:256-263 | melempar error tegas bila `init()` belum dipanggil |
| `start` | src/bot.ts:430 | long polling / webhook bootstrap |
| `Composer` / `use` | src/composer.ts:190, 229 | rantai middleware + filter |
| `CommandMiddleware`, `ReactionMiddleware`, `ChatTypeMiddleware` | src/composer.ts:1043, 1054, 1153 | tipe per jenis filter |
| `HearsContext`, `CommandContext`, `ReactionContext`, `ChatTypeContext` | src/context.ts:4994, 5012, 5112, 5180 | context yang menyempit sesuai filter |
| `Api` / `RawApi` | src/core/api.ts:65; src/core/client.ts:25 | wrapper method Telegram + transformer request |
| `webhookCallback` | src/convenience/webhook.ts:132 | adaptor webhook (framework-agnostik) |

**Alur kerja singkat:**
1. `new Bot(token)` membuat `Api` via `createRawApi`, menyimpan `raw`, `use`, dan daftar transformer (src/core/api.ts:112-126).
2. Semua handler didaftarkan lewat `bot.on(filter, ...mw)`, `bot.command`, `bot.hears`, `bot.callbackQuery`; tiap `on` mencatat jenis update yang diamati (src/bot.ts:268-275).
3. `bot.start()`/`webhookCallback` mengambil update dari Telegram (src/bot.ts:430, src/convenience/webhook.ts:132).
4. Update dibungkus `Context`; filter menyempitkan tipe (`CommandContext` dst. di src/context.ts:4994-5180) lalu `Composer.use` menjalankan rantai middleware (src/composer.ts:229).
5. Outbound lewat `Api`/`RawApi` (src/core/api.ts:65, src/core/client.ts:25) dengan transformer yang bisa dipasang user untuk retry/logging.

**Yang menarik / gotcha:**
- Desain tipe adalah produk utamanya: `bot.hears(...)` baru memberi `ctx.match` — dijaga oleh `test/context.type.test.ts` dan `test/composer.type.test.ts`, jadi tipe ikut diuji, bukan hanya runtime.
- `botInfo` getter sengaja melempar error dengan pesan instruktif ("call `await bot.init()`") alih-alih mengembalikan `undefined` (src/bot.ts:256-263) — pola pesan error yang layak ditiru.
- Test sangat tebal untuk library sekecil ini: `test/bot.test.ts`, `test/composer.test.ts`, `test/composer.type.test.ts`, `test/context.test.ts`, `test/core/client.test.ts`, `test/convenience/webhook.test.ts`, `test/convenience/session.test.ts`.
- `src/core/api.ts` sangat besar (ratusan method hasil generate dari skema Bot API) — jangan diedit manual per method; kontribusi sebaiknya di lapisan `Composer`/`Context`.

**Relevansi untuk Family Travel Co-Pilot:** tiru **context yang menyempit per filter** dan pesan error instruktif; itu pola yang membuat API mudah dipakai LLM maupun manusia. Secara fungsi, bot Telegram hanya relevan jika Co-Pilot butuh kanal chat.
