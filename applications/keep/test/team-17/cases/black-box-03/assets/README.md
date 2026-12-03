# black-box-03 证据清单

## 1. 本地手工复现截图（标题 `AA`）

这两张图由本机 Keep 实例、Playwright 驱动 Chromium 按报告第 4 节步骤生成；标题使用用户报告中的 `AA`，未加隔离后缀，便于直接对照用户提供的现象。不是参考系统截图。

| 文件 | 可直接观察到的事实 |
| --- | --- |
| [01-notes-palette-open.png](01-notes-palette-open.png) | Notes 视图中 `AA` 笔记的 `Background color` 调色盘已打开 |
| [02-archived-palette-still-open.png](02-archived-palette-still-open.png) | 点击归档并进入 Archived 后，`AA` 笔记仍在归档列表，调色盘仍显示 |

## 2. 自动化隔离运行证据（标题带后缀）

[03-automated-failure.png](03-automated-failure.png) 由仓库自带的白盒 runner 在隔离实例中运行 `repro.spec.ts` 失败时自动截图。标题为 `AA [a17-02-…]`，用于避免同一实例重复运行时冲突；它与第 1 节的 `AA` 是同一输入组合的不同数据后缀。

[execution.txt](execution.txt) 记录该次运行的命令、环境、run 目录、结果和失败断言（期望 0 个调色盘，实际 1 个）。

## 3. 证据边界

- 截图只证明可观察的 UI 现象；不用于证明内部变量 `ui.openColorNoteId` 的值。
- 本用例未在参考系统上运行，不声称取得参考系统截图；预期行为依据需求文本与 `Archived` 视图的参考图。
- 失败是业务断言不一致，不是环境准备或启动失败。
