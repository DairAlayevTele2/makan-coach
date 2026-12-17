---
name: Тренер Макан
description: A personal gym coach in Telegram, built as a cartoon garage — cel-shaded flat panels with crisp cast shadows, matching the TOON cars.
colors:
  ground: "#121318"
  text: "#f4f2ec"
  text-secondary: "rgba(244, 242, 236, .68)"
  text-tertiary: "rgba(244, 242, 236, .6)"
  hairline: "rgba(255, 255, 255, .08)"
  panel: "#1c1e26"
  panel-lit: "#23262f"
  well: "#101116"
  control: "#2c2f3a"
  control-lip: "#0d0e12"
  float: "#191b22"
  image-well: "#0c0c10"
  ink: "#15120c"
  cream: "#f4f2ec"
  cream-lip: "#a9a49a"
  red: "#d8342a"
  red-lit: "#e8463a"
  red-lip: "#9c1f17"
  red-text: "#ff7a6e"
  blue: "#2c5fdc"
  blue-lit: "#3a6ef0"
  blue-lip: "#1b3f9e"
  blue-text: "#8aa9ff"
  amber: "#f2b705"
  amber-lit: "#ffc81f"
  amber-lip: "#b98a00"
  green: "#27b257"
  green-lit: "#34c466"
  green-lip: "#17803d"
  on-green: "#04220f"
  race-sky: "#1a1d2b"
typography:
  display:
    fontFamily: "Unbounded, -apple-system, sans-serif"
    fontSize: "30px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Unbounded, -apple-system, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Unbounded, -apple-system, sans-serif"
    fontSize: "19px"
    fontWeight: 800
    letterSpacing: "-0.01em"
  section:
    fontFamily: "Unbounded, -apple-system, sans-serif"
    fontSize: "17px"
    fontWeight: 700
  button:
    fontFamily: "Unbounded, -apple-system, sans-serif"
    fontSize: "15px"
    fontWeight: 700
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
  numeral-hero:
    fontFamily: "Unbounded, -apple-system, sans-serif"
    fontSize: "44px"
    fontWeight: 800
    lineHeight: 1
  numeral-lg:
    fontFamily: "ui-rounded, SF Pro Rounded, -apple-system, sans-serif"
    fontSize: "40px"
    fontWeight: 600
    lineHeight: 1
    fontFeature: "tnum"
  numeral-md:
    fontFamily: "ui-rounded, SF Pro Rounded, -apple-system, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1
    fontFeature: "tnum"
rounded:
  segment: "11px"
  thumb: "13px"
  control: "14px"
  media: "16px"
  bubble: "22px"
  tile: "24px"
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
  panel:
    background: "linear-gradient(158deg, {colors.panel-lit} 0 46%, {colors.panel} 46%)"
    shadow: "0 6px 0 rgba(0, 0, 0, .42)"
    rounded: "{rounded.tile}"
    padding: "{spacing.tile}"
  paint-tile:
    background: "linear-gradient(158deg, {colors.red-lit} 0 44%, {colors.red} 44%)"
    variants: "red | blue | amber (ink text) | green (on-green text)"
    rounded: "{rounded.tile}"
  button-primary:
    backgroundColor: "{colors.red}"
    lip: "0 5px 0 {colors.red-lip}"
    pressed: "translateY(4px), lip 1px"
    textColor: "#ffffff"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    height: "52px"
  button-secondary:
    backgroundColor: "{colors.control}"
    lip: "0 5px 0 {colors.control-lip}"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    height: "52px"
  button-confirm:
    backgroundColor: "{colors.green}"
    lip: "0 5px 0 {colors.green-lip}"
    textColor: "{colors.on-green}"
    rounded: "{rounded.pill}"
  input:
    backgroundColor: "{colors.well}"
    shadow: "inset 0 3px 0 rgba(0, 0, 0, .45)"
    focus: "inset 0 0 0 2px {colors.amber}"
    rounded: "{rounded.control}"
    height: "48px"
  segmented-option-on:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    lip: "0 3px 0 {colors.cream-lip}"
    rounded: "{rounded.segment}"
  set-tick:
    backgroundColor: "{colors.control}"
    lip: "0 4px 0 {colors.control-lip}"
    rounded: "{rounded.pill}"
    size: "52px"
  set-tick-current:
    backgroundColor: "{colors.red}"
    lip: "0 4px 0 {colors.red-lip}"
  set-tick-done:
    backgroundColor: "{colors.green}"
    lip: "0 4px 0 {colors.green-lip}"
  tab-active:
    backgroundColor: "{colors.red}"
    lip: "0 4px 0 {colors.red-lip}"
    textColor: "#ffffff"
