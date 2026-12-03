---
name: Mohammad Aosaf Portfolio (home page, custody line)
description: Text set directly on a blue-black ground, with one silk-red ribbon drawn left to right that opens one claim at a time.
colors:
  ink: "#0E1420"
  bone: "#EAE2CE"
  card-ink: "#141A28"
  dim: "#A9B0BE"
  silk: "#D42B43"
  silk-hi: "#F0677A"
typography:
  display:
    fontFamily: "Zilla Slab, Georgia, serif"
    fontSize: "clamp(38px, 5.2vw, 72px)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Zilla Slab, Georgia, serif"
    fontSize: "clamp(30px, 3vw, 42px)"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-0.012em"
  title:
    fontFamily: "Zilla Slab, Georgia, serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.1
  figure:
    fontFamily: "Zilla Slab, Georgia, serif"
    fontSize: "27px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  lede:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(15.5px, 1.2vw, 18px)"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Zilla Slab, Georgia, serif"
    fontSize: "10.5px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.12em"
rounded:
  none: "0"
  round: "50%"
spacing:
  page-x: "clamp(24px, 6.9vw, 100px)"
  hang: "52px"
  tile-hang: "22px"
  pole-offset: "26px"
  tile-trunk: "-12px"
  card-width: "clamp(270px, 21vw, 330px)"
components:
  card:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    rounded: "{rounded.none}"
    padding: "18px 0 0"
    width: "clamp(270px, 21vw, 330px)"
  card-child:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    width: "clamp(250px, 19vw, 300px)"
  card-maintained:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
  tile:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    padding: "12px 0 12px 46px"
    width: "min(clamp(340px, 30vw, 440px), 100% - 2 x page-x)"
  tile-off:
    backgroundColor: "transparent"
    textColor: "{colors.dim}"
  button:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.card-ink}"
    rounded: "{rounded.none}"
    padding: "10px 15px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    rounded: "{rounded.none}"
  rail:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.dim}"
    padding: "13px 14px"
  stamp:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.bone}"
    rounded: "{rounded.round}"
    size: "104px"
---

# Design System: Mohammad Aosaf Portfolio (home page)

Scope note: this records the home page (`/`) only, as built. The case-study pages under `src/app/work` keep an older teal look through `src/app/work/layout.tsx` (it also loads their own fonts); that look is not part of this system, and the legacy teal tokens still sitting in `globals.css` `:root` belong to it. `--cl-silk-text` and `--cl-card-dim` are still declared in `globals.css` but nothing on the home page uses them, so they are not recorded here.

## Overview

**Creative North Star: "The Custody Line"**

One continuous ribbon runs left to right across a blue-black page, drawn by scrolling, and each fold in it hangs the evidence for one claim from a short pole. There are no boxes: text sits directly on the ground, and the ribbon is the interface. Its weight and stroke style carry meaning, so the page needs no icons, badges or colour coding beyond it. The page is flat and quiet; the only motion of consequence is the ribbon being drawn and the single card being read unfolding.

The page is a pinned full-window stage. Vertical scrolling moves a wide track sideways (1.25px of scroll per pixel of travel), and cards alternate above and below the ribbon. The three choices are a small route map under the start of the ribbon: a trunk drops from it and each choice is a station on its own branch. Without JavaScript, with reduced motion, or in a window under 700px tall or under 340px wide, the same content is a plain vertical list with a spine, everything open. Slab headlines against a plain grotesque body give a stamped-ledger feel; bone on ink gives a paper-on-slate feel.

**Key Characteristics:**
- Ink ground, bone text, one accent (silk red) in two tints, almost entirely the ribbon and the bars.
- Line style is vocabulary: thick solid = built or architected for an employer; thin solid = the owner's own work; dashed = maintained, not built; dotted ghost = road ahead.
- No boxes, fills, borders or shadows on cards or choices; a short bar on the side nearest the ribbon marks each card, and a ring on a branch marks each choice.
- Only the card being read is open; the rest show title, who-did-what line and tag.
- Content is always real HTML; the ribbon is a measured SVG overlay that follows the layout.

