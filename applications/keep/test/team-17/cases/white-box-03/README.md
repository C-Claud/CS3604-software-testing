# WB-03 切换到侧栏标签时旧搜索词会隐藏符合条件的笔记

**方法与设计依据**　白盒分支测试。[frontend/app.js](../../../../frontend/app.js) 的 `nav-label` 分支调用 `setRoute('label', …)` 后保留 `privateState.search`，而 `renderNotesView` 先按标签过滤，再应用旧关键词。选择一条符合标签条件但不含旧关键词的笔记，覆盖两次筛选结果互斥的路径。

**需求与预期依据**　[REQ-3.2](../../../../requirements/requirements.yaml)规定，直接点击 Sidebar 中的用户标签时，应显示分配给该标签的活动笔记，每条显示一次。REQ-4.1 另描述了 Search 内的建议筛选。本用例切换的是侧栏导航，对可见笔记做断言。

**与基线的区别**　[REQ-3.2 基线](../../../baseline/REQ-3.2.spec.ts)在搜索框没有关键词时点击标签。[REQ-4.1 基线](../../../baseline/REQ-4.1.spec.ts)操作的是搜索内建议筛选或清空搜索后返回 Notes。本用例先让普通关键词查询生效，再直接点击侧栏自定义标签。

## 前置条件与复现

1. 通过 **Edit Labels → Create label** 新建 `Workshop T17`，点击 **Done**。
2. 创建 `Lab agenda T17`，正文为 `Scope the session.`，在编辑器里通过 **Change labels** 选中 `Workshop T17` 后关闭。再创建未加标签的 `Guitar gigs T17`，正文为 `Plan music.`。
3. 在顶部 **Search** 输入 `guitar gigs`，确认能看到 `Guitar gigs T17`。点击顶栏的 **Keep** 字样收起建议浮层，保留关键词。
4. 点击侧栏的 **Workshop T17**，观察卡片与导航选中状态。再清空 Search 输入框作为对照，保持侧栏仍选中该标签。

**预期**　点击侧栏标签后，`Workshop T17` 成为当前导航，`Lab agenda T17` 显示 1 次，未标记的 `Guitar gigs T17` 不显示。

**实际**　`Workshop T17` 已选中，搜索框仍保留 `guitar gigs`，符合标签条件的 `Lab agenda T17` 显示 0 次。手动清空 Search 后，在同一个标签视图立即显示 `Lab agenda T17` 1 次，未标记的笔记依然不显示。

[标签被旧搜索词过滤](assets/label-with-stale-query.png) · [清空旧词后的对照结果](assets/label-after-query-cleared.png)

## 运行环境

在仓库根目录执行以下命令。Keep 需要 Node.js 18 或以上，无需安装第三方包。

```sh
cd applications/keep
KEEP_TEST_DIR="$(mktemp -d)"
LINGCORE_STATE_FILE="$KEEP_TEST_DIR/state.json" sh start.sh
```

打开终端打印的网址。以新的独立实例复现，确保实例中只使用本用例的数据。

本用例在课程版本 `cfacdb1` 上通过浏览器界面独立执行两轮，两次结果一致。环境为 macOS、Node.js 22.23.4、Chromium 156.0.8078.4，视口 1280 × 720。预期依据课程需求和可用参考资料，未在独立 Google Keep 账号实测。[两轮实际观测](assets/observations.json)
