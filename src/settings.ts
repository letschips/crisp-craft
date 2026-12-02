import { PluginSettingTab, Setting, type App, type Plugin } from "obsidian";
import { t } from "./i18n";

export type VisualIntensity = "subtle" | "balanced" | "rich";
export type DividerStyle =
  | "wave"
  | "minimal"
  | "dots"
  | "brush"
  | "tape"
  | "glass";
export type AccentSource = "crisp" | "obsidian" | "custom";
export type HeadingStyle = "editorial" | "clean" | "marker";
export type QuoteStyle = "glass-edge" | "edge" | "minimal";
export type ImageFrame = "none" | "subtle" | "glass";
export type AttachmentStyle = "compact" | "soft";

export interface CrispCraftSettings {
  schemaVersion: 1;
  enabled: boolean;
  intensity: VisualIntensity;
  divider: {
    enabled: boolean;
    defaultStyle: DividerStyle;
    accentSource: AccentSource;
    customAccent: string;
  };
  heading: { enabled: boolean; style: HeadingStyle };
  quote: { enabled: boolean; style: QuoteStyle };
  image: { enabled: boolean; rounded: boolean; frame: ImageFrame };
  attachment: { enabled: boolean; style: AttachmentStyle };
  table: { enabled: boolean };
}

export const DEFAULT_SETTINGS: CrispCraftSettings = {
  schemaVersion: 1,
  enabled: true,
  intensity: "balanced",
  divider: {
    enabled: true,
    defaultStyle: "wave",
    accentSource: "crisp",
    customAccent: "#5B8CFF",
  },
  heading: { enabled: true, style: "editorial" },
  quote: { enabled: true, style: "glass-edge" },
  image: { enabled: true, rounded: true, frame: "subtle" },
  attachment: { enabled: true, style: "compact" },
  table: { enabled: true },
};

type DataRecord = Record<string, unknown>;

function asRecord(value: unknown): DataRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as DataRecord)
    : {};
}

function booleanOr(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function enumOr<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return typeof value === "string" && allowed.includes(value as T)
    ? (value as T)
    : fallback;
}

function colorOr(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;

  const color = value.trim();
  if (!/^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(color)) return fallback;

  if (color.length === 4) {
    return `#${color
      .slice(1)
      .split("")
      .map((digit) => digit.repeat(2))
      .join("")}`.toUpperCase();
  }

  return color.toUpperCase();
}

export function normalizeSettings(raw: unknown): CrispCraftSettings {
  const data = asRecord(raw);
  const divider = asRecord(data.divider);
  const heading = asRecord(data.heading);
  const quote = asRecord(data.quote);
  const image = asRecord(data.image);
  const attachment = asRecord(data.attachment);
  const table = asRecord(data.table);

  return {
    schemaVersion: 1,
    enabled: booleanOr(data.enabled, DEFAULT_SETTINGS.enabled),
    intensity: enumOr(
      data.intensity,
      ["subtle", "balanced", "rich"],
      DEFAULT_SETTINGS.intensity,
    ),
    divider: {
      enabled: booleanOr(divider.enabled, DEFAULT_SETTINGS.divider.enabled),
      defaultStyle: enumOr(
        divider.defaultStyle,
        ["wave", "minimal", "dots", "brush", "tape", "glass"],
        DEFAULT_SETTINGS.divider.defaultStyle,
      ),
      accentSource: enumOr(
        divider.accentSource,
        ["crisp", "obsidian", "custom"],
        DEFAULT_SETTINGS.divider.accentSource,
      ),
      customAccent: colorOr(
        divider.customAccent,
        DEFAULT_SETTINGS.divider.customAccent,
      ),
    },
    heading: {
      enabled: booleanOr(heading.enabled, DEFAULT_SETTINGS.heading.enabled),
      style: enumOr(
        heading.style,
        ["editorial", "clean", "marker"],
        DEFAULT_SETTINGS.heading.style,
      ),
    },
    quote: {
      enabled: booleanOr(quote.enabled, DEFAULT_SETTINGS.quote.enabled),
      style: enumOr(
        quote.style,
        ["glass-edge", "edge", "minimal"],
        DEFAULT_SETTINGS.quote.style,
      ),
    },
    image: {
      enabled: booleanOr(image.enabled, DEFAULT_SETTINGS.image.enabled),
      rounded: booleanOr(image.rounded, DEFAULT_SETTINGS.image.rounded),
      frame: enumOr(
        image.frame,
        ["none", "subtle", "glass"],
        DEFAULT_SETTINGS.image.frame,
      ),
    },
    attachment: {
      enabled: booleanOr(
        attachment.enabled,
        DEFAULT_SETTINGS.attachment.enabled,
      ),
      style: enumOr(
        attachment.style,
        ["compact", "soft"],
        DEFAULT_SETTINGS.attachment.style,
      ),
    },
    table: {
      enabled: booleanOr(table.enabled, DEFAULT_SETTINGS.table.enabled),
    },
  };
}

