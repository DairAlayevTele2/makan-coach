---
name: Тренер Макан
description: A personal gym coach in Telegram, built as dark liquid glass over a slow red-and-blue light field.
colors:
  ground: "#08080b"
  text: "#f5f5f7"
  text-secondary: "rgba(235, 235, 245, .64)"
  text-tertiary: "rgba(235, 235, 245, .6)"
  hairline: "rgba(255, 255, 255, .09)"
  glass: "rgba(255, 255, 255, .05)"
  glass-hi: "rgba(255, 255, 255, .09)"
  rim: "rgba(255, 255, 255, .13)"
  float: "rgba(22, 22, 28, .8)"
  image-well: "#111116"
  invictus-red: "#ff453a"
  red-text: "#ff6b61"
  red-soft: "#ff8a82"
  set-green: "#30d158"
  on-green: "#052a10"
  warn-amber: "#ffd60a"
  led-blue: "#0a84ff"
  blue-text: "#5aa9ff"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Helvetica Neue, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Helvetica Neue, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Helvetica Neue, sans-serif"
    fontSize: "20px"
    fontWeight: 650
    letterSpacing: "-0.02em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Helvetica Neue, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  subhead:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Helvetica Neue, sans-serif"
    fontSize: "15px"
    fontWeight: 500
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Helvetica Neue, sans-serif"
    fontSize: "13px"
    fontWeight: 600
  caption:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Helvetica Neue, sans-serif"
    fontSize: "11px"
    fontWeight: 600
  numeral-xl:
    fontFamily: "ui-rounded, SF Pro Rounded, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "56px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
  numeral-lg:
    fontFamily: "ui-rounded, SF Pro Rounded, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "40px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  numeral-md:
    fontFamily: "ui-rounded, SF Pro Rounded, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
rounded:
  segment: "11px"
  thumb: "13px"
  control: "14px"
  media: "16px"
  bubble: "22px"
  tile: "26px"
  sheet: "30px"
  pill: "99px"
spacing:
  hairline-gap: "4px"
  tight: "8px"
  gap: "12px"
  tile: "16px"
  hero: "20px"
  section: "26px"
components:
  button-primary:
    backgroundColor: "{colors.invictus-red}"
    textColor: "#ffffff"
    typography: "{typography.subhead}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "50px"
  button-secondary:
    backgroundColor: "rgba(255, 255, 255, .1)"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "50px"
  button-tint:
    backgroundColor: "rgba(255, 69, 58, .16)"
    textColor: "{colors.red-soft}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "36px"
  button-confirm:
    backgroundColor: "{colors.set-green}"
    textColor: "{colors.on-green}"
    rounded: "{rounded.pill}"
    height: "50px"
  icon-button:
    backgroundColor: "rgba(255, 255, 255, .1)"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    size: "36px"
  tile:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.text}"
    rounded: "{rounded.tile}"
    padding: "{spacing.tile}"
  input:
    backgroundColor: "rgba(255, 255, 255, .08)"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "48px"
  pill:
    backgroundColor: "rgba(255, 255, 255, .08)"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 11px"
    height: "28px"
  segmented-option-on:
    backgroundColor: "rgba(255, 255, 255, .17)"
    textColor: "{colors.text}"
    rounded: "{rounded.segment}"
    height: "36px"
  set-tick:
    backgroundColor: "rgba(255, 255, 255, .08)"
    textColor: "{colors.text-tertiary}"
    rounded: "{rounded.pill}"
    size: "52px"
  set-tick-done:
    backgroundColor: "{colors.set-green}"
    textColor: "{colors.on-green}"
    rounded: "{rounded.pill}"
    size: "52px"
---

# Design System: Тренер Макан

## Overview

**Creative North Star: "Glass Over the Gym Lights"**

A dark, car-app-grade dashboard for one athlete. Everything sits on a near-black ground under a slow, blurred light field: Invictus red and the gym's blue LEDs, drifting over about 40 seconds. Panels are translucent white glass with a specular top highlight and a 1px rim, arranged as a two-column bento. Numbers are the heroes: large, rounded, tabular. Real backdrop blur is reserved for the things that float over scrolling content.

