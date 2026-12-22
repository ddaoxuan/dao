---
name: daoxuan-dev-design
description: How daoxuan.dev looks, moves and reads. Read it before adding, changing or removing anything visible on the site, so every part speaks the same particle language.
metadata:
  version: "1.0.0"
  scope: app/ (the whole site)
---

# Design like daoxuan.dev

daoxuan.dev is Dawid Dao Xuan's personal site, read by future employers and peers. Its idea fits in one line: **the dots are him first, then the work.** The hero is his face drawn in dots. Everything decorative after it is made of the same dots: the shapes beside the focus sections, the working miniatures of his projects, the stipple behind long reads, the favicon. Around the dots sits a calm frame: one charcoal field, warm paper, one ochre accent, and the chrome of a terminal pager.

When you add something, ask which existing piece it is a sibling of, and build it from that piece's tokens and motion.

## Priority order

When rules pull against each other, the earlier one wins.

1. **Real facts and privacy.** Every number, name and claim comes from the owner or a real source. See [Copy](#copy).
2. **Reading.** Text is real HTML, rendered on the server before any canvas. Nothing moves beside text while it is being read.
3. **The particle language.** Decoration is dots on a canvas. See [Particles](#particles).
4. **What exists.** Reuse a token, a component or a motion type before you add one.
5. **Accessibility and reduced motion.**
6. **Layout at 1440, 820 and 390 pixels wide.**
7. **Polish.**

## Where things live

The code is the source of truth for values. This file says what they are for. How the code is layered is in `docs/decisions/architecture.md`.

| What                                                          | Where                                                                                                                                                                   |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Colour, type, space and timing tokens                         | `site.css` (`:root`)                                                                                                                                                    |
| Buttons, nav, hover rule, marks, star badge, toasts           | `ui.css`                                                                                                                                                                |
| The terminal pager frame                                      | `frame.css`                                                                                                                                                             |
| Lists (/projects, /dump, /about)                              | `lists.css`                                                                                                                                                             |
| Notes and project pages                                       | `_article/`                                                                                                                                                             |
| The 404 page and its dotted "404"                             | `not-found.tsx`, `_lost/`; the page it suggests comes from `_lib/suggest.ts`                                                                                            |
| The hero face                                                 | `_hero/particles.tsx`, `_hero/face.json` (generated from the portrait by `_hero/face-sample.mjs`: run `node app/_hero/face-sample.mjs`, only when the portrait changes) |
| Focus shapes and the follower                                 | `_focus/`                                                                                                                                                               |
| Shared dot utilities (seeded random, token colours, geometry) | `_lib/dots.ts`                                                                                                                                                          |
| Things I've built (the miniatures)                            | `_built/`                                                                                                                                                               |
| The stipple behind long reads                                 | `_article/backdrop.tsx`                                                                                                                                                 |
| All copy and facts                                            | `_data/`                                                                                                                                                                |
| Markdown for agents                                           | `_lib/markdown.ts`, `md/`, `llms.txt`                                                                                                                                   |
| Link previews                                                 | `_lib/og.tsx`, `_lib/card-grid.ts`, each feature's `preview.ts`, `opengraph-image.tsx`                                                                                  |

All paths are under `app/`.

## Particles

**Dots** are the only ornament. Gradients, glows, illustrations, emoji and decorative icons all give way to dots drawn on a canvas. The one exception is a company's real logo, kept whole: in its mark slot, and in its role's link preview.

- **Ink first, ochre as accent.** Most dots take the surface's ink colours. A few, roughly one in twenty to one in seven, take the accent: about 5% in the face, 6% in the stipple, 3 of 20 in the favicon. On dark surfaces the accent is `--color-signal`; on paper it is `--color-accent`.
- **Ochre means "this one".** Beyond the sprinkle, ochre marks the item that matters: the picked category, the bag filling, the current page, the hovered link. In a miniature, the subject itself may be ochre (the kayak, the noodles), because it is the one thing that piece is about. Give ochre that same meaning anywhere new.
- **Colours come from tokens.** Canvases read colours with `tokenRgb()` from `_lib/dots.ts`, so they follow the CSS. The exceptions are files that can't read CSS (link-preview images, the favicon); those use the graphite tokens converted to hex, as `_lib/og.tsx` does.
- **The same every time.** Shapes come from geometry or sampled data, with fixed seeds (`mulberry32`), so a page draws the same picture on every load.
- **Counts that claim to be data are data.** ListedAI's field has exactly 5,618 dots, one per listing. Any dot that stands for something stands for the real thing.
- **Size follows the drawing.** Dot radius scales with the drawn size of the shape, so a stipple keeps its grain at any size. Texture dots stay fine; dots that are counted items (one per listing) or pins may be larger, so they read as things.
- **Canvases are decoration.** They sit in `aria-hidden` boxes. The meaning lives in the text beside them.
- **A dotted letter is the smallest mark.** At favicon size, a free cloud of particles blurs. The favicon is a D on a 7×7 dot grid on the field.

## Link previews

A shared link shows one square picture in dots on the field, with no text. The platform prints the page's title and description beside it, so the picture doesn't repeat them.

- **Small cards.** Pages ask for X's small card (`twitter:card` summary). X, Slack and Discord show the square at about 120 pixels beside the title. Platforms that always show a large image (iMessage, LinkedIn, Facebook) show the same square, or a wide crop of its middle, so each picture sits centred with room around it.
- **A coarse grid.** At 120 pixels the site's fine particles vanish. Each picture is re-drawn on a grid of about 30 to 44 cells, one dot per cell, sized by how much of the picture falls in it (`halftone()` in `_lib/card-grid.ts`). The grid dots stand for coverage, not for items, so a preview never counts anything.
- **The page's own picture.** Home and /about show the hero's face. A project shows its miniature from "Things I've built". With no picture on the page, it gets a plain one of what it is: building blocks for /projects, a note for the dump, a globe for places-visited.
- **A role shows the pager prompt:** `$`, the company, then the cursor, in one frame and at one scale for every role, so the roles read as a set. The company is its real logo, unmodified, in the light variant the company publishes for dark grounds (Vercel's symbol, Virgin Experience Days' white badge), laid over the dots. A company with no logo gets its monogram in dots (DZ for Devzone). The cursor is the ochre touch.
- **Ochre as on the site.** One touch per picture: the newest block, a phrase in the note, the subject of a miniature.
- **Where they live.** The pictures that need a feature's data come from that feature (`_hero/preview.ts`, `_built/preview.ts`); the drawn ones, the prompt and the grid from `_lib/card-grid.ts`; the image itself from `previewImage()` in `_lib/og.tsx`, 1200 × 1200 PNG, and a role's from `promptImage()`, which also holds the logos. Each `opengraph-image.tsx` picks its picture.

## Motion

Every moving thing uses one of these motion types. Reach for an existing one before you add a seventh.

| Type        | What happens                                                                       | Where                                                          |
| ----------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| **Gather**  | Dots travel once from scatter into their shape when first shown.                   | Hero face on load; kayak and directory when scrolled into view |
| **Drift**   | A tiny idle sway, so a picture feels alive.                                        | Hero face; miniatures while on screen                          |
| **Part**    | Dots near a mouse pointer ease away, then **settle** exactly back.                 | Hero face, kayak, stipple                                      |
| **Morph**   | Each dot travels to the same-numbered dot of the next shape.                       | The focus follower between sections                            |
| **Respond** | Motion that the visitor starts: a pour, a filter, a drag. It stops when they stop. | The miniatures                                                 |
| **Still**   | No motion of its own; only **part** and **settle**.                                | Notes and project pages (the stipple); the 404's dotted "404"  |

**Gather** and **drift** belong to the home page, where nothing long is being read. Reading surfaces stay **still**.

**Morph**, as the follower does it (constants in `_focus/accent.tsx`):

- It is timed, not tied to the scroll: about 1.45 s, with dot starts staggered over the first third.
- Each dot bows a little sideways as it flies, so the dots read as one flow.
- A new target mid-flight re-aims every dot from where it is. Dots never jump.
- It fires when the next section's top passes three-quarters down the screen, so the shape has landed before its heading is read.

**Part**:

- Mouse pointers only. Touch scrolls.
- The push eases in and out, and the dots return to their exact place, so a page left alone is exactly the page at rest.

**Interface motion**:

- **Links:** text tints to `--dot`, and a dotted rule draws in underneath (1.5 px dots every 4 px). The tint takes 180 ms; the rule takes 320 ms with `cubic-bezier(0.22, 1, 0.36, 1)`.
- **The way out:** the link from a project page to the live thing reads as its host name (`listedai.co`, never "Open the app"), is bold, ends in ↗, and wears the dotted rule at rest in ink. Hover tints it like any other link.
- **Buttons:** fade to 86% opacity on hover and drop 1 px when pressed.
- **Small state changes:** `--dur-micro` with `--ease-out`. Things that slide, like the contents-list marker and toasts, use `--ease-out` over about 280 to 400 ms.

**Budget**:

- A canvas asks for frames only while it is on screen (an `IntersectionObserver`), the tab is visible, and something is still moving. At rest it draws nothing. `runStage` in `_built/stage.ts` does all three for you.
- Scrolling stays native. Sections stay unpinned. The hero name stays put.
- One-shot actions play once: "Add to bag" fills the bag on the first click, then reads "In your bag".

**Reduced motion**: every canvas draws its finished shape once, the follower is replaced by each section's own still shape, and smooth scrolling is off.

## Colour and surfaces

One palette, graphite: a charcoal **field**, warm **paper**, a darker **night**, and one ochre accent. Each surface has its own ink set. Use the set that belongs to the surface you're on.

| Surface | Background      | Text                                                     | Quiet text            | Rules                | Used for                          |
| ------- | --------------- | -------------------------------------------------------- | --------------------- | -------------------- | --------------------------------- |
| Field   | `--color-field` | `--color-field-ink`, `--color-name` for the biggest type | `--color-field-ink`   | `--color-field-rule` | Hero, top bar, About band, footer |
| Paper   | `--color-paper` | `--color-ink`, `--color-ink-2`                           | `--color-quiet`       | `--color-rule`       | Focus, Dump, every inner page     |
| Night   | `--color-night` | `--color-night-ink`                                      | `--color-night-quiet` | `--color-night-rule` | Things I've built, code blocks    |

- `--dot` is the hover and accent colour for text. It switches by itself: `--color-signal` on field and night, a deeper ochre on paper.
- `--color-focus` is the focus ring.
- New colours come from these tokens with `color-mix()` or relative `oklch()`. The site has no second hue.

## Typography

- **Geist Sans** sets everything you read. Display type is 700 weight with tight tracking (about −0.03 to −0.045 em) and `text-wrap: balance`.
- **Mono** (`--font-code`) sets the machine voice: the shell prompt, section heads such as "01 / Focus", dates, metadata, labels, counts, and code.
- **Sizes** come from the `--text-*` tokens: `--text-name` for the hero, `--text-section` for section titles, `--text-title`, `--text-lead`, `--text-md` and `--text-sm`. Mono uses `--text-label` for labels and `--text-label-head` for the bold section heads.
- **Case:** headings and labels are in sentence case. Small labels are mono at normal tracking, not spaced-out capitals.
- **Prose** keeps to `--measure` (40rem).

## Layout and the frame

- **Grid:** a 12-column grid inside `.container` (1440 px max), with `--gutter` and `--gap-columns`. Vertical rhythm comes from `--space-*` and `--section-gap*`.
- **Breakpoints:** 40rem (phones) and 60rem (tablets). Article pages show their contents list only above 84rem, and the stipple only above 60rem. Check every change at 1440, 820 and 390 pixels wide.
- **The frame** is a terminal pager:
  - The nav is a fixed prompt: `Dawid Dao Xuan:~ $ ▌ projects/ about/ dump/`.
  - Section heads hang flush left in bold mono, man-page style.
  - The footer opens with `(END)`.
  - Use only these three pager devices.
- **Screenshots** sit in `.article-frame`, rounded to `--radius-shot`. A project shows its desktop and phone shots side by side, all at once.
- **Show everything at once.** Content stays visible. Any choice the visitor makes changes what a piece does, not what they can see.

## Components and interaction

- **ui-sdk:** build interactive parts with `@ui-sdk/react` (`Button`, `NavigationMenu`, `Toast` and so on), styled from the tokens.
- **Buttons:**
  - Every button uses the `.button` recipe, including those inside miniatures: a pill at least 48 px tall, ink on paper, inverted on field and night.
  - The quiet variant, `.button--quiet`, has a 1.5 px outline. It also marks a one-shot action that is done ("In your bag").
  - Inline links use `.textlink` with the dotted hover rule.
- **Marks:** a project or role shows its real favicon or logo in a fixed slot. With no real icon, it gets a two-letter monogram on the field.
- **Metrics:** the GitHub star badge is the only metric a project carries.
- **Layout holds still when state changes.** A label that turns bold when selected reserves its bold width beforehand, as the category filter does with `data-label`.
- **Touch:** a small drag target sets `touch-action: none`, so the drag moves the item. A large canvas (the wok) sets `touch-action: pan-y`: sideways drags work it and vertical swipes still scroll the page, so it never traps the reader.
- **Status:** a one-shot action announces its result through `role="status"`.
- **Keyboard:** a set of choices is one ui-sdk `ToggleGroup`: one tab stop, with arrow keys that follow the reading direction of the layout (up and down for columns, left and right for rows).

## Copy

- **Plain facts in the first person.** Say what it is and what he did. The site offers nothing: no services, no hire-me calls to action.
- **Real or left out.** A case-study section with nothing real to say yet (What I owned, What I built, Impact) is left out, not shown as a blank.
- **Employers' numbers stay private.** Revenue, traffic and performance figures from a past employer are its business data: say what changed in words, without the numbers. Public counts, such as GitHub stars or a directory's listings, are fine.
- **Private by default.** No relatives, partners or travelling companions, and no city.
  - Describe a project by itself: "a Thai and Vietnamese restaurant in Poland", "a globe of visited countries".
  - The display name is always "Dawid Dao Xuan".
- **Quiet extras.** The graveyard is a list of repo names at the end of /projects, linked from nowhere.
- **One source.** Copy lives in `_data/`. The page and its Markdown twin both read it, so they can't drift apart.

## Agents and Markdown

- **Negotiation, not buttons.** Agents get Markdown by sending `Accept: text/markdown`, from `/md/...`, or from `/llms.txt`. People see no Markdown controls.
- **Every page has a Markdown twin.** A new page or section needs its twin in `_lib/markdown.ts`, built from the same `_data/`.

## Retired directions

These were built and set aside. Each line says what replaced it.

- Paper cards, screenshot walls, posters and lists with hover previews for projects → the working miniatures.
- Desktop/Mobile tabs → both shots side by side.
- A palette switcher → graphite only.
- Line numbers in the pager → plain section heads.
- Moving backgrounds → the still stipple.
- Scroll-pinned sections → a follower that morphs on a timer.
- Trivia widgets (clock, weather, deploy info) → real work.
- A magnifier plus a gauge for the web topics → one gauge for the whole SEO, AEO and performance run.
- A Copy as Markdown button → content negotiation.

## Before you hand off

The change is done when all of these hold:

1. **Seen:** screenshots at 1440 × 900 and 390 × 844 match the sibling pieces in colour, type, spacing and motion type.
2. **Stays in the page:** no sideways scroll at 375, 820 or 1440 pixels wide.
3. **Calm when untouched:** any canvas left alone for 1.5 s draws the same pixels (compare `toDataURL()`), except where a motion type above allows drift.
4. **Reduced motion:** with `prefers-reduced-motion: reduce`, every canvas shows its finished shape and nothing animates.
5. **Tested:** typecheck, lint, unit tests and e2e pass, as `AGENTS.md` describes.
