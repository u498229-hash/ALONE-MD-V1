# Skip Ki Gayi 36 Commands — Wajah Ke Sath

## 1) Aapke bot mein already maujood (20) — dobara add nahi kiya
`1917`, `arena`, `blackpink`, `devil`, `fire`, `getpp`, `glitch`, `hacker`, `ice`,
`impressive`, `leaves`, `light`, `matrix`, `metallic`, `moon`, `neon`, `purple`,
`sand`, `snow`, `thunder`

Ye sab already `commands/` folder mein dynamic plugin ke tor par kaam kar rahe hain.

## 2) ProBoy ke apne internal database/sudo system se tightly judi (11)
`autoreact`, `autoreply`, `autostatus`, `ban`, `banlist`, `firstmessage`,
`listsudo`, `publish`, `removesudo`, `setsudo`, `unban`

Wajah: Ye `../../database` aur `../../utils/*` (ProBoy ka apna schema) use karte hain
jo aapke bot ke `database/db.js` se match nahi karta. Blind port karne se ye
silently fail ya crash ho sakte hain.

## 3) Group-settings jo aapke database schema mein nahi hain (8)
`antibadword`, `antibot`, `antifake`, `antispam`, `antiviewonce`, `autosticker`,
`goodbye`, `setgoodbye`

Wajah: same — ProBoy ke apne `defaultGroupSettings` database schema par depend
karte hain jo aapke bot mein nahi hai.

## 4) ProBoy ke apne plugin-loader/UI system se judi (5)
`install`, `bugmenu`, `list`, `menuinfo`, `groupstats` / `myactivity`

Wajah: `../../handler`, `../../utils/commandLoader`, `../../utils/ui`,
`../../utils/groupstats` — ye files ProBoy ke apne architecture ke sath
hard-wired hain.

## 5) Khaas tor par khatarnak / duplicate (5)
- **`update`** — Ye poori bot ki files ko ProBoy ke GitHub ZIP se **overwrite**
  kar deta hai (config/database ko chhod kar). Agar chalaya to aapka
  poora bot ProBoy ke code se replace ho sakta hai. **Isliye skip kiya.**
- **`delete`** — Aapke bot mein already `.delete`/`.del` (admin.js) command
  maujood hai, naam clash ho raha tha.
- **`connect`** — ProBoy ke apne multi-session manager (`globalThis.ProBoySessionManager`)
  par depend karta hai, jo aapke bot mein exist nahi karta.
- **`proboyai`** — Ek "self-coding AI" jo khud commands/*.js files likh kar bot
  folder mein save karta hai. Bohot powerful/risky, aur aapke bot mein already
  simple AI commands (claude, chatgpt waghera) maujood hain.
- **`github`** — Hardcoded ProBoy ke apne GitHub repo (`proboy315/ProBoy-MD`)
  ki info dikhata, aapke bot ke context mein bemani hai.

---

**Total: 36 commands na add ki gayi.** Agar in mein se koi bhi chahen (jaise
`ban`/`unban` ke liye database schema banwa kar), bata dein — main unhe alag se
integrate kar sakta hoon.
