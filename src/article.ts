import type { MarkdownPostProcessorContext } from "obsidian";

// Markers that CSS alone cannot derive. They are only read by the page styles,
// so they are harmless while no page style is active.

const LANGUAGE_ATTRIBUTE = "data-cc-lang";
const SHORT_QUOTE_CLASS = "cc-quote-short";
const FIGURE_CLASS = "cc-figure";
const REPEATED_TITLE_CLASS = "cc-title-repeat";
const SHORT_QUOTE_LIMIT = 60;
const FIGURE_MIN_WIDTH = 240;
const IMAGE_FILE = /\.(?:avif|bmp|gif|jpe?g|png|svg|webp)(?:#.*)?$/i;

const LANGUAGE_NAMES = new Map(Object.entries({
  bash: "Shell",
  c: "C",
  cpp: "C++",
  cs: "C#",
  csharp: "C#",
  css: "CSS",
  go: "Go",
  html: "HTML",
  java: "Java",
  javascript: "JavaScript",
  js: "JavaScript",
  json: "JSON",
  jsx: "JSX",
  kotlin: "Kotlin",
  markdown: "Markdown",
  md: "Markdown",
  php: "PHP",
  powershell: "PowerShell",
  py: "Python",
  python: "Python",
  ruby: "Ruby",
  rust: "Rust",
  sh: "Shell",
  shell: "Shell",
  sql: "SQL",
  swift: "Swift",
  toml: "TOML",
  ts: "TypeScript",
  tsx: "TSX",
  typescript: "TypeScript",
  xml: "XML",
  yaml: "YAML",
  yml: "YAML",
  zsh: "Shell",
}));

function matching(el: HTMLElement, selector: string): HTMLElement[] {
  const found = [...el.querySelectorAll<HTMLElement>(selector)];
  if (el.matches(selector)) found.unshift(el);
  return found;
}

function markCodeLanguages(el: HTMLElement): void {
  for (const pre of matching(el, "pre:not(.frontmatter)")) {
    // The class sits on <code> until Obsidian highlights the block.
    const code = pre.querySelector(":scope > code");
    if (!code) continue;
    const id = [...code.classList].find((name) => name.startsWith("language-"))?.slice(9).toLowerCase();
    if (!id || id === "none" || id === "text" || id === "plaintext") continue;
    pre.setAttribute(LANGUAGE_ATTRIBUTE, LANGUAGE_NAMES.get(id) ?? id);
  }
}

// A one-line quote can be set large; a longer passage is kept as running text.
function markShortQuotes(el: HTMLElement): void {
  for (const quote of matching(el, "blockquote")) {
    const only = quote.children.length === 1 ? quote.children[0] : null;
    if (only?.tagName !== "P" || only.querySelector("br, img, .internal-embed")) continue;
    if (quote.parentElement?.closest("blockquote, .callout, li")) continue;
    const length = quote.textContent?.trim().length ?? 0;
    if (length > 0 && length <= SHORT_QUOTE_LIMIT) quote.classList.add(SHORT_QUOTE_CLASS);
  }
}

// A picture alone in its paragraph is a figure; inline and small ones are not.
function markFigures(el: HTMLElement): void {
  for (const paragraph of matching(el, "p")) {
    const picture = paragraph.children.length === 1 ? paragraph.children[0] : null;
    // An embed still holds its link text here, so compare instead of expecting none.
    if (!picture || paragraph.textContent?.trim() !== picture.textContent?.trim()) continue;
    const isEmbed = picture.matches(".internal-embed") && IMAGE_FILE.test(picture.getAttribute("src") ?? "");
    if (!isEmbed && !picture.matches("img:not([class])")) continue;
    const width = Number.parseInt(picture.getAttribute("width") ?? "", 10);
    if (width < FIGURE_MIN_WIDTH) continue;
    paragraph.classList.add(FIGURE_CLASS);
  }
}

interface TitleSection {
  path: string;
  heading: string;
}

const titleSections = new Map<HTMLElement, TitleSection>();

function noteName(path: string): string {
  return (path.split("/").pop() ?? path).replace(/\.md$/i, "").trim();
}

function updateRepeatedTitle(el: HTMLElement, { path, heading }: TitleSection): void {
  el.classList.toggle(REPEATED_TITLE_CLASS, heading === noteName(path));
}

function isFirstBodySection(el: HTMLElement, ctx: MarkdownPostProcessorContext): boolean {
  const info = ctx.getSectionInfo?.(el);
  if (!info) return false;
  const before = info.text.split("\n").slice(0, info.lineStart).join("\n");
  return before.replace(/^---[ \t]*\n[\s\S]*?\n---[ \t]*(?:\n|$)/, "").trim() === "";
}

/** Returns true when the section must be released with forgetTitleSection. */
function trackTitleSection(el: HTMLElement, ctx: MarkdownPostProcessorContext): boolean {
  const heading = el.querySelector<HTMLElement>(":scope > h1");
  if (!heading || !isFirstBodySection(el, ctx)) return false;
  const section = { path: ctx.sourcePath, heading: heading.textContent?.trim() ?? "" };
  titleSections.set(el, section);
  updateRepeatedTitle(el, section);
  return true;
}

export function forgetTitleSection(el: HTMLElement): void {
  if (titleSections.delete(el)) el.classList.remove(REPEATED_TITLE_CLASS);
}

/** Renaming a note keeps its rendered sections, so the comparison is redone. */
export function renameTitleSections(oldPath: string, path: string): void {
  for (const [el, section] of titleSections) {
    if (section.path !== oldPath) continue;
    section.path = path;
    updateRepeatedTitle(el, section);
  }
}

/** Returns true when the section must be released with forgetTitleSection. */
export function markArticle(el: HTMLElement, ctx: MarkdownPostProcessorContext): boolean {
  markCodeLanguages(el);
  markShortQuotes(el);
  markFigures(el);
  return trackTitleSection(el, ctx);
}

export function clearArticleMarks(el: HTMLElement): void {
  for (const target of matching(el, `[${LANGUAGE_ATTRIBUTE}]`)) target.removeAttribute(LANGUAGE_ATTRIBUTE);
  for (const name of [SHORT_QUOTE_CLASS, FIGURE_CLASS, REPEATED_TITLE_CLASS]) {
    for (const target of matching(el, `.${name}`)) target.classList.remove(name);
  }
}

export function clearTitleSections(): void {
  for (const el of titleSections.keys()) el.classList.remove(REPEATED_TITLE_CLASS);
  titleSections.clear();
}
