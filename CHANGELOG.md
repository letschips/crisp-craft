# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.6.2] - 2026-12-31

### Changed
- 重画卡片自带的分隔线：三张并排的圆角小卡，中间深、两边浅。

## [0.6.1] - 2026-12-31

### Changed
- 重画期刊和手帐自带的分隔线：期刊是中间略粗、两端收尖的细线，手帐是一笔带圈的手绘线。

## [0.6.0] - 2026-12-31

### Changed
- 重画六种分隔线：波纹、极简、圆点、笔刷、胶带、玻璃，大小跟随正文字号；已有笔记里的写法不变。
- 使用整套样式时，分隔线也可以单独选样式；选「自动」则跟随整套样式。
- 整套样式的三个选项写明适用场景：卡片（日常笔记）、期刊（长文）、手帐（日记）。

## [0.5.0] - 2026-12-31

### Added
- 新增「整套样式」：卡片、期刊、手帐，选一个就换掉整篇笔记的样子；默认不使用，现有外观不变。
- 整套样式会一起处理标题区、属性、代码块、列表、高亮、链接和脚注；属性可以收成一行，和笔记名相同的大标题只显示一次。
- 单篇笔记可以用 `craft` 属性指定样式，如 `craft: 手帐`。

### Fixed
- 脚注上方不再同时出现细线和装饰分隔线。
- 主题开启表头吸顶时，表头能正常停在顶部。

## [0.4.2] - 2026-12-26

### Changed
- 设置项可以在 Obsidian 的设置搜索里找到，设置页改用 Obsidian 原生分组样式（1.13 及以上）。
- 样式表不再使用 `!important` 和 `:has()`，阅读视图的外观不变。

## [0.4.1] - 2026-12-26

### Changed
- 按 Obsidian 官方目录的审核规则整理代码和插件描述，功能和样式不变。
- README 的设置说明改为英文界面的实际文字。

## [0.4.0] - 2026-12-22

### Fixed
- 自己写了标题的分割线 callout（如 `> [!divider|wave] 第二章`）不再把标题文字藏掉，按普通 callout 显示。
- 主题设为表格撑满行宽时，窄表格的内容跟着外框一起铺开，不再空出半截。
- 深色主题下引用边线、附件图标和类型标签、标题标记更清楚。
- 附件名较长时，图标和类型标签不再单独掉到一行。
- 图片边框设为「无」时，「圆角」开关生效。

### Changed
- 外链图片也套用图片边框和圆角；带链接的徽章和小图标不变。
- 附件卡片增加悬停和键盘聚焦反馈。
- 「强调色来源」移到「全局」，它本来就作用于所有组件；命令名跟随界面语言。

## [0.3.1] - 2026-12-14

### Fixed
- 修复阅读页移至弹出窗口后样式失效，以及关闭插件后样式残留的问题。

## [0.3.0] - 2026-12-03

### Added
- 繁体中文界面。Obsidian 设为繁體中文时自动显示。

## [0.2.0] - 2026-12-02

### Added
- 英文界面。Obsidian 设为中文以外的语言时，插件自动显示英文。

## [0.1.7] - 2026-11-03

### Changed
- 重画六种分割线：波纹、圆点、笔刷、胶带改为居中的单个装饰，不再有平铺接缝；极简改为细线，玻璃改为细线上的小胶囊；深色主题下更清楚。

## [0.1.6] - 2026-11-02

### Changed
- 优化布局

## [0.1.5] - 2026-10-14

### Fixed
- 三种引用样式接管外观时隐藏 Still、Baseline 等主题的内侧引用竖线，避免与 Craft 边框重复；关闭引用样式后恢复主题装饰，callout 与编辑模式保持原有行为。

## [0.1.4] - 2026-10-14

### Fixed
- 嵌套在引用或 callout 开头、结尾的 callout 和引用，不再在容器内边距之外再叠一层外边距（原来折叠的内层 callout 下方会多出约 1 行空白），三种引用样式都适用。
- 间距和附件标签尺寸改为跟随正文字号：原来用 `rem`，弹出窗口里根字号是 15px、正文仍是设置的字号，间距会整体偏小；iOS 上根字号还会随系统字号变化。主窗口里的数值不变。

## [0.1.3] - 2026-10-05

### Fixed
- 解决 bug：修复在阅读视图中滚动时，由于 Craft 玻璃组件（分割线、引用块、附件与图片框）的 `backdrop-filter` 导致的界面模糊、撕裂与拖拽渲染残留问题（Compositor Guard 全窗口模式生效）。

## [0.1.2] - 2026-09-30

### Fixed
- `data.json` 损坏无法读取时（例如同步冲突或写入中断），先备份为 `data.json.unreadable-<时间>` 再恢复默认设置，避免设置被静默覆盖；无法备份时本次运行不保存设置。

## [0.1.1] - 2026-09-30

First public release on GitHub, under the MIT License. Free to use, no activation code.

### Fixed
- Divider callouts and attachment chips now decorate when a note is first opened: Obsidian post-processes sections before attaching them, so decoration no longer waits for the Reading View root.
- Glass edge keeps the theme's callout type colours (warning, danger, tip…) instead of repainting every callout with the Craft accent.
- Table headers stay continuous when the theme rounds each cell; tighter cell padding stops short CJK cells in wide tables from breaking one glyph per line.
- Theme table minimum widths are reset so compact tables no longer sit in an empty full-width frame.
- Removing divider decoration restores the callout's original accessibility attributes; stale divider and attachment decoration is cleared after rendered elements change type, including inside editor embeds.

### Changed
- Settings changes update open Reading Views in place without rebuilding the note. Loading the plugin (including each Obsidian start) rerenders open Reading Views once so cached sections can be refreshed later.
- Tab switches and layout changes only sync root state instead of rescanning every open note; unchanged decoration causes no DOM writes.
- Pending frame callbacks are cancelled on unload, using each section's owning window.
- The translucent-window blur workaround is limited to active Craft glass surfaces.
- The settings panel is localised to Chinese. Dropdown option values are unchanged, so existing `data.json` files keep working.

## [0.1.0] - 2026-09-15

### Added
- Reading View-only styling framework (`.markdown-reading-view.crisp-craft-enabled`).
- Six divider presets (`wave`, `minimal`, `dots`, `brush`, `tape`, `glass`) with support for standard `---` and callout syntax `> [!divider|<style>]`.
- Heading presets (`editorial`, `clean`, `marker`) with subtle hierarchy markers and font-family preservation.
- Quote and callout styling presets (`glass-edge`, `edge`, `minimal`) while preserving native callout icons and collapse behavior.
- Image frames (`none`, `subtle`, `glass`) and configurable corner rounding while preserving user-defined dimensions.
- Local attachment cards (`compact`, `soft`) for documents, archives, audio, and video without hijacking native Obsidian link navigation.
- Enhanced transparent table styling with soft borders, gentle header tint, and mobile-safe horizontal scrolling.
- Crisp/Obsidian token fallback system (`--cs-accent-primary` -> native Obsidian tokens -> literal fallbacks) with visual intensity presets (`subtle`, `balanced`, `rich`).
- Compact settings panel with live update of open Reading View leaves without restarting Obsidian.
- Toggle command: `Crisp Craft: Toggle Reading View enhancement`.
