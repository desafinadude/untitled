# Property Panel Redesign: GenerateBlocks-Inspired UI

## Context

The current right-side property panel uses flat accordions with simple text inputs and basic dropdowns. The goal is to restructure and refine it to match the compact, professional UI of the GenerateBlocks Gutenberg plugin. The screenshots provided show the target aesthetic — refer to them throughout.

---

## 1. Panel Structure & Accordion Order

Replace the current accordion groupings with this ordered set. Every section is a collapsible accordion with an icon + label header, collapsed by default except Spacing:

| # | Section | Icon (suggest) |
|---|---|---|
| 1 | Layout | grid/box icon |
| 2 | Sizing | resize/plus icon |
| 3 | Spacing | spacing/margin box icon |
| 4 | Typography | `Aa` |
| 5 | Backgrounds | paint/fill icon |
| 6 | Borders | rounded-rect icon |
| 7 | Position | crosshair/compass icon |
| 8 | Effects | sparkle/star icon |

The current app collapses Layout, Typography, Background, Border, and Position into one flat list. **Split them as above** — Sizing and Spacing must be their own separate sections, not folded into Layout.

---

## 2. Unit-Aware Inputs

This is the most important change. Every numeric property input must become a **UnitControl**: a compact input paired with a unit selector.

**Implementation:**
- The input and its unit selector sit inline, right-aligned, as a single small compound field
- Unit options: `px`, `%`, `em`, `rem`, `vw`, `vh`
- Default unit: `px`
- The input should be narrow (~60–70px wide); the unit dropdown sits immediately to its right
- The label sits **below** the input (e.g. "Top", "Left"), not to the left

This applies to: all spacing, sizing, border, border-radius, typography size/line-height/letter-spacing, and position offset fields.

---

## 3. Spacing Panel (Padding + Margin)

Replace the current single text inputs for `margin` and `padding` with a cross/box layout:

**Layout for each (Padding and Margin as separate sub-sections):**

```
           [ Top    px ]
[ Left px ]             [ Right px ]
           [ Bottom px ]
```

- The four inputs sit in a cross arrangement around a centre space
- In the centre space: two small icon buttons:
  - **Link all sides** (chain/link icon): when active, changing any one value updates all four simultaneously
  - **Toggle individual** (square icon): switches between the 4-side view and a single "all sides" input
- Label each sub-section with `PADDING` and `MARGIN` in small caps above the cross

---

## 4. Sizing Panel

Separate from Layout. Contains:

| Property | Control |
|---|---|
| Width | UnitControl |
| Height | UnitControl |
| Min Width | UnitControl |
| Min Height | UnitControl |
| Max Width | UnitControl |
| Max Height | UnitControl |

Arrange in a **2-column grid**: Width / Height on the same row, then Min Width / Min Height, then Max Width / Max Height. Labels sit below the inputs.

---

## 5. Borders Panel

Two sub-sections:

**BORDER:**
- Single UnitControl for border width (value + `px`) with a **"Link all sides"** toggle (chain icon button at right)
- When unlinked: show 4 inputs — Top, Right, Bottom, Left
- Include a small border-style dropdown (solid / dashed / dotted) and colour swatch inline alongside the width field

**BORDER RADIUS:**
- Always show all 4 corners in a 2×2 grid:

```
[ Top Left  px ]  [ Top Right  px ]
[ Bot Left  px ]  [ Bot Right  px ]
```

- Include the same **link all corners** chain toggle

---

## 6. Layout Panel

Make display-mode selection visual rather than a dropdown:

- **Display**: compact **button group** — `Block`, `Flex`, `Inline Block`, `Inline`, `None` as small toggleable pills or icon buttons (not a dropdown)
- When `Flex` or `Inline Flex` is active, reveal flex sub-controls:
  - **Flex Direction**: icon button group — Row / Column / Row Reverse / Column Reverse
  - **Align Items**: icon button group — start, center, end, stretch
  - **Justify Content**: icon button group — start, center, end, space-between, space-around
  - **Flex Wrap**: button group — No Wrap / Wrap / Reverse
  - **Gap**: two UnitControls side by side — Column Gap and Row Gap
  - **Flex Grow / Shrink / Basis**: three compact UnitControls in a row
- **Overflow**: dropdown (visible, hidden, scroll, auto)
- **Z-index**: plain number input

Use **icon button groups instead of dropdowns** wherever possible for display/flex properties. Each icon button should visually represent the CSS behaviour (arrow icons for direction, alignment line icons for justify/align, etc.).

---

## 7. Typography Panel

