# Pairing portal reference notes

**Reference inspected:** https://gojoxkaguya-pairing.vercel.app/ on 2026-12-05.

## Observed design and features

- Dark cosmic starfield background with neon accents, glass-like cards, a compact header, and a central hero block.
- Three-step flow for server, number, and code; a server selector; phone-number normalization; pairing-code generation; copy controls; visible expiry/countdown; and WhatsApp setup instructions.
- Summary tiles, a telemetry panel, help/FAQ content, command links, language selector, dark/light theme toggle, and an install-app affordance.
- The language selector offered English, Hinglish, and Bangla. The redesigned bot portal provides English and Roman Urdu.
- The QR utility accepts arbitrary text or a link. Its on-page notice says it is not a WhatsApp authentication QR; WhatsApp account linking uses the pairing code.

## Adaptation choices

- Keep the visual direction and relevant pairing utilities but use ALONE MD BOT branding. Do not copy the reference’s Gojo identity, creator-specific links, or customization popup/feature.
- This bot has one Express/Baileys process, so do not fabricate a server pool, capacity figures, visitor counts, or remote network telemetry. The redesigned page reports only local backend state, active linked sessions, pending pairs, and process uptime.
- The generic QR API is rate-limited and clearly separated from account linking. The existing website pairing start/status flow and short-lived code remain the authentication path.

## Saved screenshots

- `/home/ubuntu/screenshots/gojoxkaguya-pairing__2026-12-05_15-46-55_5340.webp` — main pairing layout.
- `/home/ubuntu/screenshots/gojoxkaguya-pairing__2026-12-05_15-48-01_2751.webp` — QR utility expanded.
- `/home/ubuntu/screenshots/gojoxkaguya-pairing__2026-12-05_15-49-20_6491.webp` — light theme and language selector.