## Colors

Two surfaces' worth of palette used on one surface: ink ground, bone text, one muted text colour, one red in two tints.

### Primary
- **Silk Red** (`{colors.silk}`, #D42B43): the thick ribbon and its poles, the heavy bar on employer cards (4px), the Work choice's branch (5px) and ring, the maintained card's dashed bar, section rules, thick nodes, the nib ring.
- **Silk Highlight** (`{colors.silk-hi}`, #F0677A): the thin ribbon and its poles, the 2px bar on own-work cards, the thin branches and rings of the other two choices, the open card's filled node, tags, links, the choice arrow on hover and the close mark on a chosen choice, focus outlines (3px), the progress bar, selection tint, and the plain-list spine for own work.

### Neutral
- **Ink** (`{colors.ink}`, #0E1420): page ground, node fill, stamp fill, progress strip (92% alpha). Also the theme colour.
- **Bone** (`{colors.bone}`, #EAE2CE): all primary text, the filled buttons, hero links (underlined at 40% alpha).
- **Card Ink** (`{colors.card-ink}`, #141A28): text on the filled bone buttons only.
- **Dim** (`{colors.dim}`, #A9B0BE): secondary text (who-did-what line, check line, section intros, the line under each choice, the choice arrow, progress strip), unchosen choices, and the dotted ghost line (0.38 opacity).

### Named Rules
**The Two-Reds Rule.** Silk (#D42B43) is the line and bar colour; silk-hi (#F0677A) is the red that is read as small text, link or tag on the ink ground. Never set small text in silk.

**The Weight Means Ownership Rule.** Thick red means built or architected for an employer, thin means own work, dashed means maintained and not built. Never pick weight for emphasis.

## Typography

**Display and Headline Font:** Zilla Slab (500, 600, 700 loaded via next/font; 500 for the name and headings, 600 for titles, figures and tags), fallback Georgia, serif.
**Body Font:** Hanken Grotesk (default weights; 400 for text, 500 and 600 for links, check lines and buttons), fallback system-ui, sans-serif.

**Character:** a stamped slab voice for names and figures over a neutral grotesque for reading.

### Hierarchy
- **Display** (500, clamp 38-72px, 1, -0.015em): the name (h1), balanced wrap.
- **Lede** (400, clamp 15.5-18px, 1.4, bone at 78% over ink, max 40em): the one sentence under the name.
- **Headline** (500, clamp 30-42px, 1.04): section heads; the closing heading runs clamp 30-46px; "read another section" clamp 24-30px.
- **Title** (600, 20px, 1.1): card names; 18px for child cards; 19px in the results card; choice names clamp 21-28px (1.2).
- **Figure** (600, 27px, 1): the three numbers in the results card (25px below 700px).
- **Body** (400, 14px, 1.5, bone at 90% over ink): open card text; 13.5px in child cards and results rows. Section intros are 14.5px dim, the closing text 15px dim; the line under each choice 14px dim; hero links 14px.
- **Meta** (400, 13px, dim, role in bone 600): the who-did-what line under a card title.
- **Tag** (600, 10.5px, tracked 0.12em, uppercase, Zilla Slab, silk-hi): the attribution tag (for example the maintained-not-built mark). The stamp is 11px at 0.1em.

### Named Rules
**The Slab Speaks, Grotesque Reads Rule.** Slab is for the name, headings, figures and the tag; running text, the who-did-what line, links and buttons are Hanken Grotesk.

## Layout

The stage is the window. The first panel is as wide as the window: the hero (name, one sentence, two text links) sits just above the ribbon (52px gap, 42px below 700px wide), which runs at 50% of the window height (45% below 700px wide). The three choices hang below it as one vertical stack of rows, 22px (18px below 700px wide) under the ribbon, width min(clamp(340px, 30vw, 440px), window less twice the side padding), 6px between rows, at every window size. Side padding is clamp(24px, 6.9vw, 100px).

The choices are a route map. A trunk drops from a fork node on the level start of the ribbon, 12px left of the rows' left edge, and each row has its own branch: the trunk runs down, turns through a 12px elbow (10px below 700px wide) and runs level into a ring at the left of the row's name (a 16px circle, 3px silk border for Work, 2px silk-hi for the others, ink fill). Branches are 5px silk for the thick Work row and 2px silk-hi for the thin ones, drawn longest first so where they share the trunk the shorter, heavier one sits on top; branches of choices that are not chosen are drawn first and sit at 25% opacity. engine.ts draws them from each row's measured position (`RING_DX`, `RING_R`, `TRUNK_DX`) and custody.css draws the rings, so the two share their numbers.

The record starts right of the opening text: the first stop sits at the larger of 58% of the window width and 96px past the end of the hero text and the tile column, so the first screen shows the first section heading and the first card on the right. In a window too narrow for that (the start would fall within 260px of the right edge) it starts just off screen instead. The stop list spans the whole track but takes no pointer events; only the cards do, so the name, links and choices underneath stay clickable.

Stops follow along a track: each stop is spaced at least clamp(190px, 19% of window, 290px) from the previous one, and same-side cards never closer than 72px. Cards alternate above (`data-side="L"`, resting on their bar) and below (`R`, hanging from it). A pole of 26px from the card's left edge joins each card to a node on the ribbon, which sways 20px above or below the line (12px below 700px wide).

The card nearest 45% of the window width is the one being read. Card widths: clamp(270px, 21vw, 330px); child cards clamp(250px, 19vw, 300px); results clamp(280px, 23vw, 350px); section heads and "read another" clamp(280px, 26vw, 380px); closing clamp(300px, 31vw, 460px). Below 700px wide these become 280/262/290/280/300px.

The window height the layout uses is the small viewport height (`100svh`, read through an invisible probe element in engine.ts), not `innerHeight`. A phone's address bar slides away as you scroll and changes `innerHeight` without the page's real size changing; using it would rebuild the whole line mid-scroll and could flip the page between the ribbon and the plain list. A resize rebuilds the line only when the window's width or small height really changed. The pinned view itself is `100lvh` (the tallest the window gets) so no band is left uncovered when the bar hides, while the track and everything on it sit in a `100svh` box at the top, so nothing moves when the bar comes or goes. Never use `dvh` here: it changes every frame while the bar animates.

Plain-list fallback (no JavaScript, reduced motion, under 700px tall or 340px wide): a single column up to 1200px, cards 560px, each stop indented 38px from a left spine (2px silk-hi, 4px silk for employer stops) with a ring node; the ribbon and progress strip are hidden, the choices are a column of at most 460px with 10px between rows, their rings sit on a plain rail (4px silk from the Work ring, 2px silk-hi below it) instead of branches, and without JavaScript the rows are inert summaries.

### Named Rules
**The Layout Leads, Ribbon Follows Rule.** The ribbon is measured from the laid-out DOM (`.cl-axis` for its height, data attributes on stops and tiles); never position a card to suit the ribbon.

**The Only the Open Card Speaks in Full Rule.** In the horizontal layout exactly one card is open: the one nearest the reading line. Its body and source line unfold, its bar lengthens, its node grows. Every other card keeps its title, who-did-what line and tag visible and folds the rest away. Keyboard focus inside a folded card opens it.

## Elevation & Depth

Flat. No shadows, fills, borders or gradients on content. Depth is tonal and by position: bone text on ink, unchosen text stepping back to dim. The progress strip sits above content on a 92% ink fill with a 1px bone hairline (14%). The only lift is a 2px upward move of buttons on hover.

## Shapes

Square corners everywhere except the round stamp (104px circle, 2px bone outline at 45% with a 1px inner ring inset 6px) and ribbon nodes. The ribbon uses round line caps.

The ribbon: one SVG path per stop, a level start then a sideways S through every stop, drawn with stroke-dashoffset as scroll reaches it (drawn up to 86% of the window width, scrubbed in both directions). Thick: 13px silk with a 2px silk-hi highlight at 0.6 opacity; thin: 4px silk-hi. Below 700px wide: 9px, 1.5px and 3px. Poles are 5px thick (2px thin), dashed `6 5` when the card is maintained. Nodes are ink-filled rings (radius 8 thick, 6 thin, 10 for section heads and the closing stop); the node of the open card grows 1.45x and fills silk-hi. The nib is a bone dot (radius 7, 5 narrow) ringed in silk at the drawing point. The ghost line is dotted (`2 12`, 2px, dim at 0.38 opacity) and traces the road ahead.

The bar on each card: 56px long (open card 104px), 4px silk for employer work, 2px silk-hi for own work, 3px for child cards, and a 7px-on 5px-off dashed silk gradient for maintained cards. It sits on top for cards below the ribbon and at the bottom for cards above it.

## Components

### Hero
The name (h1, never hidden while loading), one sentence, and two underlined text links (Email me, Résumé (PDF)): Hanken 500 14px, bone, 1px underline at 40% alpha that turns silk-hi on hover. No buttons here.

### Card
Text on the ground, no box. Padding 18px on the bar side (20px at the bottom for cards above the ribbon). Content order: title, who-did-what line, tag, then a folding detail block (body, then a check line with an underlined silk-hi link and small arrow, or plain dim text when there is nothing to open). Bar and weight rules above. **Maintained** cards use the dashed bar and always show their tag. **Child cards** (products that belong to the employer card before them) are smaller: 18px title, 13.5px body, 3px bar. Folded cards have titles at 82% bone.

### Results Card
A card with a 19px title and, in its detail block, three rows: an 82px figure column (27px slab) beside 13.5px text, separated by 1px bone hairlines at 18% alpha (74px column and 25px figures below 700px).

### Chooser Row
A button, not a link: it picks a section. Choosing does not scroll the page or move focus: the chosen section is already the first stop on the track, beside the choices, and the status line announces it. Text on the ground, no bar and no box: the row is a station on a branch (see Layout). Three rows form one vertical column, 6px apart, on every screen size. Padding 12px 0 12px 46px, the 46px holding the ring. The head line is the name (slab 600, clamp 21-28px, never wraps) with an arrow (20x12, dim) at the far right; under it one 14px dim line (for example "Four jobs, 2023 to now"). The longer description and who-the-work-was-for are read out by screen readers only.
- **Hover and keyboard focus:** the ring fills (silk, or silk-hi for thin) and grows 1.2x, the name goes white, the arrow turns silk-hi and leans 5px forward, and a bone dash runs once down the branch from the ribbon to the ring (0.85s, the one curve). Focus also draws the 3px outline around the row.
- **Chosen:** the ring stays filled, the arrow becomes a close mark (12px, silk-hi) that turns a quarter on hover, the tooltip says "Show everything" and screen readers hear "Press to show everything". Choosing a row sends the same dash down its branch. Rows do not move when one is chosen.
- **Unchosen while another is chosen:** name in dim, the line under it at 70% dim, ring at 50% opacity, branch at 25%.
- **On arrival:** Work experience is already chosen (unless the URL names another section: `#research`, `#personal`, or `#all` for everything). The server still renders every section, so a visitor without JavaScript gets all of it; once the page is running it narrows to the chosen section before anything is shown.
- **First paint:** a small script in `app/page.tsx` sets the layout (horizontal or plain list) before the first paint, using the engine's own test, so the page never shows the plain list and then jumps to the ribbon. Until the engine has laid the stops out they stay hidden (they show anyway after 6s if the engine never starts).
- **From the end of the track:** choosing a section from "Read another section" (or "Show everything") scrolls smoothly back to the beginning, where the name and the choices are. Choosing from the rows at the beginning never scrolls.
- Disabled until hydrated. Pressing the chosen row returns to everything.

### Section Head
A 48px rule (2px silk, silk-hi for own work) above a headline and a 14.5px dim intro.
### Stamp
A faded round bone-outline seal sitting on the ribbon itself, marking the present day. Decorative, tracked slab 11px.

### Closing Block
Headline, 15px dim text, then buttons. **Buttons** (`.cl-btn`) are square, 10px 15px, Hanken 600 14px, filled bone with card-ink text and a bone border, hovering to white and lifting 2px; the quiet variant has a transparent ground, bone text and a 45% bone border. The same buttons appear in "Read another section".

### Progress Strip
Fixed to the bottom of the window, full width: the section name (slab 600 16px, bone) and the open card (13.5px, truncated), with a 2px silk-hi bar across its top edge scaled by scroll progress. Hidden at the start of the track. Presentational only.

### Plain-List Fallback
The vertical layout described under Layout: spine, ring nodes, everything open, same bars.

### Focus and Motion
Focus is a 3px silk-hi outline, 3px offset, on links, buttons and section headings. One curve throughout: `cubic-bezier(0.2, 0.8, 0.2, 1)`. The level start of the ribbon draws over 1.5s on load (cubic ease-out); the hero's secondary text and tiles rise 14px and fade (0.9s, staggered 0.1s each, tiles from 0.9s); stops rise 16px and fade (0.7-0.8s) as the ribbon reaches them; bars lengthen and cards fold over 0.55s; a bright bone dash (the pulse) runs down a chooser branch when its row is pointed at, focused by keyboard or chosen (0.85s). The same pulse runs down a card's pole when the card is pointed at, focused by keyboard or becomes the one being read, and along the first stretch of the main ribbon (a fixed 90px dash, 0.9-1.8s by length) when a section is chosen: branch first, then the ribbon from 0.35s, then the first card's pole as the ribbon dash arrives. Those event pulses never run on load or on a resize. Underneath them the main ribbon has a constant pulse: bone dashes (84px long, one every 520px, 3px wide on thick ribbon and 2px on thin, 80% opacity) flow forward along the whole drawn ribbon at 170px a second, forever, and are clipped to the part of the ribbon that has been drawn. Only the stretches near the window animate, all on one clock so the dashes run on unbroken from stretch to stretch. Reduced motion gets no pulses at all (it gets the plain list). Reduced motion does not animate: it gets the plain list.

## Do's and Don'ts

### Do:
- **Do** let ribbon weight and stroke carry meaning: thick solid = employer, thin solid = own work, dashed = maintained, dotted = ahead.
- **Do** use #F0677A for any small red text or link on ink, and keep #D42B43 for lines and bars.
- **Do** state a role and a check source on every card, and keep the who-did-what line and tag visible on folded cards.
- **Do** mark each card with a bar on the side nearest the ribbon instead of boxing it.
- **Do** keep the choices as buttons that choose a section without scrolling the page or moving focus, stacked as one column of rows on every screen size, each a station on a branch from the ribbon.

### Don't:
- **Don't** put fills, borders, shadows or gradients behind cards or tiles.
- **Don't** use silk (#D42B43) for small text.
- **Don't** introduce a third accent, or round anything but the stamp and nodes.
- **Don't** vary ribbon weight for emphasis rather than ownership.
- **Don't** use the old teal, Bricolage Grotesque or IBM Plex looks on this route, and don't treat the legacy `--ground`, `--accent`, `--stack-*` tokens as part of this system.
- **Don't** make the choices navigate by link.
- **Don't** set the choices back into a row or grid, or give each a description, a legend or a bar; the 900px three-across breakpoint is gone and a row is a name, one short line and an arrow.

Not canonized (defects the build carries): the attribution tag (10.5px), stamp (11px) and check line (12.5px) sit at or under 12.5px, and the tag is tracked uppercase slab; these small sizes should not spread to new surfaces. Child cards use a 3px bar that no rule above explains beyond "smaller card".
