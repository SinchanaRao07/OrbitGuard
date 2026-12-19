# OrbitGuard Design System

OrbitGuard is a dashboard for people who watch screens for a living, so the look is a dark "mission control" style. The goal is simple: dark backgrounds that are easy on the eyes, high contrast for anything that needs attention, and colour used mainly to show risk. Everything below is taken from what we actually use in `frontend/src/styles.css`.

---

## 1. Colours

### Core palette

| Role | Colour | Hex | Where we use it |
|---|---|---|---|
| Background | Deep navy | `#080d18` | Page background |
| Surface (cards/panels) | Dark blue | `#101827` – `#111c2c` | Panels, metric cards, sidebar |
| Border | Muted navy | `#1e2b3e` | Card outlines, dividers |
| Primary | Blue | `#62a8ff` | Links, active nav item, primary buttons (`#277acb` → `#2861a7` gradient) |
| Secondary | Cyan | `#57d8e8` | Highlights, satellite markers |
| Accent | Purple | `#b19aff` | AI assistant elements |
| Text (main) | Near white | `#e7edf8` | Headings, body text |
| Text (muted) | Grey blue | `#8492a8` | Labels, helper text, captions |

### Status colours

| Role | Hex | Meaning |
|---|---|---|
| Error / High risk | `#ff9b70` (alerts), `#ff795f` (debris in 3D) | High-risk conjunctions, hazard objects |
| Warning / Moderate risk | `#e9c16f` | Moderate risk, degraded sensors |
| Success / Low risk | `#65d6a2` | Low risk, online sensors, "system nominal" |

**Rule of thumb:** red/orange is only for things that need a human to look at them. If everything is coloured, nothing stands out.

---

## 2. Typography

| Use | Font | Size / weight |
|---|---|---|
| Headings | Space Grotesk | Page title 29px / 600, panel titles 15px / 600 |
| Body text | DM Sans | 11–12px / 400 |
| Labels, tags, numbers, IDs | DM Mono | 8–10px, letter-spaced, often uppercase |
| Buttons | DM Sans | 11px / 600 |
| Small text | DM Sans / DM Mono | 8–10px |

We use a monospace font for object IDs (like `SAT-204`), timers and status tags so they look like telemetry and line up neatly in tables.

---

## 3. Spacing and shape

- Cards and panels have **9px** rounded corners, inner elements **5–7px**.
- Panel padding is about **17px**, and gaps between cards are **12–14px**.
- Sidebar is **244px** wide on desktop and becomes a slide-in menu below **760px**.
- Dashboard grids collapse from 4 → 2 → 1 columns as the screen gets smaller.

---

## 4. Reusable components

| Component | What it does |
|---|---|
| **Sidebar / navigation** | Page links with an alert-count badge, system status card |
| **Topbar** | Breadcrumb, "live simulation" pill, search, notifications |
| **Panel** | The standard card: small caps label, title, content |
| **Metric card** | Icon, label, big number, change and note (e.g. tracked objects) |
| **Orbit scene (3D)** | Earth with orbiting satellites and debris; click an object for details. Has a compact version for the dashboard |
| **Alert row / alert detail** | Risk icon, object pair, closest-approach time, miss distance, risk label |
| **Risk label** | Coloured text/dot for High / Moderate / Low |
| **Objects table** | Name, type tag, altitude, risk |
| **Type tag** | Small pill for Satellite or Debris |
| **Activity card** | Icon, title, description, status badge; clickable |
| **Sensor card** | Signal bar, state (online / degraded / offline), latency and tracked objects |
| **Chat panel** | Message bubbles, input and send button, safety note |
| **Buttons** | Primary (filled blue), secondary (outlined dark), text link |
| **Status pill / tag** | "SIMULATED", "BETA", "DEMO TELEMETRY" so users always know the data is not real |

---

## 5. Design principles

1. **Risk first.** The most dangerous thing on the screen should be the easiest to see.
2. **Always say it's a simulation.** Demo and simulated labels stay visible. Nobody should mistake this for live flight-safety data.
3. **Fast to scan.** Operators don't have time to read paragraphs, so we use short labels, big numbers and consistent colours.
4. **Human stays in charge.** The assistant explains and recommends but never acts on its own, and the UI says so.
5. **Works on smaller screens.** The layout should still be usable on a laptop or tablet.