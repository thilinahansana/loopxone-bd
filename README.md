# A World Made for My Love

A birthday website for My Love (January 5, 2027) with two separate experiences:

| Experience | Route | Access |
|---|---|---|
| **Our Little Universe** (private, romantic) | `/private`, `/private/*` | Her only: secret word, signed session cookie |
| **Celebrate My Love** (public celebration and the home page: `/` redirects here) | `/birthday`, `/birthday/*` | Everyone. Links to Our Little Universe from the nav, a section after the dedication, and the footer |
| **Admin dashboard** | `/admin` | Site owner only: separate password and session |

Stack: Next.js 15 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 · Framer Motion · Zod · React Hook Form · Supabase (Postgres + Storage) · `jose` (signed sessions).

---

## Run locally

```bash
npm install
cp .env.example .env.local        # then fill in the values (see below)
npm run hash-password -- "secret word for My Love"   # paste into PRIVATE_PASSWORD_HASH
npm run hash-password -- "your admin password"    # paste into ADMIN_PASSWORD_HASH
npm run dev                       # http://localhost:3000
```

Quality checks:

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm run build       # production build
```

**Without Supabase**, `npm run dev` keeps everything in a local `.data/` folder (a JSON database plus uploaded files), seeded on first run with clearly marked `[Placeholder]` content. Every feature works end to end locally, including uploads, moderation and the treasure hunt. Delete `.data/` to start fresh. To use it with `npm run start` too, set `LOCAL_FILE_STORE=true` in `.env.local`. In production, Supabase is required: the local store is never used there unless that flag is set, and you should never set it on Vercel.

## Environment variables

| Variable | Secret? | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | no | Canonical URL, e.g. `https://your-domain.com` |
| `SESSION_SECRET` | **yes** | ≥ 32 random chars; signs session cookies. Changing it signs everyone out. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `PRIVATE_PASSWORD_HASH` | **yes** | scrypt hash of My Love's secret word (`npm run hash-password`) |
| `ADMIN_PASSWORD_HASH` | **yes** | scrypt hash of the admin password. Use a different, strong password |
| `NEXT_PUBLIC_SUPABASE_URL` | no | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | no | Supabase anon key: public by design and restricted by RLS. The browser uses it only for admin uploads with one-time signed upload tokens |
| `SUPABASE_SERVICE_ROLE_KEY` | **yes** | Server only. Never prefix with `NEXT_PUBLIC_` |
| `SUPABASE_PRIVATE_BUCKET` | no | Defaults to `private-media` |
| `LOCAL_FILE_STORE` | no | Local development only. `true` lets `npm run start` use the `.data/` store. Never set it in production |

Plain passwords never go into the code or env files: only their hashes do. The hash format uses `:` separators so `.env` variable expansion can't corrupt it.

## The ASCII theme

Everything is drawn with plain ASCII characters in one monospace font. The public site is ink on cream paper (`theme-paper`), the private world and admin glow on dark (`theme-night`).

- `components/ascii/AsciiCanvas.tsx` is the engine: a grid of character cells painted by a small "scene" function. It pauses off screen and in background tabs, and shows a finished still image when the visitor prefers reduced motion.
- `AsciiScene` holds one shaded animation per page: galaxy (her universe), planet (home page), moonlit sea (memories), sunflower (365 reasons), diamond (treasure hunt), lotus (finale), dandelion (wishes) and butterfly (dedication). They live in `components/ascii/scenes/`. `AsciiRose` is the signature flower: with leaves and falling petals in the home page hero, and blooming behind the envelope at the private entrance.
- Also: `AsciiGarden` (public pages), `AsciiHeart`, `AsciiField` (background ripples), `AsciiBanner` (block letters), plus the cake, envelope, gift boxes and record next to the features that use them.
- `Opening` is the first thing visitors see on `/birthday`: stars, then the name, then a beating heart that bursts into petals. It plays once per browser session, can be skipped (button or Esc) or replayed from the hero, and never plays for reduced motion. Captions and timings are at the top of the file.
- Every drawing is made of living dust (`living` on `AsciiCanvas`): characters fly in to form it, scatter from the pointer and flow back. `Decode` gathers titles from dust (`dust.ts`).
- `Journey` (root layout) is the transition between pages. Each page has its own shape and colours in `LOOKS`; the admin and reduced motion skip it. `curtain.ts` makes drawings wait until they are uncovered.
- `ClickBlooms` opens a flower wherever someone clicks. `AsciiPhoto` prints a photo as characters, then develops it into the real picture.
- Icons are characters too: `components/ui/icons.tsx`. Panel frames are the `glass-dark`, `glass-light` and `sheet` utilities in `globals.css`.

