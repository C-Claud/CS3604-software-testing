# WB-02 可在回收站直接修改正文并持久化

**方法与设计依据**　白盒分支测试。[frontend/app.js](../../../../frontend/app.js) 的 `renderTrashView` 传入 `trashed=true`。在 `renderNoteCard` 中，这个条件隐藏多个操作，但仍输出触发 `open-note` 的标题按钮。`openEditor` 和 `closeEditor` 根据笔记 ID 读写内容。因此本用例从 Trash 打开笔记，检查这个分支是否允许在未恢复时保存编辑。

**需求与预期依据**　[REQ-2.5](../../../../requirements/requirements.yaml)规定在恢复或永久移除前，已删除笔记在导航与刷新后应保留原来的标题及正文。[Google Keep 回收站说明](https://support.google.com/keep/answer/6262765?hl=en)提供打开并恢复被删除笔记的路径。本用例用课程需求判定保留原文，允许界面打开只读查看。

**与基线的区别**　[REQ-2.5 基线](../../../baseline/REQ-2.5.spec.ts)检查删除后的显示、刷新和清空，没有在 Trash 打开笔记并尝试保存修改。[REQ-2.3 基线](../../../baseline/REQ-2.3.spec.ts)只对活动笔记执行正常编辑。

## 前置条件与复现

1. 创建 `Draft to inspect T17`，正文为 `Original text before deleting.`。
2. 通过该笔记的 **More options → Delete Note** 删除，再点击侧栏 **Trash**，确认原文仍显示在 Deleted notes 中。
3. 点击卡片标题，并尝试在 **Content** 中将正文替换为 `Edited without restoring.`。如果能修改，点击 **Close**。整个过程中不执行恢复。
4. 刷新页面，查看 Trash 中同标题卡片的正文。

**预期**　笔记在未恢复时保持原文 `Original text before deleting.`。尝试在 Trash 编辑，无法使修改在刷新后保留。

**实际**　点击标题会打开可编辑的 **Note editor**。修改后点击 Close，刷新仍能在 Trash 看到该笔记，正文已变为 `Edited without restoring.`，原文消失。

[回收站笔记可以编辑](assets/trash-editor-allows-changes.png) · [刷新后修改仍存在](assets/trash-edit-persists.png)

## 运行环境

在仓库根目录执行以下命令。Keep 需要 Node.js 18 或以上，无需安装第三方包。

```sh
cd applications/keep
KEEP_TEST_DIR="$(mktemp -d)"
LINGCORE_STATE_FILE="$KEEP_TEST_DIR/state.json" sh start.sh
```

打开终端打印的网址。以新的独立实例复现，确保实例中只使用本用例的数据。

本用例在课程版本 `cfacdb1` 上通过浏览器界面独立执行两轮，两次结果一致。环境为 macOS、Node.js 22.23.4、Chromium 156.0.8078.4，视口 1280 × 720。预期依据课程需求和可用参考资料，未在独立 Google Keep 账号实测。[两轮实际观测](assets/observations.json)
