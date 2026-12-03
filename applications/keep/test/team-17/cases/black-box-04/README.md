# black-box-04：归档后进入 Archived 仍残留笔记 More options 菜单

| 项目 | 内容 |
| --- | --- |
| 测试编号 | black-box-04 |
| 测试类型 | 黑盒：基于需求的 UI 状态迁移与导航测试 |
| 应用 | Keep（`applications/keep`） |
| 需求 ID | REQ-2.6、REQ-2.4、REQ-2.8、REQ-1.1 |
| 自动化脚本 | [repro.spec.ts](repro.spec.ts) |
| 实测结果 | 对当前实现运行 1 次，失败；`Archived` 视图中该笔记的 `menu` 数量为 1（期望 0） |
| 影响范围 | 跨视图的瞬时动作菜单泄漏；不修改笔记内容或持久化数据，刷新页面后菜单消失 |

## 1. 测试方法与设计依据

采用黑盒方法，只通过界面可见操作建立状态并观察结果。

选择的状态迁移组合：

1. 在 Notes 视图创建一条普通活动笔记。
2. 打开该笔记的 `More options {title}` 菜单，确认 `Delete Note`、`Change labels` 两个 `menuitem` 可见（作为对照）。
3. **在菜单仍打开时**点击该笔记的 `Archive {title}`，把笔记移入归档。
4. 点击侧栏 `Archived`，进入归档列表。

预期：`More options` 菜单是 Notes 视图中某条笔记的瞬时动作弹层；笔记离开 Notes 后不再存在该笔记区域，菜单也不应继续显示。进入 `Archived` 后只应看到归档笔记及其 `Unarchive {title}` 动作。

实际（目标实现）：`Archived` 视图的归档笔记上仍渲染该 `menu`，并保留 `Delete Note` 与 `Change labels` 两个 `menuitem`。

说明：本用例与 [black-box-03](../black-box-03/README.md) 是同一类“切换视图后瞬时 UI 状态未清理”的现象，但操作控件、可访问角色和暴露的动作不同：

| 对比项 | black-box-03 | black-box-04 |
| --- | --- | --- |
| 触发的控件 | `Background color {title}` | `More options {title}` |
| 泄漏内容 | `role=group` 调色盘（`Light green` / `Default`） | `role=menu` 动作菜单（`Delete Note` / `Change labels`） |
| 用户影响 | 归档页出现颜色选择器 | 归档页出现删除/改标签菜单 |

两者是否为同一根因由评审判断；本模块按要求作为独立输入与独立可观察结果记录，不把一个菜单问题说成调色盘问题。

## 2. 需求依据

来源：[requirements/requirements.yaml](../../../../requirements/requirements.yaml)。

### REQ-2.6 — Archive notes and restore them to active Notes

逐字引用：

> Clicking "Archive {title}"(role=button) moves the selected active note out of Notes into "Archived notes"(role=region) and displays "Note archived"(role=status) with "Undo"(role=button). ... Clicking "Archived"(role=button) displays archived notes separately from active notes; "Unarchive {title}"(role=button) returns the chosen note to Notes.

归档视图的内容是已归档笔记及其归档相关动作。`More options` 菜单里的 `Delete Note` 与 `Change labels` 是 Notes 视图中活动笔记的动作，不是归档笔记应显示的菜单。

### REQ-2.4 — Delete notes and recover through notification Undo

逐字引用：

> Users reveal a note's actions by hovering if necessary, then click "More options {title}"(role=button) and choose "Delete Note"(role=menuitem).

该需求把 `More options` 与 `Delete Note` 绑定为笔记在活动列表中的动作。归档后笔记已离开活动列表，用户也没有再次打开该菜单，菜单不应自行残留。

### REQ-2.8 — Assign and remove note labels

逐字引用：

> Users open a note's More options menu and choose "Change labels"(role=menuitem), or click "Change labels"(role=button) in Note editor, to open "Note labels"(role=dialog).

`Change labels` 同样来自笔记的 `More options` 菜单；归档视图残留该菜单会让用户误以为可以直接对归档笔记执行改标签。

### REQ-1.1 — Open and navigate the personal workspace

逐字引用：

> Sidebar navigation actions expose current state when selected.

切到 `Archived` 后，界面应处于归档视图的干净状态；上一个视图遗留的动作菜单与“当前状态”不一致。

## 3. 与已有测试的区别

已阅读且未修改 baseline：