## Database (Supabase)

1. Create a Supabase project.
2. Run `supabase/migrations/20261219000000_initial_schema.sql` (SQL editor, or `supabase db push` with the CLI).
3. Optionally run `supabase/seed.sql` for clearly marked `[Placeholder]` private content (letter sections, exactly 365 reasons, timeline, treasure stages, gifts). It never seeds public wishes.

Tables: `public_wishes`, `public_gallery`, `site_settings`, `private_memories`, `private_letter`, `love_reasons`, `music_tracks`, `treasure_stages`, `mystery_gifts`, `private_progress`, `admin_users`, `admin_audit_logs`, `rate_limits`. Storage buckets: `private-media` (private) and `public-gallery` (public). The public gallery was removed from the site, so `public_gallery` and its bucket stay empty and unused; they're kept so the schema doesn't change.

Row Level Security is on for every table. The anon key can only read approved wishes and settings marked public. It can't write anything, and private and admin tables are fully closed to it. All writes go through validated, rate-limited server actions using the service role.

## Architecture

```
src/
  middleware.ts                 first gate: /private/*, /admin/*, /api/private/*, /api/admin/*
  app/
    (/ redirects to /birthday: the celebration is the front door)
    private/
      page.tsx                  entrance + hub (hub HTML only rendered for a valid session)
      layout.tsx                MusicProvider + MiniPlayer (music keeps playing across chapters)
      (chapters)/               letter, memories, music, reasons, treasure-hunt, gifts, finale
      actions.ts                unlock/lock, favourites, treasure answers (server-checked)
    birthday/                   public: hero, countdown, dedication, Our Little Universe entrance, wishes, about
      wishes/actions.ts         wish submission (+ optional photo) and heart reactions
    admin/
      login/                    admin sign-in
      (dashboard)/              overview, wishes, dedication, letter, memories, music,
                                reasons, treasure, gifts, finale, audit log
      actions.ts                login / logout / moderation
      content-actions.ts        every editor's save/delete + upload slots (all audit-logged)
    api/private/media/[...]     private files (private or admin session required)
    api/media/wish-avatar/[id]  a wish photo, only once the wish is approved
    api/admin/upload            local-store uploads (Supabase uploads go to signed URLs)
  components/{ascii,animations,layout,private,public,admin,ui}
  lib/
    auth/                       sessions (HS256 JWT), scrypt passwords, server guards
    store/                      data access: Supabase store, or local JSON store for dev
    storage/                    media: Supabase Storage, or local .data/storage for dev
    data/{public,private,admin,settings}.ts   reads (each re-checks its session)
    security/                   rate limiting, image sniffing + re-encoding (sharp)
    treasure.ts                 answer normalisation + SHA-256 hashing
    validation/                 Zod schemas shared by client and server
  data/                         site config, chapter list, public copy
supabase/migrations, supabase/seed.sql
```

### Editing content

Everything personal is edited from `/admin`. Nothing personal is hard-coded:

| Section | What you can do |
|---|---|
| Wishes | Approve, reject, feature, delete; filter, search, paginate; see uploaded photos and hearts |
| Dedication | Title, paragraphs and signature of the public dedication |
| Love letter | Add, edit, reorder and delete sections; closing line |
| Memories | Add/edit/delete with private photo upload, date, milestone, order |
| Music | Add/edit/delete songs with audio and cover-art upload and a personal note |
| 365 reasons | Edit any reason and its category; bulk import (`12 \| text`, `13 \| her_smile \| text`) |
| Treasure hunt | Stages, clues, hints, write-only answers (stored as hashes), reward message and memory, reset progress |
| Gifts | Title, teaser, message, photo, unlock rule (straight away / after the treasure hunt) |
| Finale | Couple photo and caption, video message, final letter, the real-world surprise and its date |
| Audit log | Every admin sign-in (including failed ones) and change |

Text starting with `[Placeholder]` shows a *Placeholder* badge in the private world until you replace it.