Density is phone-native and one-handed. Targets are big (50px primary buttons, 52px set inputs and ticks). Corners are generous and continuous. The palette is the iOS dark system set, with red as the single action voice and green as the reward for a logged set. The look stays clear of the flat list of grey cards that a typical Telegram bot produces.

**Key Characteristics:**
- Near-black ground with a living, blurred red/blue ambient field behind every screen.
- Translucent glass tiles (5% white) with an inset top highlight and a hairline rim; no opaque cards.
- Two-column bento grid; the key tile spans both columns.
- Rounded tabular numerals in a separate face from the UI text.
- One red action per view, as a pill; green means done.
- Authored 24px line icons with a 1.75 stroke and round caps; a cartoon SVG avatar is the only illustration.

## Colors

An iOS dark-mode system palette: four saturated signal colors on a black ground, with white at low alpha doing all the structural work.

### Primary
- **Invictus Red** (invictus-red): The single action color. Primary pill buttons, the current-week dot, the current cycle segment, default progress fill, caret, focus ring on inputs (at 70% alpha), the hero tile's diagonal wash (24% fading to 4%). Selection highlight uses it at 45%.
- **Red Text** (red-text): Red lifted for legibility as text or an icon on glass. Active tab label and icon, red tile headers, destructive text.
- **Red Soft** (red-soft): Text on red-tinted fills. Tint buttons, red pills, the next-weight suggestion line.

### Secondary
- **Set Green** (set-green): Completion only. A logged set's tick, a finished exercise card's rim (45%), protein-on-target bars, workout and rest-timer progress. Text on a solid green fill is **On Green** (on-green), never white.

### Tertiary
- **LED Blue** (led-blue): Informational fills. Note callouts (12% tint), blue pills, and the second hue of the ambient field.
- **Blue Text** (blue-text): Links, the keyboard focus outline, the body-weight chart line, the deload cycle segment, blue tile headers.
- **Warn Amber** (warn-amber): Calories bars and the overrun state of the rest timer. Never used for actions.

### Neutral
- **Ground** (ground): The page and `theme-color`. Everything else is translucent over it.
- **Text** (text): Primary text and numerals.
- **Text Secondary** (text-secondary): Dates, subtitles, units next to numerals, tile headers, inactive tabs.
- **Text Tertiary** (text-tertiary): Captions, chevrons, placeholders, set-column headers. It sits almost at the secondary level (60% vs 64%) so it stays legible on glass over dim light.
- **Hairline** (hairline): List dividers inset 16px from the left, the image-frame inner rim.
- **Glass / Glass Hi** (glass, glass-hi): Tile fill at rest, and the pressed state.
- **Rim** (rim): The 1px ring around avatars.
- **Float** (float): The fill of floating glass (tab bar, sheet, rest timer, sticky workout header) under backdrop blur.
- **Image Well** (image-well): The backing behind exercise renders while they load.

### Named Rules
**The One Red Voice Rule.** Each view gets one solid red pill. Secondary actions are white-glass (10%) or red-tint (16%) pills. Red appears elsewhere only as state: the current dot, the current segment, progress.

**The Green Is Earned Rule.** Green appears only after the user completes something (a set, a goal, a workout). It is never decoration or a call to action.

**The White-Alpha Structure Rule.** Fills, dividers, tracks and rims are white at 5–17% alpha, never grey hex. Glass has to let the light field show through.

## Typography

**Display Font:** the system UI stack (-apple-system / SF Pro Text, with Segoe UI and Roboto as fallbacks)
**Numeral Font:** ui-rounded / SF Pro Rounded, tabular figures

**Character:** This is native-platform type on purpose. The owner chose an Apple feel, and the UI face is iOS's own. Only the numerals get their own voice: they switch to the rounded cut with tabular figures, which keeps weights, reps and timers soft but steady.

