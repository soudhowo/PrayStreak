# Design: Sana'a windows

An Operate surface: standard navigation and controls, dressed in the material of Yemeni tower houses. The world supplies colour, type and one signature. It never supplies layout or controls.

## Signature: the qamariya
The stained-glass half-moon window (`components/app/qamariya.tsx`) carries prayer state everywhere.

| State | Window |
|---|---|
| Prayed, on time | Pane fully lit |
| Late | Lit halfway |
| Missed | Dark glass |
| Not logged | Empty |
| Excused | Shuttered |

On Today there is one window per prayer. In History there is one window per day, with five panes for the five prayers. State is always given in text as well.

## Colour
Tokens live in `app/globals.css`.

| Role | Day | Night |
|---|---|---|
| Ground (gypsum) | `#f6f1e7` | `#141c2e` |
| Text | `#35190f` | `#f3ead9` |
| Shell (brick) | `#7d3b25`, deep `#64301e` | `#562818`, deep `#421e12` |
| Action | `#1d5c43` | `#7cc7a2` |
| Streak panel (night) | `#1c3557` | `#0c1322` |

Glass colours (green, saffron, cobalt, ruby) appear only inside windows and focus rings.

## Type
El Messiri for Latin and Arabic, self-hosted, at 400, 600 and 700. Body is 17px, nothing is below 14px. Numbers that change or line up use tabular figures. Its glyphs sit high, so buttons carry 4px more padding above than below.

## Layout and components
- Brick header closed by the gypsum frieze (`.frieze`), used once per screen.
- Rows separated by hairlines. No cards around content. Filled blocks are reserved for the streak, the calendar wall, the tasbih counter and notices.
- Controls are 44px or taller with an 8px radius: `Button`, and `.field` for inputs and selects.
- Navigation is a bottom bar on phones and a brick side rail from 1024px.

## Motion
One moment: panes light in sequence when a prayer is logged. Removed under reduced motion.
