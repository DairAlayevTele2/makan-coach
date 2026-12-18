---
name: Тренер Макан
description: A personal gym coach in Telegram in a clean white Apple / Tesla app style — white cards on light grey, soft shadows, SF type, black pill buttons.
colors:
  ground: "#f2f2f7"
  card: "#ffffff"
  text: "#1d1d1f"
  text-secondary: "#6e6e73"
  text-tertiary: "#7c7c80"
  hairline: "rgba(60, 60, 67, .12)"
  well: "#f2f2f7"
  fill: "rgba(118, 118, 128, .12)"
  black: "#1d1d1f"
  red: "#ff3b30"
  red-text: "#d70015"
  blue: "#007aff"
  blue-text: "#0066cc"
  orange: "#ff9f0a"
  orange-text: "#b25000"
  green: "#34c759"
  green-text: "#248a3d"
  image-well: "#0c0c10"
  race-sky: "#e9edf2"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Segoe UI, Roboto, Helvetica Neue, sans-serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    letterSpacing: "-0.025em"
  section:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    letterSpacing: "-0.02em"
  button:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, sans-serif"
    fontSize: "17px"
    fontWeight: 600
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Helvetica Neue, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, sans-serif"
    fontSize: "13px"
    fontWeight: 600
  numeral-lg:
    fontFamily: "ui-rounded, SF Pro Rounded, -apple-system, sans-serif"
    fontSize: "40px"
    fontWeight: 600
    lineHeight: 1
    fontFeature: "tnum"
rounded:
  segment: "8px"
  control: "12px"
  thumb: "14px"
  bubble: "20px"
  tile: "22px"
  sheet: "28px"
  pill: "99px"
spacing:
  tight: "8px"
  gap: "12px"
  tile: "16px"
  hero: "20px"
  section: "28px"
components:
  card:
    background: "{colors.card}"
    shadow: "0 1px 2px rgba(0,0,0,.04), 0 6px 20px rgba(0,0,0,.05)"
    rounded: "{rounded.tile}"
  fill-tile:
    background: "linear-gradient(180deg, lighter tint, {colors.red})"
    variants: "red | blue | orange (dark text) | green (dark text)"
    figure: "3D exercise render, grayscale, mix-blend screen"
  float:
    background: "rgba(255,255,255,.78) + blur(20px) saturate(180%)"
    use: "tab bar, workout header, rest timer, race HUD and result card"
  button-primary:
    backgroundColor: "{colors.black}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    height: "52px"
    pressed: "scale(.97), opacity .85"
  button-secondary:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.text}"
  input:
    backgroundColor: "{colors.well}"
    focus: "white + inset 2px {colors.blue}"
    rounded: "{rounded.control}"
    height: "48px"
  segmented:
    track: "{colors.fill}"
    on: "white thumb with soft shadow"
  set-tick:
    idle: "{colors.fill}"
    current: "{colors.black}, gentle pulse"
    done: "{colors.green}, white check"
  tab-active:
    background: "rgba(0,0,0,.06)"
    textColor: "{colors.text}"
---

# Design System: Тренер Макан

## Overview

**Creative North Star: "White Studio"**

A clean white app in the Apple / Tesla manner. Content sits on white cards over iOS grouped grey (#f2f2f7). Depth comes only from soft, low shadows and frosted glass on floating chrome. Type is SF throughout. Colour is reserved for meaning, and the primary action is a black pill.

## Colors

- **Black** (#1d1d1f) is the primary action: buttons, the current set tick, the selected tuning option, the level badge.
- **Red** belongs to the next workout (hero tile) and the week dots. Use red-text #d70015 for red text on white.
- **Green** means done: logged sets, a finished exercise, progress fills.
- **Orange** is money: cash, the race tile, level-up. Text uses #b25000.
- **Blue** is information: week tile, links, the back button, focus rings, suggestions.

## Typography

SF Pro (system stack) only; no web fonts. Titles are 700 weight with tight tracking. Data numerals use ui-rounded with tabular figures.

## Depth and motion

Ground → card (soft shadow) → floating glass (bigger shadow, blur). Presses scale down slightly (0.97) over 200ms. Sheets rise in 300ms. Everything is off under `prefers-reduced-motion`.

## 3D

The garage renders the TOON cars in a white studio: neutral key light, cool rim light, light hemisphere, soft blob shadow. The race is a daylight scene: pale sky and fog #e9edf2, white and grey blocks, dark asphalt with white lane markings, frosted HUD. Race controls sit on frosted white keys: steering arrows bottom-left, speedometer with nitro bar in the middle, brake and a taller gas pedal bottom-right with the N₂O button above. A pressed key turns black; gas turns green and brake turns red.

## Do and don't

- Do keep new surfaces white with the standard card shadow; keep colour for meaning.
- Don't bring back hard offset shadows, lip buttons, cel facets or display fonts.
- Don't put white text on orange or green fills; use dark text.
- Exercise renders keep their dark backgrounds (#0c0c10 wells); they are photos, not chrome.
