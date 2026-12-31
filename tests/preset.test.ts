import { afterEach, describe, expect, it, vi } from "vitest";
import { MarkdownView } from "obsidian";
import {
  clearArticleMarks,
  clearTitleSections,
  markArticle,
  renameTitleSections,
} from "../src/article";
import { decorateDividers } from "../src/divider";
import { findNotePreset, parseNotePreset, setNotePresetLookup } from "../src/preset";
import { applyRootState } from "../src/root-state";
import { normalizeSettings } from "../src/settings";

function root(): HTMLElement {
  const el = document.createElement("div");
  el.className = "markdown-reading-view";
  return el;
}

function section(html: string): HTMLElement {
  const el = document.createElement("div");
  el.innerHTML = html;
  return el;
}

function context(sourcePath = "Notes/Coast.md", text = "", lineStart = 0) {
  return { sourcePath, getSectionInfo: () => ({ text, lineStart, lineEnd: lineStart }) } as never;
}

afterEach(() => {
  setNotePresetLookup(null);
  clearTitleSections();
});

describe("page style", () => {
  it("leaves settings saved by earlier versions without a page style", () => {
    const old = { schemaVersion: 1, enabled: true, heading: { enabled: true, style: "clean" } };
    expect(normalizeSettings(old).page.preset).toBe("none");
    const el = root();
    applyRootState(el, normalizeSettings(old));
    expect(el.dataset.ccPreset).toBeUndefined();
    expect(el.dataset.ccProperties).toBeUndefined();
    expect(el.dataset.ccHeadingStyle).toBe("clean");
  });

  it("replaces component styles but keeps component switches", () => {
    const el = root();
    applyRootState(el, normalizeSettings({ page: { preset: "cards" }, table: { enabled: false }, quote: { enabled: false } }));
    expect(el.dataset.ccPreset).toBe("cards");
    expect(el.dataset.ccHeadingStyle).toBe("preset");
    expect(el.dataset.ccDividerDefault).toBe("preset");
    expect(el.dataset.ccQuoteStyle).toBeUndefined();
    expect(el.dataset.ccTable).toBeUndefined();
  });

  it("lets a divider picked by name win over the page style", () => {
    const divider = (preset: string, defaultStyle: string) => {
      const el = root();
      applyRootState(el, normalizeSettings({ schemaVersion: 2, page: { preset }, divider: { defaultStyle } }));
      return el.dataset.ccDividerDefault;
    };
    expect(divider("cards", "auto")).toBe("preset");
    expect(divider("cards", "tape")).toBe("tape");
    expect(divider("cards", "wave")).toBe("wave");
    expect(divider("none", "auto")).toBe("wave");
  });

  it("lets a note choose or refuse a page style, and drops state when it changes back", () => {
    const el = root();
    const settings = normalizeSettings({ page: { preset: "cards" } });
    setNotePresetLookup(() => "notebook");
    applyRootState(el, settings);
    expect(el.dataset.ccPreset).toBe("notebook");
    setNotePresetLookup(() => "none");
    applyRootState(el, settings);
    expect(el.dataset.ccPreset).toBeUndefined();
    expect(el.dataset.ccHeadingStyle).toBe("editorial");
    setNotePresetLookup(null);
    applyRootState(el, settings);
    expect(el.dataset.ccPreset).toBe("cards");
  });

  it("reads the craft property in either language and ignores anything else", () => {
    expect(parseNotePreset(" Journal ")).toBe("journal");
    expect(parseNotePreset("手帐")).toBe("notebook");
    expect(parseNotePreset(["卡片"])).toBe("cards");
    expect(parseNotePreset("无")).toBe("none");
    for (const value of ["constructor", "", 3, null, undefined, {}]) expect(parseNotePreset(value)).toBeNull();
  });

  it("looks the property up from the note that owns the view", () => {
    const view = new MarkdownView(null as never);
    const el = root();
    view.containerEl.append(el);
    const file = {};
    Object.assign(view, { file });
    const app = {
      workspace: { getLeavesOfType: vi.fn(() => [{ view }]) },
      metadataCache: { getFileCache: (target: unknown) => (target === file ? { frontmatter: { craft: "期刊" } } : null) },
    };
    expect(findNotePreset(app as never, el)).toBe("journal");
    expect(findNotePreset(app as never, root())).toBeNull();
  });
});

