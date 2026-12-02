/* 界面语言跟随 Obsidian：中文（含繁体）显示中文，其他语言显示英文。 */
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

  it("keeps Chinese for zh and zh-TW", async () => {
    for (const language of ["zh", "zh-TW"]) {
      const { text } = await loadWithLanguage(language);
      expect(text).toContain("启用分隔线");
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
