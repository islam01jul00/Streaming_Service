---
name: أثير (Atheer)
description: A live-streaming app drawn as an orienteering map, Arabic first, with a purple course that shows how far the broadcast has got.
colors:
  course: "#6a1fb0"
  course-strong: "#531390"
  on-course: "#ffffff"
  tint: "#f4eefa"
  live: "#c94000"
  on-live: "#ffffff"
  control-flag: "#f26a1b"
  danger: "#b3202e"
  background: "#ffffff"
  popover: "#ffffff"
  foreground: "#211a2b"
  quiet: "#625770"
  rule: "#d9cee6"
  field-rule: "#8d7fa0"
  map-thicket: "#a8c47c"
  map-open: "#facc54"
  map-water: "#78b8e2"
  map-contour: "#b5713f"
  map-path: "#2a2433"
  night-course: "#c79bf5"
  night-course-strong: "#dabcfb"
  night-on-course: "#22103a"
  night-tint: "#2b213b"
  night-live: "#ff8a4c"
  night-on-live: "#2b0f00"
  night-danger: "#ff9099"
  night-background: "#1b1525"
  night-popover: "#251d33"
  night-foreground: "#f4effa"
  night-quiet: "#b9acc9"
  night-rule: "#43365a"
  night-field-rule: "#8a7ba1"
  night-map-thicket: "#344a2f"
  night-map-open: "#685220"
  night-map-water: "#345c7c"
  night-map-contour: "#7d553c"
  night-map-path: "#8f84a3"
typography:
  display:
    fontFamily: "'Sofia Sans Extra Condensed Variable', 'Noto Sans Arabic Variable', system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 800
    lineHeight: 1.2
    fontVariation: "'wdth' 62.5"
  headline:
    fontFamily: "'Sofia Sans Extra Condensed Variable', 'Noto Sans Arabic Variable', system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1.25
    fontVariation: "'wdth' 62.5"
  section:
    fontFamily: "'Sofia Sans Extra Condensed Variable', 'Noto Sans Arabic Variable', system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.3
    fontVariation: "'wdth' 62.5"
  dialog-title:
    fontFamily: "'Sofia Sans Extra Condensed Variable', 'Noto Sans Arabic Variable', system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 800
    lineHeight: 1.3
    fontVariation: "'wdth' 62.5"
  subsection:
    fontFamily: "'Sofia Sans Extra Condensed Variable', 'Noto Sans Arabic Variable', system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.35
    fontVariation: "'wdth' 62.5"
  title:
    fontFamily: "'Sofia Sans Variable', 'Noto Sans Arabic Variable', system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.375
  body:
    fontFamily: "'Sofia Sans Variable', 'Noto Sans Arabic Variable', system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "'Sofia Sans Variable', 'Noto Sans Arabic Variable', system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.6
  code:
    fontFamily: "'Red Hat Mono Variable', ui-monospace, monospace"
    fontSize: "0.875rem"
rounded:
  md: "6px"
  lg: "8px"
  xl: "10px"
  full: "9999px"
spacing:
  "1.5": "6px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
components:
  button-primary:
    backgroundColor: "{colors.course}"
    textColor: "{colors.on-course}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "6px 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.course-strong}"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.course}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "6px 20px"
    height: "44px"
  button-outline-hover:
    backgroundColor: "{colors.tint}"
  button-ghost:
    textColor: "{colors.course}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "6px 20px"
    height: "44px"
  button-ghost-hover:
    backgroundColor: "{colors.tint}"
  button-icon:
    textColor: "{colors.course}"
    rounded: "{rounded.lg}"
    size: "44px"
  button-destructive:
    backgroundColor: "{colors.background}"
    textColor: "{colors.danger}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "6px 20px"
    height: "44px"
  button-destructive-hover:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.background}"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "48px"
  copy-field:
    textColor: "{colors.foreground}"
    typography: "{typography.code}"
    rounded: "{rounded.lg}"
    padding: "8px 14px"
    height: "48px"
  live-label:
    backgroundColor: "{colors.live}"
    textColor: "{colors.on-live}"
    rounded: "{rounded.md}"
    padding: "2px 10px"
  idle-label:
    textColor: "{colors.quiet}"
  menu-item:
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "44px"
  menu-item-highlighted:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.course}"
  dialog:
    backgroundColor: "{colors.popover}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
    padding: "32px"
  stream-stage:
    backgroundColor: "{colors.background}"
    rounded: "{rounded.xl}"
  avatar:
    backgroundColor: "{colors.course}"
    textColor: "{colors.on-course}"
    rounded: "{rounded.full}"
    size: "40px"
---

# Design System: أثير (Atheer)

