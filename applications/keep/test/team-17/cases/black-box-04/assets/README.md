# black-box-04 证据清单

## 1. 本地手工复现截图（标题 `MM`）

这两张图由本机 Keep 实例、Playwright 驱动 Chromium 按报告第 4 节步骤生成；标题使用 `MM`，便于直接观察。不是参考系统截图。

| 文件 | 可直接观察到的事实 |
| --- | --- |
| [01-notes-menu-open.png](01-notes-menu-open.png) | Notes 视图中 `MM` 笔记的 `More options` 菜单已打开，含 `Delete Note`、`Change labels` |
| [02-archived-menu-still-open.png](02-archived-menu-still-open.png) | 归档并进入 Archived 后，`MM` 笔记仍在归档列表，`Delete Note` / `Change labels` 菜单仍显示 |

## 2. 自动化隔离运行证据（标题带后缀）

[03-automated-failure.png](03-automated-failure.png) 由仓库自带的白盒 runner 在隔离实例中运行 `repro.spec.ts` 失败时自动截图。标题为 `MM [a17-03-…]`，用于避免同一实例重复运行时冲突。

[execution.txt](execution.txt) 记录该次运行的命令、环境、run 目录、结果和失败断言（期望 0 个菜单，实际 1 个）。

## 3. 证据边界

- 截图只证明可观察的 UI 现象；不用于证明内部变量 `ui.openMenuNoteId` 的值。
- 本用例未在参考系统上运行，不声称取得参考系统截图；预期行为依据需求文本与 `Archived` 视图的参考图。
- 失败是业务断言不一致，不是环境准备或启动失败。
- `01`/`02` 与 `03` 是同一输入组合的不同数据后缀；不混称为同一张截图。