describe("article markers", () => {
  it("labels code from the class Obsidian puts on <code> before highlighting", () => {
    const el = section('<pre><code class="language-js">1</code></pre><pre><code>2</code></pre><pre class="frontmatter"><code class="language-yaml">a: 1</code></pre>');
    markArticle(el, context());
    expect([...el.querySelectorAll("pre")].map((pre) => pre.dataset.ccLang)).toEqual(["JavaScript", undefined, undefined]);
  });

  it("sets only a short, single-paragraph, top-level quote large", () => {
    const el = section(`<blockquote id="short"><p>短引用</p></blockquote>
      <blockquote id="long"><p>${"长".repeat(61)}</p></blockquote>
      <blockquote id="two"><p>一</p><p>二</p></blockquote>
      <div class="callout"><blockquote id="nested"><p>里</p></blockquote></div>`);
    markArticle(el, context());
    expect([...el.querySelectorAll(".cc-quote-short")].map((quote) => quote.id)).toEqual(["short"]);
  });

  it("treats a lone image as a figure, but not inline, small or note embeds", () => {
    const embed = (src: string, extra = "") => `<span class="internal-embed" src="${src}" ${extra}>${src}</span>`;
    const el = section(`<p id="lone">${embed("a.png")}</p><p id="external"><img src="https://x/y"></p>
      <p id="inline">文字 ${embed("a.png")}</p><p id="small">${embed("a.png", 'width="120"')}</p>
      <p id="note">${embed("Trip files")}</p>`);
    markArticle(el, context());
    expect([...el.querySelectorAll(".cc-figure")].map((p) => p.id)).toEqual(["lone", "external"]);
  });

  it("flags only a first heading that repeats the note name, and follows renames", () => {
    const text = "---\ntags: [a]\n---\n\n# Coast\n\ntext\n\n# Coast";
    const first = section("<h1>Coast</h1>");
    const later = section("<h1>Coast</h1>");
    expect(markArticle(first, context("Notes/Coast.md", text, 4))).toBe(true);
    markArticle(later, context("Notes/Coast.md", text, 8));
    expect(first.classList.contains("cc-title-repeat")).toBe(true);
    expect(later.classList.contains("cc-title-repeat")).toBe(false);
    renameTitleSections("Notes/Coast.md", "Notes/Shore.md");
    expect(first.classList.contains("cc-title-repeat")).toBe(false);
  });

  it("removes every marker on cleanup", () => {
    const el = section('<pre><code class="language-py">1</code></pre><blockquote><p>短</p></blockquote><p><img src="x"></p>');
    const before = el.innerHTML;
    markArticle(el, context());
    expect(el.innerHTML).not.toBe(before);
    clearArticleMarks(el);
    expect(el.innerHTML.replace(/ class=""/g, "")).toBe(before);
  });
});

describe("dividers", () => {
  it("leaves the rule Obsidian draws above footnotes undecorated", () => {
    const el = section('<hr id="own"><section class="footnotes"><hr id="notes"></section>');
    decorateDividers(el, normalizeSettings({}));
    expect([...el.querySelectorAll(".cc-divider")].map((hr) => hr.id)).toEqual(["own"]);
  });

  it("marks callouts that name no style so a page style can draw them", () => {
    const el = section('<div class="callout" data-callout="divider"></div><div class="callout" data-callout="divider" data-callout-metadata="wave"></div>');
    decorateDividers(el, normalizeSettings({}));
    expect([...el.children].map((callout) => callout.classList.contains("cc-divider-auto"))).toEqual([true, false]);
  });
});