### Hierarchy
- **Display** (700, 34px, 1.08, -0.03em, balanced wrap): The large screen title at the top of each tab.
- **Headline** (700, 28px, 1.05): The hero tile's workout title. Sheet titles use 24px; the sticky workout header uses 22px.
- **Title** (650, 20px): Section headings between groups. Exercise names in a workout card use 18px at 650.
- **Body** (400, 16px, 1.4, -0.01em): List titles (500) and running text. Intro copy is capped at 30ch.
- **Subhead** (500, 15px): The date under a title, Makan's speech bubble, units after numerals, sheet steps.
- **Label** (600, 13px): Field labels, tile footers, pills (500), list subtitles (400).
- **Caption** (600, 11px): Tab labels, weekday letters, cycle labels.
- **Numerals** (600, rounded, tabular): 56px for the rest timer, 40px for big stats, 28px for bento stats, 22px inside set inputs. A unit after a numeral drops back to the UI face at 15px/500 in secondary text.

### Named Rules
**The Rounded Numbers Rule.** Any measured value (weight, reps, kcal, time, set index, numeric input) uses the rounded tabular face. Words never do.

**The Sentence Case Rule.** Labels, tabs and pills are sentence case with no tracking. Nothing in the system is set in uppercase.

## Layout

There is one column, capped at 560px and centered, with 16px gutters and safe-area padding top and bottom. The bottom padding (120px, or 150px during a workout) leaves room for the floating bars. Content sits in a two-column bento with 12px gaps. A hero or key tile spans both columns; data tiles pair up, each at least 132px tall, with the number at the top and the bar or sparkline pushed to the foot. Section headings sit 26px above and 10px above their group, inset 4px to line up with the tile curve.

Lists use the inset-grouped pattern: rows at least 52px tall with 12/16px padding and 52px thumbnails, and dividers that start 16px in. The workout set row is a fixed grid (22px index, two flexible inputs, 52px tick) with 8px gaps.

The desktop layout is the same phone column centered on the light field. There are no other breakpoints.

## Elevation & Depth

Depth comes in three tiers: the light field, glass at rest, and floating glass. Shadows are soft and ambient, and they always pair with an inset highlight. Nothing uses a hard offset shadow.

### Shadow Vocabulary
- **Glass rest** (`inset 0 1px 0 rgba(255,255,255,.22), inset 0 0 0 1px rgba(255,255,255,.09), 0 10px 30px rgba(0,0,0,.28)`): Every tile, group and exercise card. A 160° white sheen (10% fading to 0 at 38%) lies over it.
- **Float** (`inset 0 1px 0 rgba(255,255,255,.22), inset 0 0 0 1px rgba(255,255,255,.1), 0 18px 40px rgba(0,0,0,.5)` plus `backdrop-filter: blur(28px) saturate(190%)`): Tab bar, bottom sheet, rest timer, sticky workout header.
- **Action lift** (`0 8px 20px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.25)`): Primary pill buttons and the avatar button.
- **State rim** (`inset 0 0 0 1.5px` red at 35–55% or green at 45%): The current exercise or set, and a completed exercise.

### Named Rules
**The Blur Only When Floating Rule.** Real backdrop blur is used only on surfaces that float over scrolling content. Tiles in the flow are translucent with no blur.

## Shapes

Corners are generous and nested: radius shrinks as elements nest inward. Tab bar and sheet top corners are 30px; tiles 26px; set rows, speech bubbles and exercise animations 22px; set inputs, exercise images and note callouts 16px; inputs and segmented tracks 14px; list thumbnails 13px; segmented options 11px. Buttons, pills, chips, icon buttons, ticks, avatars and week dots are full pills or circles. The speech bubble has one 6px corner at bottom-left, its tail toward the avatar. There are no stroked borders. Edges come from inset rings and white-alpha fills.

## Components

### Buttons
Tactile pills that press in.
- **Shape:** Full pill (99px), 50px tall, 18px icon with an 8px gap.
- **Primary:** Invictus Red fill, white 17px/600 text, action-lift shadow. One per view.
- **Secondary:** 10% white glass with a top highlight, primary text.
- **Small / Tint:** 36px tall, 15px. The tint variant has a 16% red fill and Red Soft text, with no shadow; it is used for "Start" beside section headings.
- **Confirm:** Set Green fill with On Green text.
- **Danger:** Transparent, with Red Text and a 1px red rim at 40%.
- **Icon button:** A 36px circle in 10% white.
- **Press:** scale(.97) and brightness(.92) over 200ms on the system ease. **Focus:** 2px Blue Text outline, 2px offset.

