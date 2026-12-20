# OrbitGuard Design System

A dark, aerospace-style interface for operators who must make quick, high-stakes decisions about orbital debris. The goal is **clarity under pressure**: calm surfaces, one consistent severity color language, dense but readable data, and a 3D orbital map that supports the numbers rather than competing with them.

> Reconcile these tokens with the colors and fonts already used in `frontend/` before adopting them. Where the existing UI differs, either update the code or update this file so they match.

---

## 1. Principles

1. **Severity is always legible.** Green, amber and red mean the same thing everywhere: badges, alert cards, table rows, 3D markers and charts. Never use those hues for decoration.
2. **Data first.** Numbers use tabular monospace figures and always show units.
3. **Calm by default.** Neutral dark surfaces; saturated color is reserved for severity and primary actions.
4. **Never color alone.** Every severity level also has a text label and an icon shape.
5. **Be honest about data.** Demo or simulated values are labelled as such in the UI.

## 2. Color tokens

### Surfaces and text

| Token | Hex | Use |
|---|---|---|
| `--bg-space` | `#05080F` | App background, 3D canvas |
| `--bg-surface` | `#0C1220` | Panels, cards, sidebar |
| `--bg-raised` | `#131C30` | Hovered cards, menus, modals |
| `--border-subtle` | `#1F2A44` | Dividers, card borders |
| `--border-strong` | `#33415F` | Inputs, focused containers |
| `--text-primary` | `#E8EEF9` | Headings, key values |
| `--text-secondary` | `#9AA7C0` | Labels, descriptions |
| `--text-muted` | `#66728C` | Hints, disabled text |

### Brand and interaction

| Token | Hex | Use |
|---|---|---|
| `--accent` | `#3DA9FC` | Primary buttons, links, selected state |
| `--accent-hover` | `#6BBFFD` | Hover |
| `--accent-soft` | `#3DA9FC26` | Selected item background |
| `--focus-ring` | `#7CC4FF` | 2px keyboard focus outline |

### Severity (reserved)

| Level | Token | Hex | Soft background | Icon shape |
|---|---|---|---|---|
| Low | `--sev-low` | `#2ECC71` | `#2ECC7126` | circle with check |
| Medium | `--sev-medium` | `#F5B83D` | `#F5B83D26` | triangle |
| High / Critical | `--sev-high` | `#FF4D5E` | `#FF4D5E26` | octagon with exclamation |

Match these three levels to the severity values in your alert data model; add a fourth only if the data has one.

### Sensor status

| State | Token | Hex |
|---|---|---|
| Online | `--sensor-online` | `#2ECC71` |
| Degraded | `--sensor-degraded` | `#F5B83D` |
| Offline | `--sensor-offline` | `#66728C` |

### 3D orbital map

| Token | Hex | Use |
|---|---|---|
| `--orbit-satellite` | `#3DA9FC` | Protected satellites and their orbits |
| `--orbit-debris` | `#FF7A45` | Debris objects of concern |
| `--orbit-background` | `#66728C` | Other tracked objects |
| `--orbit-maneuver` | `#B084F5` | Suggested avoidance path |
| `--earth` | `#14315C` | Earth sphere |
| `--earth-glow` | `#3DA9FC33` | Atmosphere halo |

## 3. Typography

| Role | Font | Notes |
|---|---|---|
| UI | **Inter**, then `system-ui`, `sans-serif` | Labels, body, buttons |
| Data | **JetBrains Mono**, then `ui-monospace`, `monospace` | IDs, distances, timestamps, probabilities; use `font-variant-numeric: tabular-nums` |

| Style | Size / line height | Weight |
|---|---|---|
| Display | 32 / 40 | 700 |
| H1 | 24 / 32 | 600 |
| H2 | 18 / 26 | 600 |
| Body | 14 / 22 | 400 |
| Label | 12 / 16, uppercase, tracking `0.06em` | 500 |
| Data large | 28 / 32, mono | 600 |
| Data inline | 13 / 20, mono | 500 |

