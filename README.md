# You Are My 2027 — Romantic New Year Surprise Website ❤️

An original, mobile-first, interactive 8-scene New Year 2027 surprise website inspired by cinematic paper lanterns, fireworks, personal letters, and emotional photo storytelling.

## Quick Start

```bash
npm install
npm run dev
```

Open:
- **Recipient Experience:** `http://localhost:5173/#/`
- **Private Creator Dashboard:** `http://localhost:5173/#/create`

The recipient never sees any editing interface or dashboard links.

## Features Included

### 8 Full-Screen Interactive Scenes
1. **The Welcome Experience** — Twinkling starfield, golden dust, swaying paper lantern, staggered romantic intro, and glowing CTA button that launches the lantern & fades in music.
2. **A Letter From My Heart** — Sealed wax-stamp envelope that opens into your editable love letter with smooth paragraph reveals.
3. **Three Wishes For You** — Three interactive firework rockets; tapping each launches it with sound + real Canvas 2D fireworks and reveals an editable wish.
4. **My Three Promises To You** — Interactive party popper that bursts golden & pink confetti and floats out three editable love notes.
5. **Our First Toast of 2027** — Two animated champagne flutes with rising bubbles; tapping clinks them together with a crystalline chime & sparkle burst.
6. **Our Little World (Photo Gallery)** — Real uploaded photos only (no stock images). Three glowing lanterns open to reveal featured Polaroid photos with custom captions, followed by a full animated Memory Wall (10–15+ photos) with tap-to-zoom lightbox.
7. **Our Future Together** — Twilight horizon illustration of two silhouettes walking hand-in-hand toward the light alongside three editable future plans.
8. **The Final Reveal** — Continuous fireworks, rising golden lanterns, floating uploaded photos, staggered emotional reveal, and **Replay Our Little Story**.

### Private Creator Dashboard (`/#/create`)
- Edit names, nickname, anniversary date, welcome message, love letter, wishes, promises, toast, photo captions, future plans, and final message.
- Upload multiple JPG/JPEG/PNG/WEBP photos (10–15+ supported) with automatic aspect-ratio-preserving optimization, previews, captions, reordering, replace, remove, and lantern featuring.
- Upload a custom MP3 background track with smooth fade-in (plus a subtle celestial ambient pad fallback when no MP3 is uploaded).
- Toggle music, sound effects, fireworks, floating hearts, and animation intensity.
- Local persistence via **IndexedDB** (no 5MB `localStorage` limit) + JSON backup export/import.

## Cross-Device Sharing Setup (Supabase)

Local preview mode works immediately with zero configuration. To share a **unique permanent link** (`https://your-site.com/#/s/<id>`) that loads your photos, music, and messages on any device without login:

1. Create a free project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](./supabase/schema.sql) inside the Supabase **SQL Editor**.
3. Copy `.env.example` to `.env` and fill in your credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   VITE_SUPABASE_BUCKET=memories
   ```
4. Restart the dev server (or deploy to Vercel/Netlify with those environment variables).
5. Open `/#/create` → **Share & Backup** → **Publish & Generate Link**.

## Production Build

```bash
npm run build
npm run preview
```