interface CrispCraftSettingsHost extends Plugin {
  settings: CrispCraftSettings;
  saveSettings(): Promise<void>;
}

type SettingOption<T extends string> = readonly [value: T, label: string];

// styles.css is scoped to the Reading View, so the settings header is styled inline.
function addBrandHeader(containerEl: HTMLElement, name: string, slogan: string): void {
  const title = document.createElement("h2");
  title.textContent = name;
  title.className = "crisp-brand-title";
  title.style.cssText = "margin:0;padding:0;font-size:1.35rem;font-weight:650;";
  const subtitle = document.createElement("p");
  subtitle.textContent = slogan;
  subtitle.className = "crisp-brand-slogan";
  subtitle.style.cssText =
    "margin:6px 0 1.25rem;color:var(--text-muted);font-size:0.88rem;line-height:1.45;";
  containerEl.append(title, subtitle);
}

function addGroupHeading(containerEl: HTMLElement, title: string): void {
  const heading = document.createElement("h2");
  heading.textContent = title;
  heading.className = "crisp-craft-settings-heading";
  containerEl.appendChild(heading);
}

function addToggleSetting(
  containerEl: HTMLElement,
  name: string,
  value: boolean,
  onChange: (value: boolean) => void,
): Setting {
  return new Setting(containerEl).setName(name).addToggle((toggle) => {
    toggle.setValue(value).onChange(onChange);
  });
}

function addDropdownSetting<T extends string>(
  containerEl: HTMLElement,
  name: string,
  value: T,
  options: readonly SettingOption<T>[],
  onChange: (value: T) => void,
): Setting {
  return new Setting(containerEl).setName(name).addDropdown((dropdown) => {
    for (const [optionValue, label] of options) {
      dropdown.addOption(optionValue, label);
    }
    dropdown.setValue(value).onChange((nextValue) => onChange(nextValue as T));
  });
}

export class CrispCraftSettingTab extends PluginSettingTab {
  private readonly plugin: CrispCraftSettingsHost;
  private customAccentSetting: Setting | null = null;

  constructor(app: App, plugin: CrispCraftSettingsHost) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    this.containerEl.replaceChildren();
    this.customAccentSetting = null;

    addBrandHeader(this.containerEl, "Crisp Craft", t("让笔记好看，也好读", "Make notes look good and read well"));

