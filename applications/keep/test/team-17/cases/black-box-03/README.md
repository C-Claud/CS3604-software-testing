# black-box-03：归档后进入 Archived 仍残留笔记调色盘

| 项目 | 内容 |
| --- | --- |
| 测试编号 | black-box-03 |
| 测试类型 | 黑盒：基于需求的 UI 状态迁移与导航测试 |
| 应用 | Keep（`applications/keep`） |
| 需求 ID | REQ-2.6、REQ-2.7、REQ-1.1 |
| 自动化脚本 | [repro.spec.ts](repro.spec.ts) |
| 实测结果 | 对当前实现运行 1 次，失败；`Archived` 视图中 `Background color` 调色盘数量为 1（期望 0） |
| 影响范围 | 跨视图的瞬时 UI 状态泄漏；不修改笔记内容或持久化数据，刷新页面后该调色盘消失 |

## 1. 测试方法与设计依据

采用黑盒方法，只通过界面可见操作建立状态并观察结果，不读取应用内部变量作为判据。

选择的状态迁移组合：

1. 在 Notes 视图创建一条普通活动笔记，打开它的 `Background color {title}` 调色盘（此时调色盘可见，作为对照）。
2. **在调色盘仍打开时**点击该笔记的 `Archive {title}`，把笔记移入归档。
3. 点击侧栏 `Archived`，进入归档列表。

输入组合只有一条，但关键点在于「打开调色盘」与「归档」之间的顺序：只有把调色盘保持为打开状态再归档，才能观察到它是否跨越视图残留。测试中的笔记标题带本模块专属后缀 `[a17-02-<runId>]`，用于隔离重复运行。

预期：调色盘是 Notes 视图中某条笔记的瞬时动作弹层，笔记离开 Notes 后不再存在对应动作；进入 `Archived` 后只应看到归档笔记本身及其 `Unarchive {title}` 动作，不应残留 `Background color` 调色盘。

实际（目标实现）：`Archived` 视图仍渲染该调色盘（`Background color` group，含 `Light green` / `Default` 两个色块），与预期不一致。

