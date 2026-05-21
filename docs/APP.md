# Page Builder App

A drag-and-drop visual page builder built with React + TypeScript + Vite, inspired by Webflow and GrapesJS.

## What It Can Do

### 1. Drag & Drop from Tool Tray
- **Left panel** has a "Components" tray with two draggable items: **Div** and **Text**
- Drag either onto the canvas to create a new element
- Elements are automatically selected on drop

### 2. Canvas
- Dot-grid background visualizes the design surface
- Elements render inline with their current styles
- Click any element to select it — a blue outline appears
- Click empty canvas space to deselect

### 3. Outline Tree (Left Panel)
- Lists all elements on the canvas in a tree hierarchy
- Click any outline entry to select the corresponding element
- Shows element type icon and truncated ID

### 4. Property Editor (Right Panel)
When an element is selected, the right panel shows editable properties grouped into collapsible accordions:

#### Typography (visible for Text elements)
| Property | Control |
|---|---|
| Font family | Dropdown (sans-serif, serif, monospace, Arial, Georgia, etc.) |
| Font size | Text input |
| Font weight | Dropdown (normal, bold, 100–900) |
| Color | Color picker |
| Text align | Dropdown (left, center, right, justify) |
| Line height | Text input |
| Letter spacing | Text input |

#### Layout (all elements)
| Property | Control |
|---|---|
| Display | Dropdown (block, flex, inline-block, inline, none) |
| Width | Text input |
| Height | Text input |
| Min/Max width | Text input |
| Margin | Text input |
| Padding | Text input |
| Border radius | Text input |
| Flex direction | Dropdown (row, column) — shown when `display: flex` |
| Align items | Dropdown (start, center, end, stretch) |
| Justify content | Dropdown (start, center, end, space-between, etc.) |
| Gap | Text input |
| Flex wrap | Dropdown (wrap, no wrap) |

#### Background
| Property | Control |
|---|---|
| Background color | Color picker |
| Opacity | Text input |

#### Border
| Property | Control |
|---|---|
| Border | Text input (e.g. `1px solid #ccc`) |
| Border radius | Text input |

#### Position
| Property | Control |
|---|---|
| Position | Dropdown (static, relative, absolute, fixed, sticky) |
| Top / Right / Bottom / Left | Text input |

#### Element Content
- The selected element's text content is editable via a text input at the top of the property panel
- A delete (✕) button removes the element

### 5. Delete Elements
- Click the ✕ button in the properties panel header
- Removes the element from both canvas and outline tree

## Keyboard & Interaction Notes
- Selection is single-select only (no multi-select)
- All property changes apply in real-time to the selected element
- The canvas content area scrolls if elements overflow

## Tech Stack
- **React 19** with TypeScript
- **Vite** for dev/build
- State managed via React Context
- Native HTML5 Drag and Drop API
- No external UI libraries