## Overview

**Creative North Star: "The Orienteering Map"**

Every stream is a place. Its id generates a piece of printed map (brown contours, dotted thicket, open yellow land, hatched marsh, dashed paths and boulders), so the same stream always has the same terrain, by day and by night. Over that terrain runs a purple course with four controls: ready, signal, picture, viewers. A leg is drawn only when that step has been observed, so the map reports the broadcast and never decorates it with hope.

Around the map, the interface is as plain as a map's margin: flat ground, fine purple rules, tall condensed lettering and solid purple actions. The terrain supplies the colour and texture; controls and text stay quiet beside it. Orange appears at one moment, when a stream is live.

Arabic is the default and reads right to left; English is a full left-to-right design, not a translation laid over it. The theme follows the device until the user picks one; day and night are both full palettes. Both choices are made by the user and remembered.

**Key Characteristics:**
- Generated terrain, unique and constant per stream
- One purple course whose legs are evidence, not promises
- Tall condensed display lettering in Arabic and Latin
- Flat surfaces divided by one-pixel rules
- Orange reserved for live
- Right-to-left and left-to-right as true mirrors

## Colors

A white map ground printed in natural map inks, overprinted in purple; at night the same map on a deep violet ground. The token names without a prefix are the day map. Each has a counterpart prefixed `night-`, except the control flag, which is the same in both; in code the names are the same and the values swap.

### Primary
- **Course Purple** (`course`): the course itself, primary buttons, outlines, links, icon actions, focus rings, text selection and the current page's underline. It also sets page titles, broadcast figures, list headings and the structural rules.
- **Deep Course** (`course-strong`): the hover state of solid purple and of links. It is darker by day and lighter by night.
- **Course Tint** (`tint`): hover ground for outline and ghost buttons, rows and menu items, and the fill of loading placeholders.

### Secondary
- **Live Orange** (`live`, with `on-live` for text): the ground of the live label.
- **Control-Flag Orange** (`control-flag`): the lower half of the white-and-orange flag inside the live label, the same in both themes.

### Tertiary
- **Map inks** (`map-thicket`, `map-open`, `map-water`, `map-contour`, `map-path`): used only by the terrain drawing. They are not interface colours.
- **Danger Red** (`danger`): deleting, form errors, failed fields and the lost-connection bar. It turns pink at night.

### Neutral
- **Map Ground** (`background`): the page, inputs, outline buttons, and the halo that lifts the course off the terrain.
- **Raised Ground** (`popover`): dialogs, menus, toasts and message panels. By day it equals the ground; at night it is one step lighter.
- **Ink** (`foreground`): body text, field labels, stream names in the list and dialog titles.
- **Quiet Ink** (`quiet`): dates, hints, counts, placeholders and the off-air label.
- **Fine Rule** (`rule`): row dividers, thumbnail edges, and menu and dialog borders. It is too faint to be the only edge of a control.
- **Field Rule** (`field-rule`): the edge of inputs, copy fields and toasts, where an edge must be seen.

### Named Rules
**The Orange Means Live Rule.** Orange means a stream is live and nothing else. It is never a warning, a highlight, a hover state or an accent.

**The Purple Acts Rule.** Purple is the course and all actions. The one exception is destroying something, which is red. Small utility icons (show, hide, close) may rest in quiet ink and turn purple on hover.

**The Two Maps Rule.** Every new colour is chosen for the day map and the night map together. Text on purple and on orange turns dark at night, so it always comes from `on-course` or `on-live`, never from a fixed white.

## Typography

**Display Font:** Sofia Sans Extra Condensed for Latin, Noto Sans Arabic at 62.5% width for Arabic (with system-ui)
**Body Font:** Sofia Sans for Latin, Noto Sans Arabic for Arabic (with system-ui)
**Label/Mono Font:** Red Hat Mono, for addresses and keys

**Character:** Tall, narrow and heavy for names and titles, like lettering on a map sheet; open and even for everything else. The Latin face is already condensed, while the Arabic condenses through its width axis (`font-stretch: 62.5%`), so the two scripts stand at a similar weight and rhythm.

### Hierarchy
- **Display** (800, 4.5rem, 1.2): the dashboard band's title from 1280px up; it uses the headline size below that.
- **Headline** (800, 3rem, 1.25): page titles and a stream's name on its own pages, where it drops to the section size below 640px.
- **Section** (800, 2.25rem, 1.3): the list heading, message-page titles, and the time-on-air and viewer figures.
- **Dialog title** (800, 1.875rem, 1.3): dialogs only, in ink.
- **Subsection** (800, 1.5rem, 1.35): settings and account sections, and the message under a stream's map.
- **Title** (600, 1.125rem, 1.375): stream names in the list. The same size at regular weight and normal leading carries lead sentences.
- **Body** (400, 1.0625rem, 1.6): everything else. Notes beside labels and toasts use 1rem.
- **Label** (600, 1.0625rem, 1.6): buttons, links, field labels, navigation and list headings. The live label uses 700.
- **Code** (400, 0.875rem): server addresses, keys and links, always left to right.