### Chips
- **Segmented control:** A 14px track in 7% white with 3px padding. Options are 36px, 11px radius, secondary text. The selected option gets a 17% white fill, primary text, a small drop shadow and a top highlight.
- **Quick food chips:** 36px pills in 8% white. The kcal figure is in tertiary text using the rounded numeral face. Press scales to .96.
- **Pills (meta):** 28px pills in 8% white with a 15px icon in secondary color. Red, green and blue variants are tinted fills (16–18%) with matching soft text.

### Cards / Containers
- **Corner Style:** 26px.
- **Background:** Glass (5% white). The hero tile adds a red diagonal wash.
- **Shadow Strategy:** Glass rest (see Elevation & Depth).
- **Border:** Inset 1px white at 9%, never a stroke.
- **Internal Padding:** 16px. The hero tile uses 20px.
- **Tile header:** A 14px/600 row with an 18px icon, in secondary text or tinted by meaning (red, green, blue, amber). It names the tile's metric.
- **Tappable tiles:** Press scales to .98 and fills to Glass Hi.

### Inputs / Fields
- **Style:** 48px tall, 14px radius, 8% white fill, inset 1px white ring at 6%, 17px text. Number inputs use the rounded tabular face. Selects carry a drawn chevron. Labels are 13px/600 secondary text above the field.
- **Focus:** The fill lifts to 11% and the ring turns into a 1.5px Invictus Red inset at 70%. There is no outline.
- **Set inputs:** 52px tall, 16px radius, centered 22px numerals.

### Navigation
- **Tab bar:** A floating glass capsule (30px radius, 6px padding) with six equal tabs, 14px above the bottom safe area and at most 440px wide. Each tab is a 23px icon over an 11px/600 label in secondary text. The active tab has Red Text and a 10% white inner pill with a 24px radius. The bar hides during a workout.
- **Sheets:** Slide up from the bottom (30px top radius, Float glass, 38×5px grabber, close icon button top-right) over a 50% black scrim. Drag down to dismiss.

### Set Row (signature)
Logging a set takes one tap. Weight and reps sit in large centered numeral inputs, followed by a 52px round tick. The current set has a red inset rim, and its tick pulses with a soft red halo every 2s. Tapping the tick turns the row 13% green and the tick solid green with a dark check.

### Rest Timer (signature)
A floating glass capsule (26px radius) centered above the bottom edge. It shows a 56px rounded countdown, a 4px green progress bar and the next exercise. On overrun the numeral and bar turn amber. It rises in over 280ms.

### Coach Line
The Makan avatar (a circular SVG on a red radial gradient with a rim ring) sits beside a speech bubble at the bottom edge, so the avatar is visibly the speaker.

### Progress Marks
Bars are 8px tracks in 9% white with a rounded fill (red by default, green when on target, amber for calories, blue for weight). The week strip has seven circles: done in red, today with a white inset ring. The cycle strip has six 8px segments: past at 55% red, current in solid red, and the deload week in blue.

## Do's and Don'ts

### Do:
- **Do** put every surface in the flow on Glass (5% white) with the glass rest shadow and sheen. Keep real blur for floating surfaces.
- **Do** set every measured value in the rounded tabular face, with its unit in 15px secondary UI text.
- **Do** keep one solid red pill per view. Make other actions white-glass or red-tint pills.
- **Do** use authored 24px line icons (1.75 stroke, round caps and joins, currentColor), sized 15–24px depending on the slot.
- **Do** keep touch targets at least 36px, and 48–52px for anything used mid-set.
- **Do** run state changes at 200ms on `cubic-bezier(.22, 1, .36, 1)`, and turn every animation off under reduced motion.

### Don't:
- **Don't** use opaque grey cards or grey hex fills. Structure is white at low alpha over the light field.
- **Don't** use green for anything the user hasn't completed, or amber for actions.
- **Don't** set white text on Set Green. Use On Green.
- **Don't** add stroked borders. Edges are inset rings.
- **Don't** use emoji or icon-font glyphs. Icons come from the authored SVG set.
- **Don't** add real photos of the owner or the gym. Exercise imagery is the dark-studio 3D renders, and the only character art is the SVG avatar.
