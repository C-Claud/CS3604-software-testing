# BB-02 清空回收站后撤销误报成功

**方法与设计依据**　黑盒状态转换测试。将删除通知的可撤销状态和清空回收站的永久删除状态串起来，检查界面报告的状态是否与实际数据一致。

**需求与预期依据**　[REQ-2.4](../../../../requirements/requirements.yaml)将 `Action undone` 与恢复同一条笔记绑定。REQ-2.5 规定清空回收站永久移除删除项并保留活动笔记。[Google Keep 归档与回收站说明](https://support.google.com/keep/answer/6262765?hl=en)同样将清空回收站定义为永久删除。

**与基线的区别**　[REQ-2.4 基线](../../../baseline/REQ-2.4.spec.ts)在清空回收站前撤销删除。[REQ-2.5 基线](../../../baseline/REQ-2.5.spec.ts)检查清空后的数据。本用例在清空后操作同一条仍可见的删除通知，验证通知和数据是否一致。

## 前置条件与复现

1. 在只用于本用例的本地实例中，创建 `Disposable draft T17`，正文为 `Draft heading and content.`，另建活动笔记 `Active control T17`，正文为 `Keep this note.`。
2. 打开 `Disposable draft T17` 卡片的 **More options** 菜单，选择 **Delete Note**。保留 **Note deleted** 通知。
3. 点击 **Trash**，确认被删除的笔记位于回收站。点击 **Empty Trash**，再点击确认对话框内的 **Empty Trash**。
4. 若仍出现可用的 **Undo**，点击它并观察通知。检查 **Notes** 与 **Trash** 中的笔记。

**预期**　`Disposable draft T17` 永久移除，`Active control T17` 保留。此前删除通知的 Undo 应失效或消失。若界面接受点击，也不能在没有恢复笔记时报告 `Action undone`。

**实际**　清空后回收站确实为空，但 **Note deleted** 通知仍提供 **Undo**。点击后出现 `Action undone`，而 `Disposable draft T17` 在 Notes 和 Trash 都出现 0 次。活动对照笔记仍显示 1 次。

[清空后仍显示 Undo](assets/empty-trash-stale-undo.png) · [提示成功但未恢复笔记](assets/empty-trash-false-success.png)

## 运行环境

在仓库根目录执行以下命令。Keep 需要 Node.js 18 或以上，无需安装第三方包。

```sh
cd applications/keep
KEEP_TEST_DIR="$(mktemp -d)"
LINGCORE_STATE_FILE="$KEEP_TEST_DIR/state.json" sh start.sh
```

打开终端打印的网址。以新的独立实例复现，确保实例中只使用本用例的数据。

本用例在课程版本 `cfacdb1` 上通过浏览器界面独立执行两轮，两次结果一致。环境为 macOS、Node.js 22.23.4、Chromium 156.0.8078.4，视口 1280 × 720。预期依据课程需求和可用参考资料，未在独立 Google Keep 账号实测。[两轮实际观测](assets/observations.json)