Visible for **all element types** (not just Text — Div containers can carry text styles too).

| Property | Control |
|---|---|
| Font Family | Searchable dropdown |
| Font Size | UnitControl (px, em, rem, vw) |
| Font Weight | Compact dropdown (100–900 + normal / bold) |
| Line Height | UnitControl |
| Letter Spacing | UnitControl (px, em) |
| Text Align | Icon button group (left, center, right, justify) |
| Color | Colour swatch picker (HEX + RGBA) |
| Text Transform | Button group (none, uppercase, lowercase, capitalize) |
| Text Decoration | Button group (none, underline, line-through) |

---

## 8. Backgrounds Panel

| Property | Control |
|---|---|
| Background Color | Colour swatch (HEX + RGBA) |
| Opacity | UnitControl (0–1 or 0–100%) |
| Background Image | URL text input + upload button |
| Background Size | Dropdown (cover, contain, auto) |
| Background Position | Dropdown (center, top, bottom, left, right, etc.) |
| Background Repeat | Dropdown (no-repeat, repeat, repeat-x, repeat-y) |

---

## 9. Position Panel

| Property | Control |
|---|---|
| Position | Dropdown (static, relative, absolute, fixed, sticky) |
| Top / Right / Bottom / Left | 4 UnitControls in cross layout (same pattern as Spacing) |

---

## 10. HTML Tag / Element Selector

At the very top of the properties panel, above all accordions and the search bar, add an **element tag selector**. This lets the user change the underlying HTML tag of the selected element without affecting its styles.

**Applicable to:** Container/Div elements. Not shown for Text elements (which are always `<p>` or a heading tag — see below).

**For container elements**, offer the following tag options:

| Tag | Description |
|---|---|
| `div` | Generic block container (default) |
| `section` | Thematic section of content |
| `article` | Self-contained content |
| `main` | Primary page content (one per page) |
| `header` | Page or section header |
| `footer` | Page or section footer |
| `nav` | Navigation links |
| `aside` | Sidebar / complementary content |

**UI pattern:** A compact dropdown or segmented button group showing the current tag. Keep it tight — just the tag name, no verbose descriptions (those can live in a tooltip on hover). Style it like a "badge" or pill at the top of the panel, e.g.:

```
[ TAG  div ▾ ]
```

**For Text elements**, expose a separate tag selector with heading and inline options:

| Tag | Use |
|---|---|
| `p` | Paragraph (default) |
| `h1` – `h6` | Headings |
| `span` | Inline text |
| `label` | Form label |

This is a different selector from the container one — expose it inside the Typography accordion for Text elements, labelled `HTML Tag`.

**Implementation note:** Changing the tag must only swap the rendered HTML element; it must not reset or lose any applied styles. The element's ID, styles, and content must be preserved on tag change.

---

## 11. Visual Design & Styling

Match the compact GenerateBlocks dark-panel aesthetic:

- **Panel background**: very dark near-black — e.g. `#1e1e1e`
- **Section headers**: slightly lighter dark bg, full-width, icon + label left-aligned, chevron right-aligned
- **Inputs**: dark bg (`#2c2c2c`), subtle border (`1px solid #3a3a3a`), light text, `border-radius: 3px`
- **Unit selectors**: same dark bg, muted text, minimal dropdown affordance to the right of the value input
- **Font**: system sans-serif, 11–12px for labels, 12–13px for input values
- **Sub-section labels** (e.g. `PADDING`, `BORDER RADIUS`): uppercase, 10px, muted grey, wide letter-spacing
- **Internal spacing**: tight — 8px gaps between controls, 12px padding inside accordion bodies
- **Icon buttons** (flex direction, alignment, etc.): ~24×24px squares; active state uses accent fill (e.g. `#007cba`)
- **Link/chain toggle**: small icon button, lights up when sides are linked

---

## 12. Search Bar

Add a `Search controls...` input at the very top of the panel, above all accordions:

- Full-width, same dark styling as the rest of the panel
- Small filter icon at the right end
- Typing filters visible properties **across all open accordions in real time**

---

## 13. What to Remove or Change

| Remove / Change | Replace with |
|---|---|
| Single freeform `border` text input (e.g. `1px solid #ccc`) | Structured Borders panel (§5 above) |
| Single `margin` and `padding` text fields | 4-sided cross layout with link toggle (§3 above) |
| Flex controls always visible | Only reveal flex controls when display is set to Flex |
| All dropdowns for flex/alignment properties | Icon button groups |
| Plain number inputs for all sizing | UnitControls throughout |

