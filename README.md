# ALONE MD Bot

WhatsApp multi-device bot (Node.js, Baileys). The existing bot structure and command plugins are retained; new WhatsApp sessions are paired through the bot's website rather than a Telegram pairing bot.

## Requirements

- Node.js 18 or newer and npm.
- Internet access for WhatsApp and commands that call third-party APIs.
- No Telegram bot token is required to start or pair WhatsApp.

## Install and start

1. In the project directory, install dependencies:

   ```sh
   npm ci
   ```

2. Start the bot:

   ```sh
   npm start
   ```

3. Open `http://localhost:3000/` on the bot host, or open the deployed bot's HTTPS URL. Enter your own WhatsApp number with its country code, request a code, and follow the WhatsApp instructions shown on the page.

4. In WhatsApp, go to **Settings → Linked devices → Link a device → Link with phone number instead**, then enter the displayed code. Pairing codes expire after two minutes. Keep the code private.

The website and API are served by the same Express process. If exposing the pairing page over the internet, put the bot behind HTTPS and restrict access to people who are authorized to link a WhatsApp account. Pairing starts are rate-limited to three attempts per IP address every 15 minutes. If using a trusted reverse proxy that overwrites forwarded IP headers, set `TRUST_PROXY=1` so the limiter can identify visitor IPs; leave it unset otherwise. `/healthz` and `/ping` provide basic service checks.

## What was repaired

- Restored routing for executable command plugins that were present but previously ignored, including aliases; repaired legacy command context, quoted-message/media and group-admin data passed to plugins.
- Fixed the missing dependency/version mismatch and repaired premium persistence and several broken utility/media/list commands.
- Fixed prefix, anti-call, and uninstall config/file paths; enforced owner-only dispatch for sensitive commands, including `.boom`/`.spam` aliases.
- Replaced Telegram-dependent pairing startup with a browser pairing page and scoped status/code API. Pairing codes are not written to server logs.
- Pair-code startup fetches the current WhatsApp Web client version and waits for Baileys' pairing-ready event before requesting a code. If WhatsApp rate-limits the version lookup (HTTP 429), it uses a last-known revision; `WA_WEB_VERSION` can override that fallback. Other stale-version lookup failures are rejected. It returns the exact eight-character code to the page, times out cleanly, and reports actionable server-side failures. Baileys uses a separate silent logger so it cannot disable the app's Render logs; pairing errors include the remote status and are logged with phone and code redaction. The code is displayed on the website; it is not sent as an SMS or chat message.

Run the offline pairing API regression tests with `npm test`. These verify the website/status flow with a mock WhatsApp backend; they do not sign in to a real WhatsApp account.

`ADDED_COMMANDS.md` lists the imported ProBoy command set. `SKIPPED_COMMANDS.md` describes source commands intentionally not ported because they require a different database/loader architecture, duplicate existing functionality, or are unsafe. Bulk-SMS commands are blocked.

## Important notes

- Do not share WhatsApp session credentials or a generated pairing code.
- Downloader, AI, image, and lookup commands depend on third-party services and may stop working if those services change, rate-limit requests, or require an account/API key. Local command routing and adapters are repaired, but external service uptime cannot be guaranteed.
- Live WhatsApp sign-in and external API calls were not performed during these local code checks. A successful `/healthz` response confirms the web process is running, not that WhatsApp is linked.

## Pairing portal design

The refreshed pairing portal is inspired by the layout and interaction patterns of the [Gojo X Kaguya Pairing Portal](https://gojoxkaguya-pairing.vercel.app/). This bot uses its own ALONE MD BOT identity and backend. The redesign intentionally omits bot customization, the reference creator’s branding and links, and simulated multi-server or visitor counts. Server status, active linked-account count, pending requests, and uptime come from this one Express/Baileys process.

The QR text utility creates a generic QR image for text or a link; it is not a WhatsApp authentication QR. Pairing continues to use the temporary WhatsApp code. The page also offers dark/light themes, English/Roman Urdu labels, a small installable app shell, a pairing guide, and an FAQ. The cached page shell may display offline, but pairing and QR endpoints still require the bot server to be reachable.

The generic QR API accepts up to 500 characters and is limited to 20 requests per IP address per minute. Pairing starts retain the existing limit of three requests per IP address every 15 minutes.