| baseline 用例 | 已覆盖内容 | 本测试新增的可观察行为 |
| --- | --- | --- |
| `REQ-2.4: Move a deleted note to Trash` | 打开 More options → Delete Note | 不归档、不切换视图 |
| `REQ-2.8: Assign multiple labels and filter by either` | 打开 More options → Change labels | 不归档，停留在 Notes |
| `REQ-2.6: Archive a note into its separate list` | 用 Archive 按钮归档并进入 Archived | 归档前不打开 More options |
| `REQ-2.6: Unarchive the selected note` | 在 Archived 中取消归档 | 不涉及 More options |

本测试是跨功能组合（REQ-2.4/2.8 的 `More options` 菜单 + REQ-2.6 归档 + REQ-1.1 导航）；没有任何 baseline 用例在“菜单打开”状态下归档并切换视图。

与团队用例的区别：black-box-03 打开的是 `Background color` 调色盘；本用例打开的是 `More options` 动作菜单，断言的角色是 `menu`/`menuitem`，不涉及颜色控件。white-box-01 针对搜索高亮，与本缺陷无关。

## 4. 前置条件与复现步骤

前置条件：

- Node.js 18+（实测 v24.21.0）。
- 能运行仓库自带的 Playwright 环境（`tools/whitebox-demo`，安装见 `tools/whitebox-demo/DEPLOYMENT.md`）。
- 应用数据隔离由白盒 runner 提供；手工复现时可使用全新的 Keep 实例。

手工复现：

1. 打开 Keep，点击 `Take a note`，创建标题 `MM`、内容任意的笔记，点击 `Close`。
2. 鼠标移到该笔记上，点击 `More options MM`，确认出现 `Delete Note`、`Change labels` 菜单。
3. **保持菜单打开**，点击该笔记的 `Archive MM`。
4. 点击侧栏 `Archived`。
5. 观察归档笔记卡片上是否仍显示 `Delete Note` / `Change labels` 菜单。

自动化复现：脚本用带后缀的标题完成同一流程，见第 6 节命令。

## 5. 预期行为与实际行为

| 步骤 | 预期 | 实际（目标实现） |
| --- | --- | --- |
| Notes 中打开 More options | 菜单可见，含 `Delete Note` / `Change labels` | 可见（对照通过） |
| 归档后仍在 Notes | 笔记消失，菜单随之不再显示 | 笔记消失，菜单不显示（对照通过） |
| 进入 Archived | 归档笔记可见，带 `Unarchive {title}`；**没有** More options 菜单 | 归档笔记可见，但 `Delete Note` / `Change labels` 菜单仍然显示 |

自动化断言：`Archived notes` 区域中该笔记的 `getByRole('menu')` 数量应为 `0`，实际为 `1`。

## 6. 证据与运行方式

在**仓库根目录**运行（先按需 `node tools/whitebox-demo/cli.mjs list --app keep` 确认用例 ID；文件或标题变化后 ID 会变）：

```sh
node tools/whitebox-demo/cli.mjs run --app keep --source frontend/app.js --test a3d8b5ee6e57
```

当前实现预期输出：

```text
a3d8b5ee6e57: failed; coverage=collected
Result: completed-with-failures
```

证据文件（均在本模块 `assets/`）：

- `01-notes-menu-open.png`：Notes 视图中 `More options` 菜单已打开（本地复现，标题 `MM`）。
- `02-archived-menu-still-open.png`：归档并切到 Archived 后菜单仍在（本地复现，标题 `MM`）。
- `03-automated-failure.png`：白盒 runner 隔离实例中自动化用例失败时的截图（标题带 `[a17-03-…]` 后缀）。
- `execution.txt`：上述命令的环境、结果与失败断言摘要。

`01`、`02` 为本地手工复现截图，`03` 为自动化隔离运行截图；输入相同但数据后缀不同。

## 7. 源码观察（辅助定位，不构成判定依据）

以下仅用于帮助评审理解根因，测试本身按黑盒判定：

- `applications/keep/frontend/app.js` 的 `archiveNote()`（第 554–566 行）把 `archived` 置为 `true` 并重新渲染，但没有清除瞬时状态 `ui.openMenuNoteId`。
- 对照 `deleteNote()`（第 538–552 行）在删除时会执行 `ui.openMenuNoteId = null;`；归档路径缺少对应处理。
- `setRoute()`（第 469–474 行）切换视图时也没有清除该状态。
- `renderNoteCard()`（第 319–325 行）对 `!trashed` 的笔记（包括 archived）按 `ui.openMenuNoteId === n.id` 渲染菜单；`renderArchivedView()`（第 256–267 行）因此会把仍被标记为“打开”的菜单画到归档卡片上。

无论参考实现选择在归档/导航时清除状态，还是在渲染时限制菜单只出现在 Notes，用户可观察的正确结果都是：进入 `Archived` 后不再显示该 `More options` 菜单。本用例只断言这一可观察结果。
