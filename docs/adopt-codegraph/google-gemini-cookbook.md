# google-gemini-cookbook

**Niche:** Kumpulan resmi resep Gemini API berbentuk **notebook + quickstart script** (Live API, Lyria realtime, file API, translation, dsb.), plus tooling repo yang menjalankan/melint notebook-notebook itu. Targetnya developer yang ingin contoh kerja, bukan library. Posisi ekosistem: **contoh/dokumentasi hidup** — nilainya di pola berulang, bukan di API baru.

**Stack:** Python 3 + `google-genai` SDK (`from google import genai`, `types`) · `pyaudio` untuk Live API audio · Jupyter `.ipynb` · tooling internal Python murni (`nbformat`-style linter/executor) tanpa framework.

**Entry point:** tidak ada satu entry point. Dua hal yang layak disebut entry:
- Contoh: `quickstarts/file-api/sample.py:15` (`genai.Client` + `generate_content`), `quickstarts/Get_started_LiveTranslate.py`, dst.
- Tooling: `tools/nblint/linter.py:80` `NotebookLinter`, `tools/nb_tester/cli.py:406` `main`, `tools/check_all_links.py:607` `main`.

**Pola berulang (bukan daftar contoh):**
| Pola | Contoh lokasi | Inti |
|---|---|---|
| Client singleton dari env | quickstarts/file-api/sample.py:15-19; quickstarts/Get_started_LyriaRealTime.py:53-62 | `api_key = os.environ.get("GEMINI_API_KEY") or ...` lalu `genai.Client(...)`; Lyria memaksa `http_options={'api_version':'v1alpha'}` |
| Satu panggilan `generate_content` + `types.GenerateContentConfig` | quickstarts/Get_started_LiveAPI_NativeAudio.py:56+ (`system_instruction`, `CONFIG`) | konfigurasi model selalu lewat objek `types`, bukan argumen tersebar |
| Loop streaming async (Live API) | quickstarts/Get_started_LiveAPI.py:282 `send_text`, :296 `send_realtime`, :238 (konstanta audio) | `client.aio.live.connect(model=..., config=CONFIG)` lalu dua task: kirim chunk, terima respons |
| Format audio eksplisit | quickstarts/Get_started_LiveTranslate.py:138 `receive_responses` | sample rate/channel/chunk jadi konstanta modul, bukan magic number di dalam loop |
| Notebook = sel lisensi + kode + "next steps" | tools/nblint/rules/structure.py:75 `check_license_cell`, :? `check_next_steps` | struktur notebook dipaksa oleh rule, bukan konvensi |

**Alur kerja singkat:**
1. Developer membuka notebook/quickstart, set `GEMINI_API_KEY` (quickstarts/file-api/sample.py:15-19).
2. Buat `genai.Client`; untuk fitur eksperimental tambahkan `api_version: v1alpha` (quickstarts/Get_started_LyriaRealTime.py:59-62).
3. Panggil `client.models.generate_content(...)` atau `client.aio.live.connect(...)` dengan `types.*Config` (quickstarts/Get_started_LiveAPI.py:238-296).
4. Untuk Live API, jalankan TaskGroup: satu task `send_realtime`, satu task `receive` (quickstarts/Get_started_LiveAPI_NativeAudio.py:50-62 + `AudioLoop.run`).
5. Sebelum commit, CI menjalankan `nblint` (tools/nblint/linter.py:148 `lint_file`: exclusion → parse JSON → redirect stub → rules) dan `nb_tester` yang mengeksekusi sel (`tools/nb_tester/executor.py:84` `NotebookExecutor`).
6. `tools/check_all_links.py:607` memverifikasi semua link README/notebook masih hidup (ada test: `tools/test_check_all_links.py`).

**Yang menarik / gotcha:**
- Bagian yang paling bisa dipelajari justru **tooling-nya**, bukan contohnya: `NotebookLinter` memperlakukan notebook sebagai artefak yang bisa rusak — cek `is_valid_json`, deteksi "redirect stub" dari kata kunci + jumlah sel (tools/nblint/linter.py:106-126), lalu rule per sel.
- Ada pengecualian file yang dicocokkan dengan `excl in normalized_str` (substring, bukan path) — mudah over-match (tools/nblint/linter.py:141-144).
- Quickstart Live API adalah script panjang dengan I/O audio langsung; tidak ada abstraksi "client wrapper", jadi copy-paste antar contoh besar. Ini memang contoh, bukan fondasi.
- Test hanya ada di tooling (`tools/test_check_all_links.py`), nol test untuk contoh — wajar, tapi berarti contoh bisa basi tanpa alarm kecuali `nb_tester` dijalankan.

**Relevansi untuk Family Travel Co-Pilot:** tiru pola **`types.Config` + system_instruction sebagai satu objek** dan disiplin "contoh harus dieksekusi CI". Abaikan tooling notebook (kita tidak memakai Jupyter).
