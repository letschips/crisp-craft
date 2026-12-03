/* 界面语言跟随 Obsidian：中文（含繁体）显示中文，其他语言显示英文。 */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";

async function loadWithLanguage(language: string | undefined) {
  vi.resetModules();
  vi.doMock("obsidian", async () => {
    const mock = await vi.importActual<Record<string, unknown>>("./obsidian-mock");
    return language === undefined ? mock : { ...mock, getLanguage: () => language };
  });
  const { t } = await import("../src/i18n");
  const { CrispCraftSettingTab } = await import("../src/settings");
  const { default: Plugin } = await import("../src/main");
  const app = { workspace: { getLeavesOfType: () => [], on: () => ({}) } };
  const plugin = new Plugin(app as never, {} as never);
  const tab = new CrispCraftSettingTab(app as never, plugin as never);
  tab.display();
  return { t, text: tab.containerEl.textContent ?? "" };
}

afterEach(() => {
  vi.doUnmock("obsidian");
  vi.resetModules();
});

describe("settings language", () => {
  it("shows English when Obsidian is English", async () => {
    const { t, text } = await loadWithLanguage("en");
    expect(t("全局", "Global")).toBe("Global");
    expect(text).toContain("Enable dividers");
    expect(text).toContain("Visual intensity");
    expect(text).not.toMatch(/[一-鿿]/);
  });

  it("keeps Simplified Chinese for zh and zh-CN", async () => {
    for (const language of ["zh", "zh-CN"]) {
      const { text } = await loadWithLanguage(language);
      expect(text).toContain("启用分隔线");
    }
  });

  it("shows Traditional Chinese for zh-TW, zh-HK and zh-Hant", async () => {
    for (const language of ["zh-TW", "zh-HK", "zh-Hant-TW"]) {
      const { t, text } = await loadWithLanguage(language);
      expect(text).toContain("啟用分隔線");
      expect(text).not.toContain("启用分隔线");
      expect(t("全局", "Global")).toBe("全域");
    }
  });

  it("falls back to English for other languages such as ja", async () => {
    const { text } = await loadWithLanguage("ja");
    expect(text).toContain("Enable dividers");
  });

  it("uses Chinese when the language cannot be read", async () => {
    const { text } = await loadWithLanguage(undefined);
    expect(text).toContain("启用分隔线");
  });
});

describe("Traditional Chinese table", () => {
  const gen = createRequire(import.meta.url)("../scripts/gen-hant.cjs");

  it("matches the current Chinese text (rerun npm run hant after editing Chinese)", () => {
    expect(gen.readTable().fp).toBe(gen.fingerprint(gen.readSources()));
  });

  it("is stable when converted twice", async () => {
    const { toHant } = await import("../src/hant");
    for (const run of gen.hanRuns(gen.readSources())) expect(toHant(toHant(run))).toBe(toHant(run));
    expect(readFileSync(gen.TARGET, "utf8")).toContain("crisp-hant:end");
  });
});