## 4. Spacing, shape, elevation

- **Spacing scale (px):** 4, 8, 12, 16, 24, 32, 48. Card padding 16; dense tables 8/12.
- **Radius:** `--radius-sm` 6px (inputs, badges), `--radius-md` 10px (cards), `--radius-lg` 16px (modals).
- **Elevation:** separate surfaces with borders and tone, not heavy shadows. Overlays: `0 12px 32px rgba(0,0,0,0.5)`.
- **Breakpoints:** mobile under 640px, tablet 640-1024px, desktop above 1024px. Max content width 1440px.

## 5. Motion

| Token | Value | Use |
|---|---|---|
| `--motion-fast` | 120ms ease-out | Hover, focus |
| `--motion-base` | 200ms ease-in-out | Panels, toggles |
| `--motion-slow` | 400ms cubic-bezier(.2,.8,.2,1) | Camera moves in the 3D scene |

Respect `prefers-reduced-motion`: stop auto-rotation and camera easing. A critical alert may pulse at most twice, never continuously.

## 6. Layout and components

### App shell

- **Sidebar** (left, 240px; collapses to a 64px icon rail on tablet and a drawer on mobile): logo, navigation (Overview, Orbital Map, Alerts, Sensors, AI Assistant), user menu at the bottom. The active item uses `--accent-soft` with a 2px left accent bar.
- **Top bar:** page title, data-source badge (`Demo data` or `Live`), and the user avatar.
- **Content area:** responsive 12-column grid.

### Overview dashboard

- Row of **metric cards** (tracked objects, active alerts, sensors online, highest severity).
- Below: the **alert list** and a compact **orbital map** preview.
- Each metric card: caption label, large mono value, optional trend line.

### Alert card

- Severity badge, object name and ID, time of closest approach (UTC), miss distance (km), short recommendation.
- Left border in the severity color; hover uses `--bg-raised`.
- Sorted by severity, then time of closest approach.

### Severity badge

- Pill, radius `sm`, 24px tall, text label plus icon, soft background and solid text/border in the severity color. Labels: `LOW`, `MEDIUM`, `HIGH`.

### Sensor status row

- Colored dot (with text: Online / Degraded / Offline), sensor name, type, last update time.

### Buttons

| Variant | Style |
|---|---|
| Primary | `--accent` fill, dark text, one per view |
| Secondary | Transparent, `--border-strong` outline |
| Danger | `--sev-high` outline; fill only for destructive confirmations (e.g. delete record) |
| Ghost | No border, secondary text, for toolbars |

Min height 36px (44px on touch). States: default, hover, active, focus-visible (2px ring, offset 2px), disabled (40% opacity), loading (spinner, label kept).

### Forms and authentication pages

- Centered card on `--bg-space`, max width 400px, logo above the title.
- Inputs: 40px tall, `--bg-surface` fill, `--border-strong` border, `--accent` border on focus. Errors use `--sev-high` plus helper text ("Incorrect email or password"), never just a red border.
- Primary button full width. Secondary links ("Create account", "Forgot password") below.
- Show a loading state while Firebase responds, and disable the button to prevent double submits.

### Data tables and CRUD views

- Header in label style, rows 44px, numeric columns right-aligned in mono.
- Row actions (edit, delete) as icon buttons with tooltips; delete asks for confirmation in a modal.
- Empty state: explain what is missing and offer the next action ("No records yet. Add your first object.").

### AI assistant panel

- Chat layout: user messages right-aligned on `--accent-soft`, assistant messages left on `--bg-surface`.
- Label every assistant reply as AI-generated and show a one-line reminder that it is decision support, not flight-safety guidance.
- Typing indicator while waiting; clear error message with a Retry button if the API fails.

### Empty, loading and error states

