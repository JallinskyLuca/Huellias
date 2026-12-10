---
name: "Patitas Design System"
description: "Mobile-first community pet care, adoption, shelter management, and local services design system in Forest & Sunlit Amber."
---

## Overview

Patitas is a warm, trustworthy, mobile-first community platform for pet adoption, lost-and-found alerts, shelter management, veterinary clinics, and local dog walkers. The interface feels calm, approachable, and reliable—never clinical or cluttered. Grounded in deep forest green and sunlit amber over soft organic surfaces, it prioritizes quick scanning on mobile phones (`390px` viewport), clear visual hierarchy, and high-contrast legibility for users in the street or at home.

## Colors

The palette pairs a grounded **Forest Green** primary (`#004635` / `#1F5E4B`) for trust and primary actions with a warm **Sunlit Amber** secondary (`#8F4E00` / `#FEA047`) for highlights, walker ratings, and community badges, set against a soft botanical off-white canvas (`#F8FAF7`). Semantic status colors (`success`, `warning`, `error`) are reserved strictly for verification badges, lost/found urgency, and form validation.

```yaml
colors:
  accent: "#D9822B"
  success: "#1B6E47"
  on-success: "#FFFFFF"
  success-container: "#D2F4E0"
  on-success-container: "#0B3D24"
  warning: "#9A5B00"
  on-warning: "#FFFFFF"
  warning-container: "#FFE8C7"
  on-warning-container: "#4A2800"
  light:
    primary: "#004635"
    on-primary: "#FFFFFF"
    primary-container: "#1F5E4B"
    on-primary-container: "#FFFFFF"
    secondary: "#8F4E00"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFE0C2"
    on-secondary-container: "#4C2700"
    tertiary: "#622D29"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDAD6"
    on-tertiary-container: "#411411"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F8FAF7"
    on-background: "#191C1B"
    surface: "#F8FAF7"
    surface-dim: "#D8DBD8"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F4F1"
    surface-container: "#ECEEEB"
    surface-container-high: "#E7E9E6"
    surface-container-highest: "#E1E3E0"
    on-surface: "#191C1B"
    surface-variant: "#DBE5DF"
    on-surface-variant: "#404944"
    outline: "#707974"
    outline-variant: "#BFC9C3"
    inverse-surface: "#2E312F"
    inverse-on-surface: "#EFF1EE"
    inverse-primary: "#95D3BB"
  dark:
    primary: "#95D3BB"
    on-primary: "#00382A"
    primary-container: "#1F5E4B"
    on-primary-container: "#97D5BD"
    secondary: "#FFB77A"
    on-secondary: "#4C2700"
    secondary-container: "#AC5E00"
    on-secondary-container: "#FFF7F3"
    tertiary: "#FFB3AC"
    on-tertiary: "#53211D"
    tertiary-container: "#7E433E"
    on-tertiary-container: "#FFB6AF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111413"
    on-background: "#E1E3E0"
    surface: "#111413"
    surface-dim: "#111413"
    surface-bright: "#373A38"
    surface-container-lowest: "#0C0F0E"
    surface-container-low: "#191C1B"
    surface-container: "#1D201F"
    surface-container-high: "#272B29"
    surface-container-highest: "#323534"
    on-surface: "#E1E3E0"
    surface-variant: "#404944"
    on-surface-variant: "#BFC9C3"
    outline: "#89938E"
    outline-variant: "#404944"
    inverse-surface: "#E1E3E0"
    inverse-on-surface: "#2E312F"
    inverse-primary: "#2B6955"
```

## Typography

Patitas uses a warm editorial pairing: **Fraunces** for expressive display and section headlines, **DM Sans** for crisp UI controls, cards, and readable body copy, and **JetBrains Mono** for distances, prices, timestamps, and verification codes. All mobile screens use the `-mobile` headline tokens (`<= 32px`) to preserve generous breathing room on `390px` viewports.

```yaml
typography:
  display-lg:
    fontFamily: "Fraunces"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Fraunces"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Fraunces"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Fraunces"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.15px
  headline-md:
    fontFamily: "Fraunces"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "DM Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "DM Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.25px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Designed mobile-first (`390px` fluid width) with a strict `4px` / `8px` spacing scale. Page margins are `16px` (`page-margin`), card grids use `12px`–`16px` gutters, and bottom navigation docks maintain `80px` clearance on scrollable content.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

Patitas relies on **tonal layering** and **crisp low-contrast hairlines** (`1px` `outline-variant`) rather than heavy drop shadows. Elevated cards sit on `surface-container-lowest` (`#FFFFFF`) over `surface` (`#F8FAF7`) with subtle `1px` borders, while sticky headers and bottom navigation bars use clean solid surfaces with `outline-variant` dividers.

## Shapes

Structured editorial geometry: moderately rounded corners (`10px` on inputs and small cards, `14px` on feature cards and map sheets) paired with `full` pill capsules for filter chips, verification badges, and primary CTAs.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 10px
  lg: 14px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp, tactile, and restrained. Interactive controls respond within `120ms`, while bottom sheets and tab panels enter smoothly over `220ms` using deceleration curves.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, clear, and community-oriented in Spanish (Rioplatense/neutral LatAm). Supportive without being overly sentimental.
- **Capitalisation:** Sentence case across all headings, buttons, tabs, and badges.
- **Action Labels:** Clear verb-first phrases (`Solicitar adopción`, `Publicar alerta`, `Ver perfil y tarifas`, `Activar mi ubicación`).
- **Privacy & Trust:** Clearly indicate verified contacts, refugios revisados, and exact update dates on walker pricing (`Actualizado 04/12/2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
