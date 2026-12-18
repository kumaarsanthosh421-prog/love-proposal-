# Love Proposal Website

A mobile-first, romantic Love Proposal website built with React, Vite, TypeScript, Tailwind CSS, Framer Motion, and Supabase.

## Features
- **Public Experience (`/` or `/for/<romantic-slug>`)**
  - Optional passcode lock screen (`VITE_PASSCODE`) with `passcode_hint`
  - Dark-rose beating envelope intro (`"Oru surprise irukku..."` / `"Open pannunga"`) with confetti & background music
  - Hero with both names, her birthday (DOB), the date you met, and a live ticking togetherness counter
  - Memories Timeline (alternating desktop / single-column mobile) with stacked polaroids & swipeable lightbox
  - **2-Page Photo Album** for uploading and browsing all of your photos across Page 1 & Page 2
  - Reasons I Love You cards
  - **6-Page Interactive Love Letter** with page-by-page typewriter reveal
  - Playful Proposal section (growing **Yes** button, runaway & shrinking **No** button with Tanglish messages, heart confetti, `"Forever starts now"` screen, and response tracking)
- **Admin Dashboard (`/admin`)**
  - Supabase email + password sign-in (with Local Preview Mode via IndexedDB when `.env` is not set yet)
  - Full editors for **Site & Hero** (names, DOBs, met date, romantic `/for/...` URL customizer, music), **6-Page Letter**, **2 Photo Pages**, **Timeline Memories**, **Reasons**, and **Her Answer**

## Setup & Deploy

1. **Supabase:**
   - Open Supabase Dashboard > **SQL Editor** > paste `supabase-schema.sql` > **Run**.
   - Go to **Authentication > Users** > **Add user** (your admin email + password).
   - Go to **Authentication > Providers > Email** > turn **Allow new users to sign up** **OFF**.

2. **Environment Variables:**
   - Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and optionally `VITE_PASSCODE`.

3. **Run Locally:**
   ```bash
   npm install
   npm run dev
   ```

4. **Deploy (Vercel / Netlify):**
   - `vercel.json` and `public/_redirects` are already included so `/admin` and `/for/<slug>` work cleanly on refresh.
   - Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (and optional `VITE_PASSCODE`) in your hosting provider's Environment Variables.
