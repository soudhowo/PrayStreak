---
name: PrayStreak
description: A prayer log in the material of an old Sana'a tower house.
colors:
  gypsum: "#f6f1e7"
  ink: "#35190f"
  ink-muted: "#6b4a3a"
  plaster: "#fff6ea"
  brick: "#7d3b25"
  brick-deep: "#64301e"
  action: "#1d5c43"
  on-action: "#ffffff"
  night: "#1c3557"
  sand: "#ece2d1"
  hairline: "#d8c8b1"
  control-border: "#977660"
  danger: "#a42a1e"
  focus: "#2459b8"
  glass-green: "#1f8a5b"
  glass-saffron: "#e0a526"
  glass-cobalt: "#2f66c9"
  glass-ruby: "#c23a2e"
  glass-dark: "#24130d"
typography:
  headline:
    fontFamily: "El Messiri, Geist, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: "El Messiri, Geist, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "El Messiri, Geist, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  control:
    fontFamily: "El Messiri, Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
rounded:
  md: "6px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.on-action}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    height: "44px"
  button-outline:
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    height: "44px"
  field:
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "44px"
---

# Design System: PrayStreak

## Overview

**Creative North Star: "Sana'a windows"**

Standard navigation and controls, dressed in the material of Yemeni tower houses: brown brick, white gypsum and stained glass. The owner chose this look from three sketches. The world supplies colour, type and one signature. It never supplies layout or controls.

The signature is the qamariya, the half-moon window in `components/app/qamariya.tsx`. It carries prayer state everywhere: fully lit is on time, lit halfway is late, dark glass is missed, empty is not logged, shuttered is excused. Today has one window per prayer. History has one window per day, with a pane for each prayer.

## Colors

Tokens live in `app/globals.css`. The frontmatter gives the day theme.

- **Gypsum** is the page ground, **Ink** the text on it.
- **Brick** is the shell: headers, the calendar wall, the tasbih counter and the compass rim. **Brick deep** is navigation.
- **Action** green is for primary buttons, selected choices and prayed states.
- **Night** blue belongs to the streak panel.

The night theme swaps the ground to `#141c2e`, text to `#f3ead9`, brick to `#562818`, action to `#7cc7a2` and the streak panel to `#0c1322`.

**The Glass Rule.** Glass colours appear only inside windows, plus saffron for text selection.

## Typography

El Messiri sets both Latin and Arabic, self-hosted at 400, 600 and 700. Headlines are 1.875rem, 2.25rem from 1024px. Nothing is below 14px. Numbers that change or line up use tabular figures. The glyphs sit high, so text buttons carry 4px more padding above than below.

## Layout

One column on phones, two from 1024px, in a 64rem container. Rows are separated by hairlines. Navigation is a bottom bar on phones and a brick side rail from 1024px.

## Elevation & Depth

Flat. No shadows. Depth comes from filled blocks: the streak, the calendar wall, the tasbih counter and notices.

## Shapes

Controls and blocks have 6px corners. Each header closes with the gypsum frieze (`.frieze`), a zigzag used once per screen.

## Components

- **Buttons** (`components/ui/button.tsx`): primary, outline and ghost, 44px tall. One primary action per row.
- **Fields** (`.field`): native inputs and selects with a visible label above.
- **Prayer row** (`components/app/day-log.tsx`): window, name in both scripts, time and one action. Choices open in place.
- **Qamariya**: panes light in sequence when a prayer is logged. This is the only authored motion, and reduced motion removes it.

## Do's and Don'ts

- **Do** give every window state in text as well.
- **Do** keep Quran text and Arabic as content.
- **Don't** use a window as decoration with no state behind it.
- **Don't** wrap ordinary content in cards.
