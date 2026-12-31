import { MarkdownView, type App } from "obsidian";
import type { CraftPreset } from "./settings";

export const NOTE_PRESET_KEY = "craft";

// What a note can write in its `craft` property.
const NOTE_PRESET_NAMES = new Map<string, CraftPreset>(Object.entries({
  journal: "journal",
  期刊: "journal",
  cards: "cards",
  card: "cards",
  卡片: "cards",
  notebook: "notebook",
  手帐: "notebook",
  手账: "notebook",
  手帳: "notebook",
  none: "none",
  无: "none",
  無: "none",
}));

export function parseNotePreset(value: unknown): CraftPreset | null {
  const name: unknown = Array.isArray(value) ? value[0] : value;
  if (typeof name !== "string") return null;
  return NOTE_PRESET_NAMES.get(name.trim().toLowerCase()) ?? null;
}

type NotePresetLookup = (root: HTMLElement) => CraftPreset | null;

const noLookup: NotePresetLookup = () => null;
let lookup: NotePresetLookup = noLookup;

export function setNotePresetLookup(next: NotePresetLookup | null): void {
  lookup = next ?? noLookup;
}

export function resolvePreset(root: HTMLElement, fallback: CraftPreset): CraftPreset {
  return lookup(root) ?? fallback;
}

/** The preset named by the note whose Reading View is `root`; embeds follow their host note. */
export function findNotePreset(app: App, root: HTMLElement): CraftPreset | null {
  for (const leaf of app.workspace.getLeavesOfType("markdown")) {
    const view = leaf.view;
    if (!(view instanceof MarkdownView) || !view.containerEl.contains(root)) continue;
    if (!view.file) return null;
    return parseNotePreset(app.metadataCache.getFileCache(view.file)?.frontmatter?.[NOTE_PRESET_KEY]);
  }
  return null;
}