- Loading: skeletons matching the final layout.
- Error: plain-language message, what failed, and a Retry button.

## 7. 3D orbital map conventions (Three.js)

- Background `--bg-space` with a static star field.
- Earth as a `--earth` sphere with a thin `--earth-glow` atmosphere shell.
- Satellites in `--orbit-satellite`, debris of concern in `--orbit-debris`, other objects as small `--orbit-background` points. Dim everything except the selected alert's objects.
- Suggested avoidance path dashed in `--orbit-maneuver`.
- Selecting an object highlights it and opens a detail card in the sidebar or a drawer.
- Controls: orbit, zoom and pan with damping; always-visible **Reset view** and **Focus on selection** buttons.
- Provide a text summary alongside the canvas ("Debris 48274 passes within 0.84 km of satellite 25544 at 14:03 UTC") and the same data in the alert list.
- Exaggerate marker sizes only, never orbit geometry. Keep frame rate smooth by limiting the number of drawn orbit lines.

## 8. Data display rules

| Quantity | Format | Example |
|---|---|---|
| Distance | km, 3 decimals under 10 km, else 1 decimal | `0.842 km` |
| Velocity | km/s, 2 decimals | `14.37 km/s` |
| Probability | scientific notation | `2.3e-5` |
| Time | ISO 8601 UTC, "UTC" suffix | `2026-12-21 14:03:22 UTC` |
| NORAD ID | mono, no separators | `25544` |

## 9. Accessibility

- Text contrast of at least 4.5:1 on its background.
- Severity uses color, label and icon shape together.
- Everything is keyboard reachable with visible focus; the sidebar, tables, modals and chat input all support keyboard use.
- The 3D canvas has a text alternative and a data-table equivalent.
- Works at 200% browser zoom and honors `prefers-reduced-motion`.

## 10. Implementation

### CSS variables (`frontend/src/styles/tokens.css`)

```css
:root {
  --bg-space: #05080f;
  --bg-surface: #0c1220;
  --bg-raised: #131c30;
  --border-subtle: #1f2a44;
  --border-strong: #33415f;
  --text-primary: #e8eef9;
  --text-secondary: #9aa7c0;
  --text-muted: #66728c;

  --accent: #3da9fc;
  --accent-hover: #6bbffd;
  --accent-soft: #3da9fc26;
  --focus-ring: #7cc4ff;

  --sev-low: #2ecc71;
  --sev-medium: #f5b83d;
  --sev-high: #ff4d5e;

  --sensor-online: #2ecc71;
  --sensor-degraded: #f5b83d;
  --sensor-offline: #66728c;

  --orbit-satellite: #3da9fc;
  --orbit-debris: #ff7a45;
  --orbit-background: #66728c;
  --orbit-maneuver: #b084f5;

  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;

  --font-ui: "Inter", system-ui, sans-serif;
  --font-data: "JetBrains Mono", ui-monospace, monospace;
}

body {
  background: var(--bg-space);
  color: var(--text-primary);
  font-family: var(--font-ui);
}

.data {
  font-family: var(--font-data);
  font-variant-numeric: tabular-nums;
}
```

### Severity helper (TypeScript)

```ts
export type Severity = "low" | "medium" | "high";

export const severityStyle: Record<Severity, { label: string; color: string }> = {
  low:    { label: "LOW",    color: "var(--sev-low)" },
  medium: { label: "MEDIUM", color: "var(--sev-medium)" },
  high:   { label: "HIGH",   color: "var(--sev-high)" },
};
```

## 11. Do and don't

| Do | Don't |
|---|---|
| Use severity colors only for severity | Use red or green for generic success/error buttons |
| Show units next to every number | Show bare numbers like `0.84` |
| Label demo data and AI output clearly | Present simulated results as real flight-safety data |
| Keep the 3D map uncluttered | Draw every object at full brightness |
| Keep secrets in `.env` files | Commit Firebase or API keys |