# @recycle-rider/landing: RecycleRider landing page

The public page for RecycleRider ("Every waste has a new journey"), built from the design canvas
<https://claude.ai/artifact/CV1HqQuPomKzKmhWTJzCn4>. A separate product from BhangariWala: it lives in this repo
but imports nothing from the other apps or `@bw/shared`, and calls no BhangariWala API.

React 19 + Vite 8, plain CSS, no router. English only.

```bash
pnpm dev:recycle-rider                         # http://localhost:5175
pnpm --filter @recycle-rider/landing test
pnpm --filter @recycle-rider/landing build     # dist/
docker build -f docker/recycle-rider/Dockerfile -t recycle-rider .   # nginx on :8080
```

## Settings

All optional, read at build time (`.env.local`, or `--build-arg` for the Docker image). See `.env.example`.

| Variable | Effect when set | When empty |
| --- | --- | --- |
| `VITE_WAITLIST_URL` | The waitlist form POSTs `{ "contact": "01712345678", "area": "Mirpur" }` as JSON; any 2xx counts as joined | The form still checks the input, then says sign-ups open soon |
| `VITE_CONTACT_EMAIL`, `VITE_CONTACT_PHONE` | Shown in the footer as `mailto:` / `tel:` links | Hidden |
| `VITE_LINKEDIN_URL`, `VITE_FACEBOOK_URL` | "Follow us" links in the footer | Hidden (the whole column if both are empty) |

The contact field takes a Bangladeshi mobile number (`01[3-9]` + 8 digits, `+880` allowed) or an email address.

## Layout

| Path | What it holds |
| --- | --- |
| `src/App.tsx` | Section order |
| `src/sections/` | Header, Hero (with the example journey card), HowItWorks, Collect, Paper (journey player, impact calculator, fibre fact), Product (coming soon), Partners, Mission, Waitlist, Footer |
| `src/components/` | `Logo` (`public/logo.png`), `Icon` (the design's line icons) |
| `src/components/PaperStages.tsx` | The six paper stages: copy and animated drawings |
| `src/lib/` | `config.ts` (settings above), `waitlist.ts` (checking and sending the form), `paperImpact.ts` (calculator figures and their source) |
| `src/styles/` | `tokens.css` (colours, fonts), `base.css`, `layout.css` (container, buttons, section titles), `sections.css` |

## Differences from the design

- **The product section is a "coming soon" teaser.** The product's name stays secret until launch, so the section
  (`src/sections/Product.tsx`) is drawn blurred with a "coming soon" card on top, and the name appears nowhere in
  the built site: the blurred layer uses stand-in words (blur hides text from the eye, not from the page source or
  a screen reader), and the nav, footer and partner copy say "Our product" / "rider". At launch, put the design's
  section back in `Product.tsx`. The app preview there shows grey bars where the design had `[RATE]`.
- The design's `[EMAIL]`, `[PHONE]` and the generic LinkedIn/Facebook links are settings instead (above).
