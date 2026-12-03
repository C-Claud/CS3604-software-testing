# BB-01 从归档页搜索找不到活动笔记

**方法与设计依据**　黑盒场景测试。选择两个导航起点（Notes、Archived），对同一条活动笔记搜索同一关键词，保持笔记内容和状态一致。

**需求与预期依据**　[REQ-4.1](../../../../requirements/requirements.yaml)规定顶部 Search 按标题或正文关键词筛选活动笔记。[Google Keep 搜索说明](https://support.google.com/keep/answer/2888263?hl=en)也将顶部 Search 用于按文字查找笔记。本用例的断言只检查匹配的活动笔记是否显示。

**与基线的区别**　[REQ-4.1 基线](../../../baseline/REQ-4.1.spec.ts)在 Notes 页面搜索标题与正文，另测了建议标签筛选。本用例先进入 Archived，再直接使用同一个顶部 Search。

## 前置条件与复现

1. 打开新启动的 Keep 实例。在 Notes 中新建标题为 `Orchid plan T17`、正文为 `Prepare the garden schedule.` 的笔记，保留在 Notes。
2. 新建标题为 `Bamboo memo T17`、正文为 `Closed landscaping request.` 的笔记，通过该卡片的 Archive 按钮归档。
3. 点击侧栏 **Archived**，确认看到 `Bamboo memo T17`。在顶部 **Search** 输入 `orchid`，点击顶栏的 **Keep** 字样收起建议浮层。观察结果区。
4. 对照操作：点击侧栏 **Notes**，重新输入 `orchid`，再次点击 **Keep** 字样，观察同一条活动笔记。

**预期**　步骤 3 和 4 都能找到且只显示一张 `Orchid plan T17` 卡片。无关的 `Bamboo memo T17` 不应作为此次关键词的结果出现。

**实际**　步骤 3 中搜索框显示 `orchid`，结果区仍显示 Archived 和无关的 `Bamboo memo T17`，匹配的活动笔记出现 0 次。步骤 4 使用相同关键词时，`Orchid plan T17` 出现 1 次。

[归档页实际结果](assets/archive-search-failure.png) · [Notes 对照结果](assets/archive-search-control.png)

## 运行环境

在仓库根目录执行以下命令。Keep 需要 Node.js 18 或以上，无需安装第三方包。

```sh
cd applications/keep
KEEP_TEST_DIR="$(mktemp -d)"
LINGCORE_STATE_FILE="$KEEP_TEST_DIR/state.json" sh start.sh
```

打开终端打印的网址。以新的独立实例复现，确保实例中只使用本用例的数据。

本用例在课程版本 `cfacdb1` 上通过浏览器界面独立执行两轮，两次结果一致。环境为 macOS、Node.js 22.23.4、Chromium 156.0.8078.4，视口 1280 × 720。预期依据课程需求和可用参考资料，未在独立 Google Keep 账号实测。[两轮实际观测](assets/observations.json)
