# Crisp Craft

> Style dividers, headings, quotes, callouts, images, attachments, and tables in Reading view.

Part of the **Crisp Series** for Obsidian by [letschips](https://github.com/letschips).

---

## 🎨 Overview

**Crisp Craft** is an independent Obsidian plugin that enhances **Reading View only** with a polished, editorial, Craft-inspired visual language while seamlessly preserving the Crisp ecosystem's transparent / Liquid Glass identity.

### Core Philosophy: *Editing stays clean; reading becomes finished.*

The plugin is not a theme and does **not** introduce an opaque page background, paper layer, or full-screen backdrop. Its sole job is to refine document components:
- **Page styles**: One choice that restyles the whole note as Journal, Cards or Notebook.
- **Dividers**: Six decorative separator styles.
- **Headings**: Editorial hierarchy with restrained accent markers.
- **Quotes & Callouts**: Glass-edged translucent styling while retaining full callout mechanics.
- **Images**: Subtle frames, glass edges, and configurable corner rounding.
- **File Attachments**: Clean, compact file cards for PDFs, office documents, archives, audio, and video.
- **Tables**: Soft borders, gentle header tint, and contained horizontal scrolling for wide tables.

---

## 🛡️ Product Boundaries & Principles

Crisp Craft strictly adheres to the following principles:

1. **Reading View Only**: Never touches or styles Source Mode or Live Preview (`.cm-*`, `.markdown-source-view`).
2. **No Background Replacement**: Transparent, translucent, and glass workflows remain uncompromised.
3. **No Content Mutation**: Never modifies your Markdown source or injects persistent HTML into notes.
4. **100% Local & Offline**: Zero network calls, zero telemetry, zero analytics, zero external web fonts.
5. **Clean Unload**: Disabling or uninstalling immediately returns notes to default Obsidian rendering with zero lingering DOM artifacts.
6. **Independent**: Functions completely standalone without requiring any other Crisp plugin.
7. **Original Visual Assets**: All separator patterns and CSS masks are original assets; not copied or extracted from Craft Docs.

---

## 📖 Page Styles

Choose one in **Settings → Crisp Craft → Page style**. It is off by default, so notes keep their current look until you turn it on.

- **Cards** (everyday notes): Rounded, softly raised blocks for quotes, callouts, tables, code and images.
- **Journal** (long reads): Centered serif title, a larger opening paragraph, ruled tables and short quotes set large.
- **Notebook** (diary): Pen strokes under headings, quotes on paper slips, and photos held by tape.

A page style also covers what the components below leave alone: the note title, properties, code blocks (with the language name), lists, highlights, links and footnotes. While one is active it replaces the per-component styles, but every component switch still works. Dividers are the exception: pick a default divider style to use it with any page style, or leave it on Automatic to follow the page style. Your own `> [!divider|wave]` dividers keep the style you named.

Two options apply only with a page style:

- **Compact properties**: Properties sit in small type under the title instead of in a table.
- **Hide a repeated title**: If a note opens with a heading identical to its name, the heading is shown once. Your file is not changed.

**One note, one style.** Add a `craft` property to a note to override the setting:

```yaml
---
craft: journal
---
```

Accepted values: `journal`, `cards`, `notebook`, `none` (or `期刊`, `卡片`, `手帐`, `无`).

---

## ✨ Component System

### 1. Dividers

Standard Markdown horizontal rules (`---`) automatically render using your configured default divider style:

```markdown
---
```

For explicit style selection per section, use Obsidian callout metadata:

```markdown
> [!divider|wave]

> [!divider|minimal]

> [!divider|dots]

> [!divider|brush]

> [!divider|tape]

> [!divider|glass]
```

- `wave`: A hairline that swells into a ripple in the middle and settles again.
- `minimal`: A short, even hairline.
- `dots`: Three widely spaced dots, the middle one darkest.
- `brush`: One ink stroke, pressed at the start and running dry at the end.
- `tape`: A slightly tilted strip of striped washi tape with pinked ends.
- `glass`: A single clear glass bead.

A callout with your own title or content (`> [!divider|wave] Chapter two`) stays a normal callout, so no text is hidden.

*Divider callouts automatically expose `role="separator"` and `aria-orientation="horizontal"` for screen readers.*

### 2. Headings

- **Editorial** (Default): Refined spacing and typographic balance; H2 features a short accent marker, H3 features a subtle secondary mark.
- **Clean**: Spacing and weight enhancements only, without decorative markers.
- **Marker**: More prominent section indicator while staying translucent.

*These heading styles preserve your theme's font family and never alter H5/H6. The Journal and Notebook page styles set titles, headings and short quotes in a serif font already on your device.*

### 3. Quotes & Callouts

- **Glass Edge** (Default): Translucent surface with a fine accent edge for blockquotes. Callouts keep the theme's type colours (note, warning, danger…) and only gain Craft's rounded shape and inner highlight.
  Craft glass components use no backdrop blur, which leaves artifacts while scrolling.
- **Edge**: Transparent background with an accent edge rule and typographic polish.
- **Minimal**: Typography and line spacing refinement only.

*Native callout icons, folding behavior, titles, and third-party callout semantics are strictly preserved.*

### 4. Images

- **Subtle** (Default): Gentle corner radius, hair-thin border highlight, and soft shadow.
- **Glass**: Low-alpha glass edge and translucent perimeter.
- **None**: Native frame with refined margins.

External images (`![](https://…)`) get the same frame; linked badges and icons are left alone.

*Explicit image dimensions (`|300x200`) and embed behaviors are fully preserved.*

### 5. File Attachments

Internal links to attachments (PDF, ZIP, DOCX, XLSX, PPTX, CSV, JSON, TXT, audio, video) are classified into elegant card affordances:

- **Compact** (Default): Streamlined card with uppercase file extension badge.
- **Soft**: Slightly more generous padding with a gentle glass border.

*Native Obsidian click, preview, and keyboard navigation handlers are never intercepted.*

### 6. Tables

- Transparent background compatible with light, dark, and translucent themes.
- Subtle header tint for visual hierarchy.
- Soft cell dividers and refined cell padding.
- Horizontal scrolling stays inside the document area when a table exceeds the available width.

---

## 🎨 Token Integration & Theming

Crisp Craft establishes a three-tier token resolution hierarchy:

```text
Crisp Ecosystem Token (--cs-accent-primary)
  ↳ Native Obsidian Token (--interactive-accent, --text-normal, --background-modifier-border)
      ↳ Built-in Literal Fallback
```

- Adapts automatically to Light and Dark modes.
- Visual Intensity can be toggled between `Subtle`, `Balanced` (default), and `Rich`.
- A custom accent color can be set for all Craft components.

---

## ⚙️ Settings

Open **Settings → Crisp Craft**. The interface follows your Obsidian language: English, Simplified Chinese or Traditional Chinese.

- **Global**: Toggle plugin enablement, adjust visual intensity (`Subtle` / `Balanced` / `Rich`), select the accent source used by every component (`Crisp` / `Obsidian` / `Custom`), and pick a custom accent color.
- **Page style**: Choose `None` / `Cards` / `Journal` / `Notebook`, compact the properties, hide a repeated title.
- **Divider**: Enable/disable, choose default style (`Wave` / `Minimal` / `Dots` / `Brush` / `Tape` / `Glass`).
- **Heading**: Enable/disable, select style (`Editorial` / `Clean` / `Marker`).
- **Quote / Callout**: Enable/disable, select style (`Glass edge` / `Edge` / `Minimal`).
- **Image**: Enable/disable, toggle rounded corners, select frame style (`None` / `Subtle` / `Glass`).
- **Attachment**: Enable/disable, select card style (`Compact` / `Soft`).
- **Table**: Toggle enhanced table styling.

*All settings changes update already-open Reading View tabs immediately without requiring an app reload.*

---

## ⌨️ Command Palette

- `Crisp Craft: Toggle Reading View enhancement`: Quickly toggle the entire plugin on or off.

---

## 📦 Installation

Crisp Craft is free and needs no activation code.

**Community plugins (recommended)**

1. Open the [Crisp Craft page](https://community.obsidian.md/plugins/crisp-craft) and choose **Add to Obsidian**, or search for **Crisp Craft** in **Settings → Community plugins → Browse**.
2. Install and enable it.

The listing is new. If the app cannot find it yet, use BRAT or install it manually.

**BRAT**

1. Install and enable [BRAT](https://github.com/TfTHacker/obsidian42-brat).
2. Run **BRAT: Add a beta plugin for testing** and enter `letschips/crisp-craft`.
3. Enable **Crisp Craft** in **Settings → Community plugins**.

**Manual**

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/letschips/crisp-craft/releases/latest).
2. Put them in `<your vault>/.obsidian/plugins/crisp-craft/`.
3. Reload plugins in **Settings → Community plugins** and enable **Crisp Craft**.

---

## ⚖️ Disclaimer

Crisp Craft is an independent Obsidian plugin created by letschips. It is **not** affiliated with, endorsed by, or associated with Craft Docs (Luki Labs Ltd.). All visual motifs and code implementations are entirely original.

---

## 📄 License

[MIT](LICENSE) © 2026 [letschips](https://github.com/letschips).
