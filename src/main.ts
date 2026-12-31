import { MarkdownView, Notice, Plugin } from "obsidian";
import { preserveUnreadableData } from "./data-safety";
import { t } from "./i18n";
import {
  CrispCraftSettingTab,
  DEFAULT_SETTINGS,
  normalizeSettings,
  type CrispCraftSettings,
} from "./settings";
import { clearAttachmentDecorations } from "./attachment";
import { clearArticleMarks, renameTitleSections } from "./article";
import { clearDividerDecorations } from "./divider";
import { findNotePreset, setNotePresetLookup } from "./preset";
import {
  cancelPendingSections,
  processRenderedSection,
  refreshProcessedSections,
  trackRenderedSection,
} from "./post-process";
import {
  applyAllRootStates,
  clearRootState,
  refreshAllReadingRoots,
} from "./root-state";

export default class CrispCraftPlugin extends Plugin {

  private dataWriteBlocked = false;
  private unloaded = false;

  // Never overwrite a data.json that could not be read and could not be backed up either.
  async saveData(data: unknown): Promise<void> {
    if (this.dataWriteBlocked) return;
    await super.saveData(data);
  }

  // loadData() yields undefined when data.json exists but cannot be read; keep a copy before defaults take over.
  private async protectUnreadableData(raw: unknown): Promise<void> {
    if (raw !== undefined) return;
    const result = await preserveUnreadableData(this.app.vault.adapter, `${this.manifest.dir}/data.json`);
    if (result.state === "preserved") {
      const backupName = result.backupPath.split("/").pop();
      new Notice(
        t(
          `Crisp Craft 的设置文件无法读取，已备份为 ${backupName} 并恢复默认设置。`,
          `Crisp Craft: settings file could not be read. Backed up as ${backupName} and restored defaults.`,
        ),
        12000,
      );
    } else if (result.state === "failed") {
      this.dataWriteBlocked = true;
      console.error("Crisp Craft could not back up unreadable data.json", result.error);
      new Notice(
        t(
          "Crisp Craft 的设置文件无法读取，也无法备份。为保护原文件，本次运行不会保存设置。",
          "Crisp Craft: settings file could not be read or backed up. To protect the original file, settings won't be saved this session.",
        ),
        0,
      );
    }
  }
  settings: CrispCraftSettings = normalizeSettings(DEFAULT_SETTINGS);

  async onload(): Promise<void> {
    this.unloaded = false;
    const raw: unknown = await this.loadData();
    if (this.unloaded) return;
    await this.protectUnreadableData(raw);
    if (this.unloaded) return;
    this.settings = normalizeSettings(raw ?? {});

    setNotePresetLookup((root) => findNotePreset(this.app, root));
    this.registerMarkdownPostProcessor((el, ctx) => {
      trackRenderedSection(el, ctx);
      processRenderedSection(el, this.settings);
    });

    const refreshRoots = (): void => {
      applyAllRootStates(this.app, this.settings);
    };
    this.registerEvent(this.app.workspace.on("layout-change", refreshRoots));
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", refreshRoots),
    );
    // A note's own page style lives in its properties.
    this.registerEvent(this.app.workspace.on("file-open", refreshRoots));
    this.registerEvent(this.app.metadataCache.on("changed", (file) => {
      const isOpen = this.app.workspace.getLeavesOfType("markdown").some(
        ({ view }) => view instanceof MarkdownView && view.file === file,
      );
      if (isOpen) refreshRoots();
    }));
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => renameTitleSections(oldPath, file.path)),
    );
    this.addSettingTab(new CrispCraftSettingTab(this.app, this));
    this.addCommand({
      id: "toggle-reading-view-enhancement",
      name: t("开启 / 关闭阅读视图增强", "Toggle Reading View enhancement"),
      callback: async () => {
        this.settings.enabled = !this.settings.enabled;
        await this.saveSettings();
      },
    });
    // Clear markers left by an older build, including mounted editor embeds.
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      if (leaf.view instanceof MarkdownView) {
        clearAttachmentDecorations(leaf.view.containerEl);
        clearDividerDecorations(leaf.view.containerEl);
        // Prime section lifetimes for the renderer cache inherited on reload.
        if (leaf.view.getMode() === "preview") leaf.view.previewMode.rerender(true);
      }
    }
    // Notes already open before the plugin loaded have undecorated sections.
    refreshAllReadingRoots(this.app, this.settings);
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    if (!this.unloaded) this.refreshReadingViews();
  }

  protected refreshReadingViews(): void {
    refreshProcessedSections(this.settings);
    refreshAllReadingRoots(this.app, this.settings);
  }

  onunload(): void {
    this.unloaded = true;
    cancelPendingSections();
    setNotePresetLookup(null);
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const view = leaf.view;
      if (!(view instanceof MarkdownView)) continue;

      const containerEl = view.containerEl;
      if (!containerEl) continue;
      clearAttachmentDecorations(containerEl);
      clearDividerDecorations(containerEl);
      clearArticleMarks(containerEl);

      for (const root of containerEl.querySelectorAll<HTMLElement>(
        ".markdown-reading-view",
      )) {
        clearRootState(root);
      }
    }
  }
}