    this.displayGlobal();
    this.displayDivider();
    this.displayHeading();
    this.displayQuote();
    this.displayImage();
    this.displayAttachment();
    this.displayTable();
    this.updateCustomAccentVisibility();
  }

  private async save(update: () => void): Promise<void> {
    update();
    await this.plugin.saveSettings();
  }

  private displayGlobal(): void {
    addGroupHeading(this.containerEl, t("全局", "Global"));
    addToggleSetting(
      this.containerEl,
      t("启用 Crisp Craft", "Enable Crisp Craft"),
      this.plugin.settings.enabled,
      async (enabled) => {
        await this.save(() => {
          this.plugin.settings.enabled = enabled;
        });
      },
    );
    addDropdownSetting(
      this.containerEl,
      t("视觉强度", "Visual intensity"),
      this.plugin.settings.intensity,
      [
        ["subtle", t("轻柔", "Subtle")],
        ["balanced", t("均衡", "Balanced")],
        ["rich", t("浓郁", "Rich")],
      ],
      async (intensity) => {
        await this.save(() => {
          this.plugin.settings.intensity = intensity;
        });
      },
    );
  }

  private displayDivider(): void {
    addGroupHeading(this.containerEl, t("分隔线", "Dividers"));
    addToggleSetting(
      this.containerEl,
      t("启用分隔线", "Enable dividers"),
      this.plugin.settings.divider.enabled,
      async (enabled) => {
        await this.save(() => {
          this.plugin.settings.divider.enabled = enabled;
        });
      },
    );
    addDropdownSetting(
      this.containerEl,
      t("默认样式", "Default style"),
      this.plugin.settings.divider.defaultStyle,
      [
        ["wave", t("波纹", "Wave")],
        ["minimal", t("极简", "Minimal")],
        ["dots", t("圆点", "Dots")],
        ["brush", t("笔刷", "Brush")],
        ["tape", t("胶带", "Tape")],
        ["glass", t("玻璃", "Glass")],
      ],
      async (defaultStyle) => {
        await this.save(() => {
          this.plugin.settings.divider.defaultStyle = defaultStyle;
        });
      },
    );
    addDropdownSetting(
      this.containerEl,
      t("强调色来源", "Accent color source"),
      this.plugin.settings.divider.accentSource,
      [
        ["crisp", "Crisp"],
        ["obsidian", "Obsidian"],
        ["custom", t("自定义", "Custom")],
      ],
      async (accentSource) => {
        await this.save(() => {
          this.plugin.settings.divider.accentSource = accentSource;
        });
        this.updateCustomAccentVisibility();
      },
    );
    this.customAccentSetting = new Setting(this.containerEl)
      .setName(t("自定义强调色", "Custom accent color"))
      .addColorPicker((picker) => {
        picker
          .setValue(this.plugin.settings.divider.customAccent)
          .onChange(async (customAccent) => {
            await this.save(() => {
              this.plugin.settings.divider.customAccent = customAccent;
            });
          });
      });
  }

  private displayHeading(): void {
    addGroupHeading(this.containerEl, t("标题", "Headings"));
    addToggleSetting(
      this.containerEl,
      t("启用标题修饰", "Enable heading styling"),
      this.plugin.settings.heading.enabled,
      async (enabled) => {
        await this.save(() => {
          this.plugin.settings.heading.enabled = enabled;
        });
      },
    );
    addDropdownSetting(
      this.containerEl,
      t("标题样式", "Heading style"),
      this.plugin.settings.heading.style,
      [
        ["editorial", t("编辑风", "Editorial")],
        ["clean", t("简洁", "Clean")],
        ["marker", t("标记", "Marker")],
      ],
      async (style) => {
        await this.save(() => {
          this.plugin.settings.heading.style = style;
        });
      },
    );
  }

  private displayQuote(): void {
    addGroupHeading(this.containerEl, t("引用 / Callout", "Quotes / callouts"));
    addToggleSetting(
      this.containerEl,
      t("启用引用 / Callout", "Enable quotes / callouts"),
      this.plugin.settings.quote.enabled,
      async (enabled) => {
        await this.save(() => {
          this.plugin.settings.quote.enabled = enabled;
        });
      },
    );
    addDropdownSetting(
      this.containerEl,
      t("引用 / Callout 样式", "Quote / callout style"),
      this.plugin.settings.quote.style,
      [
        ["glass-edge", t("玻璃边", "Glass edge")],
        ["edge", t("边线", "Edge")],
        ["minimal", t("极简", "Minimal")],
      ],
      async (style) => {
        await this.save(() => {
          this.plugin.settings.quote.style = style;
        });
      },
    );
  }

  private displayImage(): void {
    addGroupHeading(this.containerEl, t("图片", "Images"));
    addToggleSetting(
      this.containerEl,
      t("启用图片修饰", "Enable image styling"),
      this.plugin.settings.image.enabled,
      async (enabled) => {
        await this.save(() => {
          this.plugin.settings.image.enabled = enabled;
        });
      },
    );
    addToggleSetting(
      this.containerEl,
      t("圆角", "Rounded corners"),
      this.plugin.settings.image.rounded,
      async (rounded) => {
        await this.save(() => {
          this.plugin.settings.image.rounded = rounded;
        });
      },
    );
    addDropdownSetting(
      this.containerEl,
      t("图片边框", "Image frame"),
      this.plugin.settings.image.frame,
      [
        ["none", t("无", "None")],
        ["subtle", t("细腻", "Subtle")],
        ["glass", t("玻璃", "Glass")],
      ],
      async (frame) => {
        await this.save(() => {
          this.plugin.settings.image.frame = frame;
        });
      },
    );
  }

  private displayAttachment(): void {
    addGroupHeading(this.containerEl, t("附件", "Attachments"));
    addToggleSetting(
      this.containerEl,
      t("启用附件卡片", "Enable attachment cards"),
      this.plugin.settings.attachment.enabled,
      async (enabled) => {
        await this.save(() => {
          this.plugin.settings.attachment.enabled = enabled;
        });
      },
    );
    addDropdownSetting(
      this.containerEl,
      t("附件卡片样式", "Attachment card style"),
      this.plugin.settings.attachment.style,
      [
        ["compact", t("紧凑", "Compact")],
        ["soft", t("柔和", "Soft")],
      ],
      async (style) => {
        await this.save(() => {
          this.plugin.settings.attachment.style = style;
        });
      },
    );
  }

  private displayTable(): void {
    addGroupHeading(this.containerEl, t("表格", "Tables"));
    addToggleSetting(
      this.containerEl,
      t("增强表格样式", "Enhance table styling"),
      this.plugin.settings.table.enabled,
      async (enabled) => {
        await this.save(() => {
          this.plugin.settings.table.enabled = enabled;
        });
      },
    );
  }

  private updateCustomAccentVisibility(): void {
    if (!this.customAccentSetting) return;

    const visible = this.plugin.settings.divider.accentSource === "custom";
    this.customAccentSetting.setDisabled(!visible);
    this.customAccentSetting.settingEl.hidden = !visible;
  }
}
