# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One person: the owner (Telegram ID in `config.js`). Trains at Invictus GO (Almaty). Opens the app on a phone inside Telegram, mostly in the gym between sets — glancing at the plan, logging weight and reps, watching the rest timer, often one-handed and sweaty. At home logs food, water and body weight.

## Product Purpose

A personal coach that builds an evidence-based program from the machines in the owner's gym, logs every set, suggests the next weight (double progression), runs a 6-week cycle with a deload, tracks body weight, goals and nutrition, and explains the reasoning in a knowledge base. Success: training is logged every session without friction and the numbers go up.

## Positioning

A coach that knows this exact gym (each exercise names the real machine: Technogym, Booty Builder, Invictus lever machines) and speaks as Makan — a cartoon trainer persona styled after the rapper MACAN, informal Russian, "брат" tone. Personal use only; not published as an official MACAN product.

## Operating Context

Telegram Mini App (WebApp SDK: theme, haptics, CloudStorage). Hosted on GitHub Pages as static files. Gym lighting is dim with blue LEDs; phone held at arm's length between sets.

## Capabilities and Constraints

- Tabs: Сегодня, План, Прогресс, Профиль. Питание, Знания and the profile form are subpages of Профиль. Each feature lives in exactly one place. Active workout mode; sheets for technique and knowledge articles.
- Gamification: кэш за подходы, упражнения, тренировки, рекорды и норму недели; опыт даёт уровень, он открывает дорогие вещи. Кэш тратится в Гараже (машины + тюнинг) и Стиле (вещи персонажа). Both live under Профиль.
- Static HTML + ES modules, no build step, no framework. Data in Telegram CloudStorage (chunked) with localStorage copy.
- Mini-game «Трафик» in the garage: endless traffic racer on the tuned car, modelled on Traffic Racer: steering, gas, brake and nitro pedals; one-way and two-way modes (oncoming ×2); points from 100 km/h, near-miss combos up to ×5 that charge nitro; traffic changes lanes with indicators; per-car top speed and acceleration; cash 1 per 40 points, capped at 100 per day so workouts stay the main income.
- Garage cars: live three.js viewer of TOON-series models (LePointBAT, CC BY 4.0) in cars/*.glb; tuning recolors named materials (Paint, Rims, Windows), lowers the body node, adds a procedural wing and floor neon.
- Exercise images: 3D renders (start/end frames, dark studio) from hitmanrepo/open-exercise-illustrations (CC0), hotlinked via jsDelivr at a pinned commit.
- All UI copy in Russian.

## Brand Commitments

- Makan persona and voice: short informal lines, "брат", no song lyrics.
- Owner pinned the visual reference (2026-12-18): clean white Apple / Tesla app style — light grey ground, white cards with soft shadows, SF type, black pill buttons, iOS system colours. Replaces the dark TOON cartoon look (2026-12-17).

## Evidence on Hand

- Exercise library and gym machine catalog in `data.js`, technique in `technique.js`, research summaries with sources in `knowledge.js`.
- No real photos of the owner or the gym are shipped; do not add them.

## Product Principles

1. Logging a set must take one tap and work one-handed.
2. The next action (start workout, next set) is always obvious.
3. Numbers are the hero: weights, reps, progress — readable at arm's length.
4. Science is applied quietly in the program and explained on demand, never as noise.
