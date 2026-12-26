import * as obsidian from "obsidian";
import { toHant } from "./hant";

// 界面语言跟随 Obsidian：简体中文、繁体中文显示对应的中文，其他语言显示英文；读不到（测试）时用简体中文。
// 繁体：Obsidian 的繁體中文是 zh-TW；系统语言回退时还可能是 zh-HK / zh-Hant-*。
const UI_LANGUAGE = (() => {
  try {
    const getLanguage = (obsidian as { getLanguage?: () => string }).getLanguage;
    if (typeof getLanguage === "function") return String(getLanguage() || "en");
    // Before Obsidian 1.8. Obsidian sets moment's locale to the interface language.
    return obsidian.moment.locale() || "en";
  } catch {
    return "zh";
  }
})();
const UI_ZH = /^zh\b/i.test(UI_LANGUAGE);
const UI_HANT = UI_ZH && /^zh[-_](tw|hk|mo|hant)\b/i.test(UI_LANGUAGE);

/** 简体文案按界面语言出简体或繁体。 */
export const zhText = (zh: string): string => (UI_HANT ? toHant(zh) : zh);
export const t = (zh: string, en: string): string => (UI_ZH ? zhText(zh) : en);
