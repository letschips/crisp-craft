import {
  PluginSettingTab,
  Setting,
  type App,
  type Plugin,
  type SettingDefinitionItem,
} from "obsidian";
import { t } from "./i18n";

/** A page style sets every component at once; "none" keeps the per-component styles. */
export type CraftPreset = "none" | "journal" | "cards" | "notebook";
export type VisualIntensity = "subtle" | "balanced" | "rich";
export type DividerStyle =
  | "wave"
  | "minimal"
  | "dots"
  | "brush"
  | "tape"
  | "glass";
/** "auto" follows the page style, or draws the wave when there is none. */
export type DividerChoice = DividerStyle | "auto";
export type AccentSource = "crisp" | "obsidian" | "custom";
export type HeadingStyle = "editorial" | "clean" | "marker";
export type QuoteStyle = "glass-edge" | "edge" | "minimal";
export type ImageFrame = "none" | "subtle" | "glass";
export type AttachmentStyle = "compact" | "soft";

export interface CrispCraftSettings {
  schemaVersion: 2;
  enabled: boolean;
  page: { preset: CraftPreset; compactProperties: boolean; hideRepeatedTitle: boolean };
  intensity: VisualIntensity;
  divider: {
    enabled: boolean;
    defaultStyle: DividerChoice;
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
  schemaVersion: 2,
  enabled: true,
  // Obsidian cannot tell a new install from an old one whose settings were never
  // changed, so an update must not restyle notes by itself.
  page: { preset: "none", compactProperties: true, hideRepeatedTitle: true },
  intensity: "balanced",
  divider: {
    enabled: true,
    defaultStyle: "auto",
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

// Version 1 stored "wave" for everyone who never picked a divider, so it cannot count
// as a choice that overrides the page style. Any other stored style was picked.
function storedDividerStyle(data: DataRecord, divider: DataRecord): unknown {
  const current = typeof data.schemaVersion === "number" && data.schemaVersion >= 2;
  return !current && divider.defaultStyle === "wave" ? "auto" : divider.defaultStyle;
}

export function resolveDividerStyle(choice: DividerChoice): DividerStyle {
  return choice === "auto" ? "wave" : choice;
}

export function normalizeSettings(raw: unknown): CrispCraftSettings {
  const data = asRecord(raw);
  const page = asRecord(data.page);
  const divider = asRecord(data.divider);
  const heading = asRecord(data.heading);
  const quote = asRecord(data.quote);
  const image = asRecord(data.image);
  const attachment = asRecord(data.attachment);
  const table = asRecord(data.table);

  return {
    schemaVersion: 2,
    enabled: booleanOr(data.enabled, DEFAULT_SETTINGS.enabled),
    page: {
      preset: enumOr(
        page.preset,
        ["none", "journal", "cards", "notebook"],
        DEFAULT_SETTINGS.page.preset,
      ),
      compactProperties: booleanOr(
        page.compactProperties,
        DEFAULT_SETTINGS.page.compactProperties,
      ),
      hideRepeatedTitle: booleanOr(
        page.hideRepeatedTitle,
        DEFAULT_SETTINGS.page.hideRepeatedTitle,
      ),
    },
    intensity: enumOr(
      data.intensity,
      ["subtle", "balanced", "rich"],
      DEFAULT_SETTINGS.intensity,
    ),
    divider: {
      enabled: booleanOr(divider.enabled, DEFAULT_SETTINGS.divider.enabled),
      defaultStyle: enumOr(
        storedDividerStyle(data, divider),
        ["auto", "wave", "minimal", "dots", "brush", "tape", "glass"],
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

type SettingField = { key: string; name: string; desc?: string } & (
  | { type: "toggle" }
  | { type: "color" }
  | { type: "dropdown"; options: Record<string, string> }
);

interface SettingFieldGroup {
  heading: string;
  fields: SettingField[];
}

const ACCENT_SOURCE_KEY = "divider.accentSource";
const CUSTOM_ACCENT_KEY = "divider.customAccent";
const BRAND_NAME = "Crisp Craft";

function renderBrandHeader(setting: Setting): void {
  setting
    .setName(BRAND_NAME)
    .setDesc(t("让笔记好看，也好读", "Make notes look good and read well"))
    .settingEl.classList.add("crisp-craft-settings-header");
}

function settingGroups(): SettingFieldGroup[] {
  return [
    {
      heading: t("全局", "Global"),
      fields: [
        { key: "enabled", type: "toggle", name: t("启用 Crisp Craft", "Enable Crisp Craft") },
        {
          key: "intensity",
          type: "dropdown",
          name: t("视觉强度", "Visual intensity"),
          options: {
            subtle: t("轻柔", "Subtle"),
            balanced: t("均衡", "Balanced"),
            rich: t("浓郁", "Rich"),
          },
        },
        {
          key: ACCENT_SOURCE_KEY,
          type: "dropdown",
          name: t("强调色来源", "Accent color source"),
          options: { crisp: "Crisp", obsidian: "Obsidian", custom: t("自定义", "Custom") },
        },
        { key: CUSTOM_ACCENT_KEY, type: "color", name: t("自定义强调色", "Custom accent color") },
      ],
    },
    {
      heading: t("整套样式", "Page style"),
      fields: [
        {
          key: "page.preset",
          type: "dropdown",
          name: t("样式", "Style"),
          desc: t(
            "选一套后，除分隔线外，下面各部件的样式选项不再生效，开关仍然有效。单篇笔记可以用 craft 属性指定：期刊、卡片、手帐或无。",
            "A page style replaces the component styles below, except dividers; their switches still apply. A note can pick its own with the craft property: journal, cards, notebook or none.",
          ),
          options: {
            none: t("不使用", "None"),
            cards: t("卡片（日常笔记）", "Cards (everyday notes)"),
            journal: t("期刊（长文）", "Journal (long reads)"),
            notebook: t("手帐（日记）", "Notebook (diary)"),
          },
        },
        {
          key: "page.compactProperties",
          type: "toggle",
          name: t("属性收成一行", "Compact properties"),
          desc: t("需要添加或删除属性时先关闭。", "Turn off to add or remove properties."),
        },
        {
          key: "page.hideRepeatedTitle",
          type: "toggle",
          name: t("隐藏和笔记名相同的大标题", "Hide a heading that repeats the note name"),
        },
      ],
    },
    {
      heading: t("分隔线", "Dividers"),
      fields: [
        { key: "divider.enabled", type: "toggle", name: t("启用分隔线", "Enable dividers") },
        {
          key: "divider.defaultStyle",
          type: "dropdown",
          name: t("默认样式", "Default style"),
          desc: t(
            "自动：跟随整套样式，没有使用整套样式时为波纹。",
            "Automatic follows the page style, or uses Wave without one.",
          ),
          options: {
            auto: t("自动", "Automatic"),
            wave: t("波纹", "Wave"),
            minimal: t("极简", "Minimal"),
            dots: t("圆点", "Dots"),
            brush: t("笔刷", "Brush"),
            tape: t("胶带", "Tape"),
            glass: t("玻璃", "Glass"),
          },
        },
      ],
    },
    {
      heading: t("标题", "Headings"),
      fields: [
        { key: "heading.enabled", type: "toggle", name: t("启用标题修饰", "Enable heading styling") },
        {
          key: "heading.style",
          type: "dropdown",
          name: t("标题样式", "Heading style"),
          options: {
            editorial: t("编辑风", "Editorial"),
            clean: t("简洁", "Clean"),
            marker: t("标记", "Marker"),
          },
        },
      ],
    },
    {
      heading: t("引用 / Callout", "Quotes / callouts"),
      fields: [
        { key: "quote.enabled", type: "toggle", name: t("启用引用 / Callout", "Enable quotes / callouts") },
        {
          key: "quote.style",
          type: "dropdown",
          name: t("引用 / Callout 样式", "Quote / callout style"),
          options: {
            "glass-edge": t("玻璃边", "Glass edge"),
            edge: t("边线", "Edge"),
            minimal: t("极简", "Minimal"),
          },
        },
      ],
    },
    {
      heading: t("图片", "Images"),
      fields: [
        { key: "image.enabled", type: "toggle", name: t("启用图片修饰", "Enable image styling") },
        { key: "image.rounded", type: "toggle", name: t("圆角", "Rounded corners") },
        {
          key: "image.frame",
          type: "dropdown",
          name: t("图片边框", "Image frame"),
          options: {
            none: t("无", "None"),
            subtle: t("细腻", "Subtle"),
            glass: t("玻璃", "Glass"),
          },
        },
      ],
    },
    {
      heading: t("附件", "Attachments"),
      fields: [
        { key: "attachment.enabled", type: "toggle", name: t("启用附件卡片", "Enable attachment cards") },
        {
          key: "attachment.style",
          type: "dropdown",
          name: t("附件卡片样式", "Attachment card style"),
          options: { compact: t("紧凑", "Compact"), soft: t("柔和", "Soft") },
        },
      ],
    },
    {
      heading: t("表格", "Tables"),
      fields: [{ key: "table.enabled", type: "toggle", name: t("增强表格样式", "Enhance table styling") }],
    },
  ];
}

export class CrispCraftSettingTab extends PluginSettingTab {
  private readonly plugin: CrispCraftSettingsHost;
  private customAccentSetting: Setting | null = null;

  constructor(app: App, plugin: CrispCraftSettingsHost) {
    super(app, plugin);
    this.plugin = plugin;
  }

  private usesCustomAccent(): boolean {
    return this.plugin.settings.divider.accentSource === "custom";
  }

  // Obsidian 1.13+ renders and indexes these definitions instead of calling display().
  getSettingDefinitions(): SettingDefinitionItem[] {
    return [
      {
        name: BRAND_NAME,
        searchable: false,
        render: renderBrandHeader,
      },
      ...settingGroups().map(({ heading, fields }): SettingDefinitionItem => ({
        type: "group",
        heading,
        items: fields.map((field) => ({
          name: field.name,
          desc: field.desc,
          visible: field.key === CUSTOM_ACCENT_KEY ? () => this.usesCustomAccent() : true,
          control:
            field.type === "dropdown"
              ? { type: field.type, key: field.key, options: field.options }
              : { type: field.type, key: field.key },
        })),
      })),
    ];
  }

  // Keys are "field" or "group.field".
  getControlValue(key: string): unknown {
    return key.split(".").reduce<unknown>((value, part) => asRecord(value)[part], this.plugin.settings);
  }

  async setControlValue(key: string, value: unknown): Promise<void> {
    const path = key.split(".");
    const field = path.pop();
    if (!field) return;
    const target = path.reduce<DataRecord>(
      (record, part) => asRecord(record[part]),
      asRecord(this.plugin.settings),
    );
    target[field] = value;
    await this.plugin.saveSettings();
  }

  // Obsidian before 1.13.
  display(): void {
    this.containerEl.replaceChildren();
    this.customAccentSetting = null;
    renderBrandHeader(new Setting(this.containerEl));

    for (const { heading, fields } of settingGroups()) {
      new Setting(this.containerEl).setName(heading).setHeading();
      for (const field of fields) this.displayField(field);
    }
    this.updateCustomAccentVisibility();
  }

  private displayField(field: SettingField): void {
    const setting = new Setting(this.containerEl).setName(field.name);
    if (field.desc) setting.setDesc(field.desc);
    const value = this.getControlValue(field.key);
    const save = async (next: unknown): Promise<void> => {
      await this.setControlValue(field.key, next);
      if (field.key === ACCENT_SOURCE_KEY) this.updateCustomAccentVisibility();
    };

    if (field.type === "toggle") {
      setting.addToggle((toggle) => toggle.setValue(Boolean(value)).onChange(save));
    } else if (field.type === "color") {
      setting.addColorPicker((picker) => picker.setValue(String(value)).onChange(save));
    } else {
      setting.addDropdown((dropdown) => {
        for (const [option, label] of Object.entries(field.options)) dropdown.addOption(option, label);
        dropdown.setValue(String(value)).onChange(save);
      });
    }
    if (field.key === CUSTOM_ACCENT_KEY) this.customAccentSetting = setting;
  }

  private updateCustomAccentVisibility(): void {
    if (!this.customAccentSetting) return;

    const visible = this.usesCustomAccent();
    this.customAccentSetting.setDisabled(!visible);
    this.customAccentSetting.settingEl.hidden = !visible;
  }
}