---

# Design System: Тренер Макан

## Overview

**Creative North Star: "Toy Garage Under Gym Lights"**

The app is a toy garage for one athlete. Every surface is a cel-shaded flat object, like the TOON cars (LePointBAT) that live in the garage: one lit facet and one shadow facet split by a hard diagonal edge, no gradient ramps, and a crisp dark cast shadow under the object as if it sits on the floor. The ground is dark asphalt because the owner uses the app in a dim gym; colour comes from car paint, not light.

Density stays phone-native and one-handed: 52px primary buttons and set ticks, a two-column bento, numbers as heroes.

**Key Characteristics:**
- Asphalt ground #121318, no ambient light field, no blur, no glass, no glow.
- Panels: flat #1c1e26 with a lighter facet (hard stop at 46% on a 158° diagonal) and `0 6px 0` cast shadow.
- Paint tiles in car colours (red, blue, amber, green) with the same hard facet split, a darker band along the bottom edge, and the 3D exercise figure as a grayscale `screen` decal.
- Chunky pill buttons with a darker lip under them; pressing pushes the button down onto its lip. This press is the signature interaction, used on buttons, set ticks, tabs, shop options and food chips.
- Inputs and segmented controls are recessed wells (inset top shadow); the selected segment is a cream key with a lip.
- Unbounded (self-hosted from `fonts/`) for titles, section heads, buttons and hero numerals; the system stack for UI text; ui-rounded tabular numerals in data and set inputs.

## Colors

- **Red** carries the single action per view: primary buttons, active tab, current set tick, hero tile paint. Lit and lip shades are fixed partners (`red-lit`, `red-lip`), never computed.
- **Green** means done: a logged set, a finished exercise rim, the progress fill.
- **Amber** is money and focus: cash pills, the race tile, level-up, focus rings, the caret, the back link, the next-weight suggestion. Text on amber is `ink`.
- **Blue** is information and secondary paint: week tile, water, notes, deload.
- **Cream** (#f4f2ec) is the light material: Makan's speech bubble, the selected segment, the hero tile's button.

## Typography

Unbounded is the display voice (wide, rounded geometric, with Cyrillic), used at 700–800 only. Body copy stays on the system stack at 13–17px. Data numerals use ui-rounded with tabular figures so logged weights align.

## Depth and motion

Depth is a flat stack: ground → panel (6px cast) → control (lip 3–5px) → pressed control (lip 1px). There are no soft blurred shadows. Motion: 160ms press and release, 240ms sheet rise, a gentle bob on the current set tick; everything is off under `prefers-reduced-motion`.

## 3D

The garage and the race render the TOON cars with three.js on transparent or flat backgrounds, warm key light plus a red rim light, a soft blob shadow under each car, and optional floor neon. All models are normalized to a 1.9-unit length, wheels on y = 0, nose toward −Z.

## Race ("Трафик")

Flat night city: sky and fog #1a1d2b, asphalt #2b2d36 with cream lane dashes, amber edge lines, red-and-white curbs, flat coloured blocks for buildings. HUD uses Unbounded for distance with a 3px dark text shadow, an amber speed pill with a lip, and the standard panel card for start, pause and results.

## Do and don't

- Do give every new surface a lit facet and a cast shadow; do give every new control a lip that presses.
- Don't reintroduce glass, backdrop blur, radial glows or gradient ramps.
- Don't use the hard offset shadow on text or icons; it belongs to objects.
- Don't put white text on amber or green paint; use `ink` / `on-green`.