### Named Rules
**The Room for Marks Rule.** Large Arabic titles need more line height than Latin ones: 1.2 to 1.35, as set in the scale, never Tailwind's tighter defaults. Where a title is also cut to a number of lines, add 0.15em of block padding and cancel it with an equal negative margin, so the clipping edge clears the hamza above and the tails below. Check with a name such as «سهرة الألعاب مع نور».

**The Steady Figures Rule.** Figures that change use tabular numerals, and digits are Western in both languages, matching the clock and the addresses.

## Layout

Content sits in a centred column up to 80rem wide, with 16px side padding that becomes 32px from 640px. The top bar is at least 64px tall and wraps rather than overflowing when text is large. The account page narrows to 56rem and forms to 28rem. Spacing follows a 4px step; the usual gaps are 12px between buttons, 16 to 24px within a group and 32 to 40px between sections.

- **Map band:** from 1024px, words take 9 parts and the map 11, at least 25rem tall. The map runs off the page's far edge while the words stay aligned to the column. Below 1024px they stack: on the dashboard the map (15rem) follows the words, and on sign-in the map (13rem) comes first.
- **Stream page:** from 1024px, the stage and a 23rem settings column with a 40px gap; stacked below that.
- **Watch page:** the video is as wide as fits while the name stays in view below it.
- **Stream list:** fixed column widths, so nothing shifts as names and statuses change. The last-change column drops below 1280px, the created column below 1024px and the status column below 768px, where the status moves under the name.
- **Touch:** controls are at least 44px tall, and text fields and copy fields are 48px.

### Named Rules
**The True Mirror Rule.** Both directions must mirror. Use logical start and end properties; reverse the course's reading direction, the slanted map edge and the arrows that point along the text. The terrain itself does not flip: it is a place.

**The Codes Stay Put Rule.** Addresses, keys, emails, passwords and the clock stay left to right in both languages, and so do the controls inside their fields.

**The Status Below Rule.** A status label sits below the stream's name, never above it. In the list it may take its own column after the name.

## Elevation & Depth

Surfaces are flat and separated by rules, not shadows. Depth on the map comes from halos: the course and its labels carry an outline in the ground colour, as if overprinted. Only things that float over the page and will go away again cast a shadow, and at night they also use the raised ground.

### Shadow Vocabulary
- **Dialog** (`box-shadow: 0 24px 60px -16px rgb(33 26 43 / 0.45)`): dialogs, over a night-violet scrim at 65%.
- **Menu** (`box-shadow: 0 16px 40px -12px rgb(33 26 43 / 0.35)`): the account menu.
- **Toast** (`box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1)`): toasts, from the toast library's default.

### Named Rules
**The Printed Flat Rule.** If it stays on the page it has no shadow. Give it a rule, or nothing.

## Shapes

Corners are gently rounded and grow with the object: 6px for labels and menu items, 8px for buttons, fields and terrain thumbnails, 10px for stages, dialogs, menus and message panels. Only the avatar is round.

Purple one-pixel rules mark the page's structure (top bar, map band, stage, settings sections); pale ones divide rows. Outline buttons, destructive buttons and form errors have a 2px edge.

The signature silhouette is the slanted map edge. From 1024px the map meets the words on a diagonal 110px across, with a purple line along it, leaning the opposite way in the other direction. Below 1024px the edge is straight. The course's own shapes are those of the sport: a triangle to start, circles for controls, a double circle to finish.

## Components

### Buttons
Solid, plain and quick.
- **Shape:** gently rounded (8px), at least 44px tall, with 20px icons and an 8px gap.
- **Primary:** solid purple. One per group, for the next thing to do.
- **Hover / Focus:** colours change over 150ms and nothing moves. Focus is a 3px purple outline, 2px clear of the control.
- **Outline:** a 2px purple edge on the ground colour, for the second choice. **Ghost:** purple text only, for cancelling and icon actions. Both hover to the tint.
- **Destructive:** a 2px red edge that fills red on hover, used to confirm a deletion.
- **Over video:** white on a night-violet bar at 85%, with a translucent white hover and a white focus ring, the same in both themes.
- **Disabled:** 55% opacity. Where a rule is the reason, say so in words nearby or in the tooltip.