说明：本用例按黑盒设计。为便于评审定位，在 [第 7 节](#7-源码观察辅助定位不构成判定依据) 附上源码观察，但测试断言只依赖可观察的 UI 行为。

## 2. 需求依据

来源：[requirements/requirements.yaml](../../../../requirements/requirements.yaml)。

### REQ-2.6 — Archive notes and restore them to active Notes

逐字引用：

> Clicking "Archive {title}"(role=button) moves the selected active note out of Notes into "Archived notes"(role=region) and displays "Note archived"(role=status) with "Undo"(role=button). ... Clicking "Archived"(role=button) displays archived notes separately from active notes; "Unarchive {title}"(role=button) returns the chosen note to Notes.

归档视图的内容是已归档笔记及其归档相关动作。调色盘属于 Notes 视图中活动笔记的动作，不是归档笔记应显示的控件。

### REQ-2.7 — Apply note background colors

逐字引用：

> Clicking "Background color {title}"(role=button) on an existing note, or "Background color"(role=button) in Note editor, opens a palette where "Light green"(role=button) applies a visibly light-green background to the note itself.

该需求描述的是对笔记执行颜色操作时的调色盘。笔记已被归档、且用户已离开 Notes 后，这个为“现有活动笔记”打开的调色盘不应继续悬停在另一个视图上。

### REQ-1.1 — Open and navigate the personal workspace

逐字引用：

> Sidebar navigation actions expose current state when selected.

切到 `Archived` 后，界面应处于归档视图的干净状态；上一个视图遗留的弹出控件与“当前状态”不一致。

## 3. 与已有测试的区别

已阅读且未修改 baseline：

| baseline 用例 | 已覆盖内容 | 本测试新增的可观察行为 |
| --- | --- | --- |
| `REQ-2.6: Archive a note into its separate list` | 归档后进入 Archived、Undo、reload | 归档前**打开调色盘**，再归档并切换 Archived，检查弹层是否跨视图残留 |
| `REQ-2.6: Unarchive the selected note` | 在 Archived 中取消归档指定笔记 | 不涉及调色盘 |
| `REQ-2.7: Color an existing note` | 在 Notes 中打开调色盘、选择 Light green、reload 后持久化 | 不归档、不切换视图，无法发现跨视图状态泄漏 |
| `REQ-2.7: Create a colored note` | 创建带颜色的笔记并 reload | 不涉及归档与导航 |

本测试是**跨功能组合**（REQ-2.7 调色盘 + REQ-2.6 归档 + REQ-1.1 导航），与既有单功能用例的输入和结果都不同；团队另一个用例 white-box-01 针对搜索高亮，与本缺陷无关。

## 4. 前置条件与复现步骤

前置条件：

- Node.js 18+（实测 v24.21.0）。
- 能运行仓库自带的 Playwright 环境（`tools/whitebox-demo`，安装见 `tools/whitebox-demo/DEPLOYMENT.md`）。
- 应用数据隔离由白盒 runner 提供；手工复现时可使用全新的 Keep 实例。

手工复现：

1. 打开 Keep，点击 `Take a note`，创建标题 `AA`、内容任意的笔记，点击 `Close`。
2. 鼠标移到该笔记上，点击 `Background color AA`，确认出现两个圆形色块的调色盘。
3. **保持调色盘打开**，点击该笔记的 `Archive AA`。
4. 点击侧栏 `Archived`。
5. 观察归档笔记卡片上是否仍显示 `Background color` 调色盘。

自动化复现：见第 6 节命令。脚本用带后缀的标题完成同一流程。

## 5. 预期行为与实际行为

| 步骤 | 预期 | 实际（目标实现） |
| --- | --- | --- |
| Notes 中打开调色盘 | 调色盘可见 | 调色盘可见（对照通过） |
| 归档后仍在 Notes | 笔记消失，调色盘随之不再显示 | 笔记消失，调色盘不显示（对照通过） |
| 进入 Archived | 归档笔记可见，带 `Unarchive {title}`；**没有** `Background color` 调色盘 | 归档笔记可见，但 `Background color` 调色盘仍然显示 |

自动化断言：`Archived` 视图中 `getByRole('group', { name: 'Background color' })` 的数量应为 `0`，实际为 `1`。

## 6. 证据与运行方式

在**仓库根目录**运行（先按需 `node tools/whitebox-demo/cli.mjs list --app keep` 确认用例 ID）：

```sh
node tools/whitebox-demo/cli.mjs run --app keep --source frontend/app.js --test 74581221dbe0
```

当前实现预期输出：

```text
74581221dbe0: failed; coverage=collected
Result: completed-with-failures
```

证据文件（均在本模块 `assets/`）：

- `01-notes-palette-open.png`：Notes 视图中调色盘已打开（本地复现，标题 `AA`）。
- `02-archived-palette-still-open.png`：归档并切到 Archived 后调色盘仍在（本地复现，标题 `AA`）。
- `03-automated-failure.png`：白盒 runner 隔离实例中自动化用例失败时的截图（标题带 `[a17-02-…]` 后缀）。
- `execution.txt`：上述命令的环境、结果与失败断言摘要。

`01`、`02` 为本地手工复现截图，标题与用户报告中的 `AA` 一致；`03` 为自动化隔离运行截图，两者输入相同但数据后缀不同，不混称为同一张证据。

## 7. 源码观察（辅助定位，不构成判定依据）

以下仅用于帮助评审理解根因，测试本身按黑盒判定：

- `applications/keep/frontend/app.js` 的 `archiveNote()`（第 554–566 行）把 `archived` 置为 `true` 并重新渲染，但没有清除瞬时状态 `ui.openColorNoteId`。
- `setRoute()`（第 469–474 行）切换视图时也没有清除该状态。
- `renderNoteCard()`（第 327 行）按 `ui.openColorNoteId === n.id` 渲染调色盘，未区分当前是否为 `Archived` 视图；`renderArchivedView()`（第 256–267 行）因此会把仍被标记为“打开”的调色盘画到归档卡片上。

无论参考实现选择在归档/导航时清除状态，还是在渲染时限制调色盘只出现在 Notes，用户可观察的正确结果都是：进入 `Archived` 后不再显示该调色盘。本用例只断言这一可观察结果。