The **element content / text editing input** can stay at the top of the panel but should be styled as a distinct "Content" section — not mixed in with style properties.

---

## 14. Controls Schema: JSON-Driven Panel Configuration

All panels, sections, and individual controls must be defined in a single JSON config file (e.g. `controls.json`). The React panel component reads this file at runtime and renders itself entirely from it — no control should be hardcoded in markup.

This means layout changes, new controls, and reordering sections can all be done by editing the JSON, with zero changes to component code.

### File structure

The top level is an array of **sections**. Each section has a list of **controls**. Example skeleton:

```json
[
  {
    "id": "spacing",
    "label": "Spacing",
    "icon": "spacing",
    "defaultOpen": true,
    "controls": [
      {
        "id": "paddingTop",
        "label": "Top",
        "type": "unit",
        "group": "padding",
        "cssProperty": "padding-top",
        "defaultUnit": "px",
        "units": ["px", "%", "em", "rem", "vw", "vh"]
      },
      {
        "id": "paddingRight",
        "label": "Right",
        "type": "unit",
        "group": "padding",
        "cssProperty": "padding-right",
        "defaultUnit": "px",
        "units": ["px", "%", "em", "rem", "vw", "vh"]
      }
    ]
  },
  {
    "id": "typography",
    "label": "Typography",
    "icon": "typography",
    "defaultOpen": false,
    "controls": [
      {
        "id": "fontFamily",
        "label": "Font Family",
        "type": "select",
        "cssProperty": "font-family",
        "options": ["sans-serif", "serif", "monospace"]
      },
      {
        "id": "fontSize",
        "label": "Font Size",
        "type": "unit",
        "cssProperty": "font-size",
        "defaultUnit": "px",
        "units": ["px", "em", "rem", "vw"]
      },
      {
        "id": "textAlign",
        "label": "Text Align",
        "type": "button-group",
        "cssProperty": "text-align",
        "options": ["left", "center", "right", "justify"]
      }
    ]
  }
]
```

### Control types

The renderer must support (at minimum) these `type` values:

| Type | Renders as |
|---|---|
| `unit` | UnitControl — numeric input + unit dropdown |
| `select` | Standard dropdown |
| `button-group` | Row of icon/label toggle buttons |
| `color` | Colour swatch picker |
| `text` | Plain text input |
| `number` | Plain number input |
| `tag-select` | HTML tag selector (for the element tag chooser) |

### Group behaviour

Controls that share a `group` value (e.g. all four padding sides) are rendered together using the cross/box layout and share a link-all-sides toggle. The group layout type is defined at the section or group level:

```json
{
  "id": "padding",
  "type": "group",
  "layout": "cross",
  "linkable": true,
  "label": "PADDING",
  "controls": ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"]
}
```

### Conditional visibility

Controls can declare a `showWhen` condition so they only appear when another control has a specific value — e.g. flex sub-controls only when `display` is `flex`:

```json
{
  "id": "flexDirection",
  "label": "Flex Direction",
  "type": "button-group",
  "cssProperty": "flex-direction",
  "showWhen": { "control": "display", "value": ["flex", "inline-flex"] },
  "options": ["row", "column", "row-reverse", "column-reverse"]
}
```

### Element type filtering

Each section and control can optionally declare an `applicableTo` array. If present, the control only renders when the selected element matches one of the listed types. If absent, it renders for all elements:

```json
{
  "id": "htmlTag",
  "label": "HTML Tag",
  "type": "tag-select",
  "applicableTo": ["container"]
}
```

### Adding new controls

To add a new CSS property to the panel, add an entry to `controls.json` in the appropriate section. No component code changes required. The renderer picks it up on next load.

### Key constraints

- The JSON file is the single source of truth for what the panel contains and in what order
- Section order in the JSON determines render order in the UI
- Reordering, hiding, or adding sections is done in JSON only
- The component must gracefully ignore unknown `type` values (log a warning, render nothing) so that adding new types doesn't break existing ones
- Ship a well-commented example `controls.json` alongside the component as the canonical reference

---

## 15. Summary: Key Differences from Current App

| Current | Target |
|---|---|
| Single text input for margin/padding | 4-sided cross layout with link toggle |
| Freeform border text field | Structured border width + radius with per-side inputs |
| Layout catches everything | Separate Layout / Sizing / Spacing panels |
| Plain text inputs | UnitControl (value + unit selector) throughout |
| Dropdowns for flex/alignment | Icon button groups |
| No search | Search bar filters all properties in real time |
| Light/neutral panel | Dark compact panel matching GB aesthetic |