### Security summary
- Private and admin sessions are separate signed, expiring, `httpOnly`, `SameSite=Lax`, `Secure`-in-production cookies. A token for one scope can't open the other.
- Protection runs in two layers: middleware redirects, and every protected page, action, data function and route re-verifies on the server.
- Rate limits: login 5 per 15 minutes; wishes 3 per hour; wish photos 5 per hour; hearts 60 per hour; treasure answers 40 per 10 minutes (per hashed IP).
- Treasure answers are normalised (case, accents, punctuation) and stored only as SHA-256 hashes. Only the current clue is ever sent to the browser, and locked gifts' messages and photos stay on the server.
- Private files are served only to a valid session. A wish photo shows only after approval. There is no public photo gallery.
- Wish photos are checked by their real bytes (JPEG/PNG/WebP), then decoded and re-encoded to a 320px WebP (which strips EXIF/GPS) before storage. Admin uploads are checked for type and size on the server, and stored under random names.
- `noindex` metadata plus an `X-Robots-Tag` header on private/admin, `robots.txt` disallows them, and `Cache-Control: private, no-store`.
- Security headers: HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy.
- Wishes are stored as `pending` and rendered as escaped text. Links are rejected, control characters stripped, and a honeypot plus a minimum fill time stop bots.
- No secret is in any client bundle (checked by scanning `.next/static`).

## Deploying (Vercel + Cloudflare DNS)

> Not deployed yet. These are the steps for when you decide to.

1. **Push to GitHub** (make sure `.env.local` is not committed; `.gitignore` already excludes it).
2. **Vercel** → *Add New Project* → import the repo. Framework is detected as Next.js.
3. **Environment variables** → add every variable from the table above for *Production* (and *Preview* if you use previews). Use **new** values for production; don't reuse local test hashes.
4. **Deploy**, then open the `*.vercel.app` URL and test the entrance, admin login, and a wish → approve flow.
5. **Custom domain**: Vercel → Project → *Settings → Domains* → add `your-domain.com` and `www.your-domain.com`. Vercel shows the exact DNS records to create.
6. **Cloudflare DNS** (dashboard → your domain → *DNS*):
   - apex `@`: the **A** record Vercel shows (commonly `76.76.21.21`)
   - `www`: **CNAME** to the target Vercel shows (commonly `cname.vercel-dns.com`)
   - Set both to **DNS only** (grey cloud). Vercel issues and renews the HTTPS certificate itself. If you later turn on the Cloudflare proxy, set SSL/TLS mode to **Full (strict)**.
7. Back in Vercel, wait for both domains to show *Valid Configuration*, then set `NEXT_PUBLIC_SITE_URL` to the final URL and redeploy.
8. Supabase → *Authentication → URL configuration* is not needed (the app doesn't use Supabase Auth).

## Status

**All seven phases are built and tested locally. Nothing is deployed.**

- **Phase 1:** architecture, design system, homepage, secure private entrance and hub, public birthday site, admin login, migrations, RLS, buckets.
- **Phase 2:** love letter (wax seal, envelope, typewriter, "Forever grateful that I have you."), memory timeline with full-screen viewer, vinyl music player that keeps playing across private pages and starts only from the Enter click.
- **Phase 3:** 365 flip-card reasons (search, 8 categories, random, daily, favourites, reveal-next), treasure hunt (server-checked answers, rewards, progress), four 3D gift boxes with locking.
- **Phase 4:** cinematic finale (glow → "Today is all about you." → petals → "Happy Birthday, My Love." → candles light → fireworks and confetti → photo → video → final letter → "One More Little Surprise"), with replay, skip and reduced-motion support.
- **Phase 5:** heart reactions, optional wish photo upload, approval-gated wish photos.
- **Phase 6:** admin editors for all public and private content, uploads, audit log viewer.
- **Phase 7:** security review, typecheck/lint/build clean, browser-tested on desktop and at 375px.

**Still needed before the birthday:**
1. Your real content in `/admin`: letter, memories and photos, songs, 365 reasons, treasure clues and answers, gifts, finale photo/video, surprise.
2. A Supabase project with the migration (and optionally the seed) applied, plus production environment variables.
3. Deployment, when you authorise it (see above).

Known limits: there is a single admin password (the `admin_users` table is reserved for multi-admin later). The local `.data/` store is for development only.