### Status Labels
- **Live:** an orange label with the control flag and the word in bold. **Off air:** plain quiet text, with no box.
- The word is always present; colour is never the only sign.

### Cards / Containers
The system has no cards. Content sits on the ground between rules. Framed surfaces are limited to the stage, dialogs, menus, toasts and the message panel that lies on a full-page terrain.
- **Corner Style:** 10px, or 8px for toasts.
- **Border:** purple for the stage and message panel, pale for dialogs and menus, field rule for toasts.
- **Internal Padding:** 24px in dialogs, 32px from 640px; 28px in message panels.

### Inputs / Fields
- **Style:** ground colour, field-rule edge, 8px corners, 48px tall. The label is above in semibold and the hint below in quiet ink.
- **Focus:** the edge turns purple with a 2px outline against it.
- **Error / Disabled:** the edge turns red and the message replaces the hint; disabled is 60% opacity.
- **Copy field:** a value in the mono face, always left to right, with a 96px copy action behind a dividing rule. The key and any address containing it are covered by twelve dots until revealed, and a changed key is covered again.

### Navigation
- **Top bar:** logo and page link at the start; language, theme and account at the end; a purple rule beneath. The current page is purple with a 4px underline. Below 640px, a signed-in user finds language and theme in the account menu instead, so the bar fits a 320px screen. On a phone held sideways (`sideways`: at least 40rem wide, at most 30rem tall) the watch page puts the name beside the picture, and the sign-in pages keep form and map side by side (`split`).
- **Logo:** two uneven rings around a dot (a hill seen from above, and a signal spreading), beside the name in display lettering in the current language.
- **Menu:** 44px items that take the tint and purple when highlighted.
- **Toasts:** at the bottom centre, on the raised ground.

### Stream Row
The whole row opens the stream. It has a terrain thumbnail (112 by 64px, 80px wide on phones, drawn at 0.45 scale), the name on up to two lines, status, dates, then copy and delete. Hovering tints the row and turns the name purple.

### Terrain
A canvas drawing seeded by the stream's id. Marsh is ruled in lines every 5px, thicket is broken by a staggered screen of dots, and every fifth contour is heavier. It is decorative and hidden from assistive technology, so what it illustrates must also be written nearby.

### Course (signature)
The four controls zigzag across the map in reading order: ready, signal, picture, viewers.
- **Ahead:** a dashed line (2.5px) and hollow controls. **Run:** a solid line (3.5px), drawn over 900ms from one control to the next (`cubic-bezier(0.16, 1, 0.3, 1)`), after which the control's centre fills in. The triangle and the finish keep their shapes; only the leg shows that viewers have arrived.
- **Next:** the control being waited for thickens and thins every 2.4s. Only one does so at a time.
- **Not run:** on sign-in and sign-up the course is all dashed and nothing pulses.
- **Slim:** once the video covers the map, the course continues as a straight 64px strip below it.
- Under reduced motion things fade in place: legs and punches appear over 250ms, nothing draws, slides or pulses, and the next control is marked by a heavier line.

### Stage
One 16:9 frame for the whole life of a broadcast: terrain with a written message beneath it, then the video in the same place. On phones it is 24rem tall until the picture arrives. The owner sees the course; viewers see the terrain and message without it. The course is allowed to reach the picture before the video fades in (500ms), and nothing below moves.

### Standalone Player
The video alone, always on the night palette whatever the app's theme. It has the same control bar, icons, 44px targets and 8px corners as the player in the app, and it follows the page's language and direction.

### Named Rules
**The Observed Steps Rule.** The course never claims a step that was not observed. Signal needs a live status, picture needs actual video, and viewers need both a picture and a count above zero. People who arrive before the picture are waiting, not watching.

## Do's and Don'ts

### Do:
- **Do** seed the terrain with the stream's own id, so its map is the same everywhere it appears.
- **Do** write the broadcast's state in words wherever the course or live label shows it.
- **Do** check every screen in Arabic and English, by day and by night.
- **Do** keep the 1.2 to 1.35 line heights on display text, and pad any display text that is clipped.
- **Do** use the field rule, not the fine rule, for the edge of anything people type in.
- **Do** keep the ground-coloured halo under any course line or label drawn on terrain.

### Don't:
- **Don't** use orange for anything but live.
- **Don't** draw a leg because a step is expected or usually follows; wait until it has been observed.
- **Don't** put a status, category or small label above a name or title.
- **Don't** use the map inks for buttons, text or status.
- **Don't** mirror the terrain, the addresses or the clock.
- **Don't** put a shadow on anything that stays on the page.
- **Don't** wrap content in cards; divide it with rules.
