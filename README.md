# The Paradise Abuja — website

One continuous, scroll-driven walk through Paradise Abuja, in six chapters:

| # | Chapter | What happens | Style source |
|---|---------|--------------|--------------|
| 01 | **Welcome** | A glossy 3D key-fob with the Paradise mark swings on a cord. The cord wipes the page from the question (paper) to the answer (Paradise red), and each swing brings the next question. Visitors can grab and throw the fob. The "I'm here to" chips switch the questions for buyers, investors, land buyers and agents. | Pendulum |
| 02 | **The tour** | The welcome card lifts away like a curtain onto a walkthrough film scrubbed by scroll. Then come the developer statement (lit word by word), a homeowner's words over a Paradise street, and the estate in six real photographs. | Arden |
| 03 | **Blueprint to keys** | A film scrubbed from hologram to scale model to built home, with a 1:100 → 1:1 scale meter. Then the position statement and the red line, which draws itself through the 18-month purchase milestones. | Forma |
| 04 | **Building types** | The page becomes a design tool. Two dozen labelled crew cursors (architect, engineer, surveyor, QS…) lay guides, trace each type's elevation, scan in the photo, type the names and count the prices. Hover anything to select it Figma-style; click a type to see those homes. | Crew |
| 05 | **The homes** | A street of Paradise homes, out of focus with distance. Drag, use the arrows or click a waiting home to move along the street. Filter by estate, type, size and budget, shortlist units on any payment plan, and book an inspection. | Solène Runway |
| 06 | **Inspection** | A private-viewing form, pre-filled from the visitor's choices: purpose from 01, estate and type from 05, and their shortlist. Ends on an architect's title-block footer. | Arden + Forma |

## Run it

Needs Node 20.9+ (Node 24 recommended).

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start   # production
```

## Where to edit

Everything a non-developer should touch is in `src/content/`:

| File | Holds |
|------|-------|
| `site.ts` | Brand name, phones, email, office address, socials, chapters |
| `homes.ts` | **Every listing**: homes, units, prices, payment plans, filters, and the building-type summaries (derived automatically) |
| `journey.ts` | Testimonial, estate gallery copy, film captions, red-line milestones |
| `pendulum.ts` | Questions and answers for each audience chip |
| `media.ts` | **Every picture and film URL** in one place |
| `brand.ts` | The Paradise mark as vector polygons |

The Paradise photographs (`public/media/paradise/`) come from the gallery on tprabj.com, resized and recompressed.

## ⚠ Before launch

### 1. Replace the placeholder media

The two scroll films (`FILMS.tour`, `FILMS.build`) and the poster images are hot-linked from the SmartDuke demos. SmartDuke states that its demo media are *"placeholders for preview only, not licensed for a live site."* The walkthrough film also shows a generic villa, not a Paradise home.

Shoot or commission:

- **Tour film**: one continuous gimbal or drone move. Gate → front door → lounge → terrace, 8–12 s.
- **Build film**: blueprint/hologram → model → finished Paradise home, 8–12 s.

Then encode them all-intra, so every frame is a keyframe and scroll-seeking lands instantly:

```bash
ffmpeg -i input.mov -an -vf "scale=1920:-2,fps=30" \
  -c:v libx264 -preset slow -crf 24 -g 1 -keyint_min 1 -sc_threshold 0 \
  -pix_fmt yuv420p -movflags +faststart tour.mp4
```

Aim for under 12 MB. Host the files on your CDN and update `src/content/media.ts`.

### 2. Confirm the commercial data

Everything in `src/content/homes.ts` is **illustrative** except the Life Camp plot offer ("from ₦24.99M"). That covers prices, unit mixes, plot sizes, deposits and terms, sold-out flags, and which estate each photograph belongs to. Replace it with the current price list.

Also confirm:

- The milestone timings in `journey.ts`.
- The "4 estates" figure (tprabj.com says 4 in one place and 7+ in another).
- Consent to quote the homeowner testimonial (Hamzat W., taken from tprabj.com).

### 3. Swap in the official logo

The mark is a careful vector trace of the PNG logo. Drop the brand's master SVG into `src/content/brand.ts` and `src/app/icon.svg`.

### 4. Wire the inspection form

The form currently opens the visitor's email app, addressed to `info@theparadiseabuja.com`, with the request and shortlist filled in. Connect it to your CRM, WhatsApp Business or an email API. The submit handler is in `src/components/inspect/inspection.tsx`.

### 5. Template licence

The opening sections of chapters 02 and 03 are adapted from SmartDuke's free Arden and Forma code prompts. The other mechanics are original implementations of the same ideas. Check SmartDuke's licence terms before a commercial launch; their paid licence covers client projects.

## Tech

- Next.js 16 (App Router, Cache Components) and Tailwind CSS 4. The page prerenders as static HTML.
- GSAP 3.15 (ScrollTrigger and SplitText) with Lenis smooth scrolling.
- three.js for the key-fob, loaded on demand. A CSS stand-in covers loading and missing WebGL.
- Scroll films are scrubbed through a lerped seek (`src/lib/use-scrub-video.ts`). While a film downloads, the scrub follows the buffered range so the fetch is never aborted. iOS is unlocked with a play/pause on first gesture.
- Engines are plain TypeScript; React only mounts the markup:
  - `pendulum/engine.ts`: swing physics, grab-and-throw, half-plane `clip-path` wipe, auto-fitting type.
  - `crew/engine.ts`: the crew build: guides, frames, type, scan, draw, count.
  - `runway/runway.tsx`: depth slots, drag, and filter rebuilds.
- `prefers-reduced-motion` is respected throughout: no loader, a still pendulum on its answer, the board shown already built, and instant runway moves.
