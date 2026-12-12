# Unrestricted Reuse of `adopt/*` Repositories

We allow copying and adapting code directly from any repository in `adopt/*` regardless of its license status, overriding the earlier license blocks in `docs/adopt-audit/SUMMARY.md` §2.3 and `docs/prompts/adopt-to-copilot-prompts.md` (which blocked repos without a `LICENSE` file such as `PankajKumardev-ai-voice-agent`, `David-Pjs-Aide`, `Crowdsense`, `vercel-ai-sdk-rag-starter`, `smarts-uz-js-next-pwa-serwist`, and GPLv2 `binwiederhier-ntfy`). We make this trade-off to maximize implementation speed and avoid reinventing existing components within the 48-hour hackathon window.

## Considered Options

- **Strict MIT/Apache-2.0 only**: Safe for commercial/public redistribution, but forces clean-room rewrites of voice, vision overlay, PWA offline/BLE, and notification patterns already on disk.

## Consequences

- `docs/prompts/STACK-CONTRACT.md` §2 ("Lisensi: diabaikan") is the single source of truth; conflicting license-block rules in `adopt-audit/SUMMARY.md` and `adopt-to-copilot-prompts.md` must be removed.
- If this prototype is ever commercialized or redistributed beyond the hackathon, copied files from unlicensed or GPLv2 repos must be audited and replaced first.
