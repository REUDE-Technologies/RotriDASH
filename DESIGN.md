---
name: R7 Dashboard
description: Expert Analyst Dashboard System
colors:
  primary: "#3b82f6"
  primary-deep: "#2563eb"
  neutral-bg: "#f8fafc"
  neutral-surface: "#ffffff"
  neutral-border: "#e2e8f0"
  neutral-text: "#0f172a"
  neutral-muted: "#64748b"
typography:
  display:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "clamp(2rem, 5vw, 3rem)"
    fontWeight: 700
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    letterSpacing: "0.05em"
rounded:
  sm: "4px"
  md: "8px"
  lg: "12px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-secondary:
    backgroundColor: "{colors.neutral-surface}"
    textColor: "{colors.neutral-text}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
---

# Design System: R7 Dashboard

## 1. Overview

**Creative North Star: "The Expert Analyst"**

The interface feels technical, dense, and utilitarian. It prioritizes data density and precision over excessive whitespace or decorative flourishes. This system is designed for professionals who need to parse complex information quickly and confidently. It explicitly rejects generic, flat "bootstrap" style admin panels and overly playful or consumer-focused designs; it shouldn't feel like a cookie-cutter template.

**Key Characteristics:**
- High data density with clear hierarchical boundaries.
- Monospaced typography used strategically for data and labels.
- Tactile, lifted components with distinct shadows to clarify depth and interaction.
- Precise, muted neutral backgrounds with sharp, utilitarian borders.

## 2. Colors

The palette relies on technical, high-contrast monochrome values with a sharp, vibrant accent for critical actions.

### Primary
- **Vibrant Blue Accent** (#3b82f6): Used sparingly for primary actions, focus states, and critical data highlights.
- **Deep Blue Interaction** (#2563eb): Used for hover and active states on primary actions.

### Neutral
- **Slate Text** (#0f172a): Primary text color for maximum readability.
- **Muted Slate** (#64748b): Secondary text, disabled states, and subtle iconography.
- **Technical Surface** (#ffffff): Foreground cards and distinct containers.
- **Crisp Canvas** (#f8fafc): The main application background, providing subtle contrast against surfaces.
- **Utilitarian Border** (#e2e8f0): Used for structural boundaries, dividers, and table grids.

### Named Rules
**The Utilitarian Contrast Rule.** Color is reserved for information hierarchy, state, and data visualization. Never use color purely as decoration.

## 3. Typography

**Display Font:** Inter (with system-ui, sans-serif)
**Body Font:** Inter (with system-ui, sans-serif)
**Label/Mono Font:** ui-monospace (with SFMono-Regular, Consolas, monospace)

**Character:** Industrial, highly legible, and objective. The use of monospace for labels reinforces the technical, data-driven environment.

### Hierarchy
- **Display** (700, clamp(2rem, 5vw, 3rem), -0.02em): Used only for major dashboard or page headers.
- **Headline** (600, 1.5rem, -0.01em): Used for section titles and primary widget headers.
- **Title** (500, 1.125rem, normal): Used for card titles and secondary grouping.
- **Body** (400, 0.875rem, 1.5): Standard text for paragraphs, tables, and lists. Max line length 75ch.
- **Label** (500, 0.75rem, 0.05em, uppercase): Monospaced, used for technical metadata, small headers, and data attributes.

### Named Rules
**The Data Alignment Rule.** Tabular data and numeric values must always use tabular figures (tnum) or the monospace label font to ensure perfect vertical alignment.

## 4. Elevation

The system is tactile and lifted, utilizing distinct, crisp shadows to establish spatial hierarchy rather than relying purely on borders or flat tonal layers.

### Shadow Vocabulary
- **Lifted Surface** (`box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)`): Default shadow for interactive cards, dropdowns, and widgets.
- **Floating Modal** (`box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)`): Used for high-z-index overlays like dialogs and popovers.

### Named Rules
**The Structural Shadow Rule.** Shadows must communicate z-index and interactivity. Never use a shadow on a non-interactive, base-level container.

## 5. Components

### Buttons
- **Shape:** Gently rounded (8px radius).
- **Primary:** Vibrant Blue Accent background with white text, 8px 16px padding.
- **Hover / Focus:** Transitions to Deep Blue Interaction; focus rings must have a 2px offset.
- **Secondary:** Technical Surface background, Slate Text, and Utilitarian Border.

### Cards / Containers
- **Corner Style:** Rounded (12px radius).
- **Background:** Technical Surface (#ffffff).
- **Shadow Strategy:** Lifted Surface shadow.
- **Border:** Utilitarian Border (#e2e8f0).
- **Internal Padding:** 24px default padding.

### Inputs / Fields
- **Style:** Technical Surface background, 8px radius, 1px solid Utilitarian Border.
- **Focus:** 2px solid Vibrant Blue Accent outline, no offset.

## 6. Do's and Don'ts

### Do:
- **Do** use the monospace font for numeric data, IDs, and technical metadata.
- **Do** ensure all borders are 1px solid Utilitarian Border (#e2e8f0) to maintain crisp, industrial lines.
- **Do** use distinct shadows to separate interactive surfaces from the canvas.

### Don't:
- **Don't** use generic, flat "bootstrap" style admin panels.
- **Don't** create overly playful or consumer-focused designs; avoid soft, large-radius UI elements (e.g., 24px+ radius on cards).
- **Don't** use color for purely decorative purposes. Color must convey state or distinct data categories.
