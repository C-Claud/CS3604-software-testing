# white-box-01：搜索高亮使用查询词替换原文，导致大小写失真

| 项目 | 内容 |
| --- | --- |
| 测试编号 | white-box-01（缺陷 A） |
| 测试类型 | 白盒：分支分析、数据流分析及区分大小写的输出断言 |
| 应用 | Keep（`applications/keep`） |
| 需求 ID | REQ-4.1、REQ-2.1 |
| 自动化脚本 | [regression.test.cjs](regression.test.cjs) |
| 实测结果 | 对当前实现连续运行 3 次，均为 6 个断言用例中 4 个失败、2 个对照通过；详见第 6 节 |
| 影响范围 | 搜索结果的可见标题/正文及标题与可访问名称的一致性；本报告不声称持久化数据被修改 |

## 1. 测试方法与设计依据

### 1.1 源码定位

相对应用目录的路径为 `frontend/app.js`；行号以提交 `cfacdb1` 为准。

- `highlightContent()`：第 285–299 行。
- 第 286 行：空查询直接返回转义后的原文。
- 第 287–292 行：原文和查询词均转为小写后调用 `indexOf`，因此可以匹配大小写不同的输入。
- 第 293 行：未找到匹配时追加剩余原文。
- **第 295 行：找到匹配时，高亮的可见文本使用 `esc(q)`，没有从原文取匹配片段。**
- 第 296 行：使用 `idx + q.length` 更新位置。对本测试的 ASCII 输入，长度相等，因而没有位置偏移，但不能保证显示大小写与原文一致。
- `renderNoteCard()`：第 308 行的笔记 region 名称来自 `n.title`；第 310、313 行的可见标题与正文分别调用 `highlightContent(n.title, q)` 和 `highlightContent(n.content || '', q)`。

关键表达式：

```js
out += `<mark class="highlight" role="region" aria-label="Highlight ${esc(q)}">${esc(q)}</mark>`;
```

### 1.2 输入选择及触发路径

选择“**忽略大小写后相等，但原始大小写不同**”的查询与匹配片段：

| 检查点 | 原文 | 查询 | 原文命中的片段 | 实现写入的片段 |
| --- | --- | --- | --- | --- |
| A1：标题 | `Study schedule [a17-01]` | `st` | `St` | `st` |
| A2：正文 | `Reminder content` | `RE` | `Re` | `RE` |
| A3：名称一致性 | 标题 `Study schedule [a17-01]` | `st` | 可见标题应与 region 名称相等 | 名称仍以 `Study` 开头，可见标题却以 `study` 开头 |
| A4：截图对应组合 | `study schedule [a17-03]` | `ST` | `st` | `ST` |

A1/A2 覆盖非空查询 → 匹配成功 → 错误拼接 → 追加未匹配尾部的路径，分别检验标题、正文调用处，以及小写/大写查询两个方向。A3 检验错误高亮对笔记卡片的影响。A4 补充用户截图对应的小写标题、大写查询组合，自动化 fixture 增加隔离后缀，不把它冒充为截图中的原始数据。

另外设置空查询、与原文大小写一致的查询 `St` 两个对照。它们应通过，说明问题并非所有字符串都会触发。A1、A2、A3、A4 是同一缺陷的四个检查点，**只申报一个缺陷**。

建议的正确输出判据是匹配片段等于 `text.slice(idx, idx + q.length)`，而不是等于查询词的拼写。仅说明判据，未修改应用源码。高亮 region 的可访问名称仍可按需求使用 `Highlight st`、`Highlight RE` 或 `Highlight ST`，本报告不要求其名称改成原文大小写。

## 2. 需求依据

来源：[requirements/requirements.yaml](../../../../requirements/requirements.yaml)。

### REQ-4.1 — Search keywords and suggested filters

逐字引用需求描述中的两句：

> Entering a keyword in "Search"(role=searchbox) filters active notes by case-insensitive title or content matches.

> Each matching fragment appears as "Highlight {keyword}"(role=region) within its note, displays only the matching text, and is visibly distinguished from surrounding text without requiring a particular element or CSS class.

由此区分两个行为：匹配判定可以忽略大小写；展示的是笔记中的匹配文本，不是把该片段替换成用户输入。`St` 与 `st` 可以命中同一片段，但不能据此认定替换原文大小写是必要行为。

### REQ-2.1 — List pinned and regular notes separately

逐字引用：

> Every active note appears once in the appropriate section as "{title}"(role=region), whose accessible name equals that note's visible title.

搜索 `st` 后，笔记 region 的可访问名称仍为 `Study schedule [a17-01]`，但标题按钮显示 `study schedule [a17-01]`，两者不再相等。这是对名称一致性约束的直接反例，也印证搜索高亮不应改写可见标题。

### 判据边界

REQ-4.1 场景 SCN-REQ-4.1-01 的 Then 使用了 “whose text is only st, case-insensitively”。该条件本身不能区分 `St` 和 `st`，不能单凭该场景断言文字就证明大小写缺陷。本测试结合 REQ-4.1 的描述和 REQ-2.1 的明确一致性约束进行判定，尤其以 A3 提供直接证据。未运行单独的参考系统，不声称取得了参考系统截图或实测结果。

## 3. 与已有测试的区别

已阅读以下基线及辅助函数，未修改它们：

| 基线文件及用例 | 已有断言 | 本测试新增的可观察结果 |
| --- | --- | --- |
| `test/baseline/REQ-4.1.spec.ts`：`REQ-4.1: Search title and content with highlights` | 搜索后匹配笔记数量、非匹配笔记隐藏、高亮可见；第 22 行用 `/^st$/i` 校验高亮；清空搜索后验证原文 | **搜索保持非空时**，以大小写敏感比较检查 `St` 没有变成 `st`，并比较笔记 region 名称与可见标题 |
| 同文件：`REQ-4.1: Choose a suggested label filter` | 建议筛选器、Reminders 标签筛选、清空后恢复 | 用大写 `RE` 匹配正文 `Reminder content`，检查输出没有变成 `REminder content`；不是标签筛选路径 |
| `test/baseline/REQ-2.1.spec.ts`：`REQ-2.1: Separate pinned and regular notes` | Pinned notes / Other notes 存在及笔记按可访问名称唯一归属 | 在搜索高亮状态下比较可访问名称和可见标题，而非仅按原始名称定位、统计数量 |

基线已经包含 `Study schedule` + `st`，因此本报告**不把该输入本身称为新覆盖**。真正新增的是大小写敏感的输出判据、名称/可见文本之间的关系断言，以及正文的大写查询组合。基线辅助函数 `note()` 按 region 的可访问名称定位；该名称没有被高亮修改，故仅成功定位不足以发现显示问题。基线 `expectNote()` 对原文的检查发生在清空搜索之后，也不能捕获搜索期间的失真。

未生成工作台覆盖率报告，不宣称新增了某个覆盖率百分比。

## 4. 前置条件与复现步骤

### 4.1 浏览器手动复现

前置条件：

- Node.js 18+，普通桌面浏览器；Keep 无第三方依赖，无需账号。
- 建议视口 1280 × 720、缩放 100%；此尺寸仅便于观察，不是失败的必要条件。
- 在仓库根目录进入 `applications/keep`，按根 README 启动应用，并打开终端实际打印的 URL，不假设一定是 3000 端口。
- 打开 Notes 并清空 Search。笔记通过 UI 创建为普通活动笔记，不预置搜索状态或修改数据库。
- 首次使用以下确定性隔离后缀；若相同标题已存在，本轮统一改用 `[a17-11]` / `[a17-12]` 等未使用后缀。后缀不得包含 `st` 或 `re`（忽略大小写）。

Linux / macOS / Git Bash：

```sh
cd applications/keep
sh start.sh
```

Windows PowerShell：

```powershell
cd applications/keep
.\start.bat
```

步骤：

1. 点击 `Take a note`，在 `Note editor` 的 `Title` 输入 `Study schedule [a17-01]`，`Content` 输入 `Math on Monday`，点击 `Close`。
2. 同样创建第二条笔记：标题 `Call dentist existing [a17-02]`，正文 `Reminder content`，点击 `Close`。无需设置标签。
3. 搜索为空时，确认第一条标题以大写 `Study` 开头，第二条正文为 `Reminder content`。
4. 在 `Search` 输入 `st`，观察第一条笔记标题。预期仍为 `Study schedule [a17-01]`，命中片段显示 `St`；当前实现根据渲染函数输出会显示 `study schedule [a17-01]`，命中片段为 `st`。
5. 在开发者工具的 Elements/Accessibility 面板查看这条笔记外层 `role="region"` 的名称或 `aria-label`。它仍为 `Study schedule [a17-01]`，与步骤 4 中的可见标题不一致。高亮内层 region 名称 `Highlight st` 与笔记外层名称不要混淆。
6. 清空 `Search`，确认第一条标题恢复为 `Study schedule [a17-01]`。
7. 在 `Search` 输入 `RE`，观察第二条笔记正文。预期为 `Reminder content`、命中片段 `Re`；当前渲染函数输出为 `REminder content`、命中片段 `RE`。
8. 清空 `Search` 并选择侧栏 `Notes`，确认第二条正文恢复。以上显示变化不应表述为“保存的笔记被永久改写”。

注：以上是 A1/A2/A3 的 UI 复现步骤。第 6 节另附用户提供的真实页面截图，截图的数据为小写标题 `study schedule`、查询 `ST`，与 A4 对应；不要将两种方向的大小写组合混为同一张截图。

### 4.2 无依赖白盒自动化复现

在**仓库根目录**运行：

```sh
node --test --test-reporter=tap applications/keep/test/team-17/cases/white-box-01/regression.test.cjs
```

- 无需 `npm install`、Playwright、白盒工作台或启动服务；实测 Node.js v24.20.0。
- 脚本用 `node:fs` 读取本仓库的 `frontend/app.js`，用 `node:vm` 执行原有 `esc()`、`highlightContent()`、`renderNoteCard()`，不是复制一份修复后的算法。
- 为无标签、无展开菜单的卡片提供最小展示依赖；不访问或写入应用状态。
- A1/A2/A4 严格比较匹配片段与完整输出，A3 比较卡片输出中的名称与标题。所用文本均为无 HTML 实体的 ASCII；移除标签只用于这些固定 fixture，不作为通用 HTML 解析器。
- 该脚本是函数/渲染级证据，不覆盖真实浏览器的筛选操作、持久化或完整可访问名称计算。UI 复现方法见 4.1。
- 当前实现退出码应为 **1**，且为 A1/A2/A3/A4 业务断言失败，不是环境准备失败。测试保留正确预期，不将错误输出写成通过条件。

## 5. 预期行为与实际行为

以下实际值来自对仓库原始渲染函数的真实执行，日志见第 6 节。

| 观察点 | 预期 | 当前实现实际输出 |
| --- | --- | --- |
| A1：`st` 搜索的标题片段 | `St` | `st` |
| A1：完整标题 | `Study schedule [a17-01]` | `study schedule [a17-01]` |
| A2：`RE` 搜索的正文片段 | `Re` | `RE` |
| A2：完整正文 | `Reminder content` | `REminder content` |
| A3：笔记名称与可见标题 | 两者均为 `Study schedule [a17-01]` | 名称为 `Study schedule [a17-01]`，可见标题为 `study schedule [a17-01]` |
| A4：`ST` 搜索的小写标题 | `study schedule [a17-03]`，片段 `st` | `STudy schedule [a17-03]`，片段 `ST` |
| 对照：空查询 | 保持原文 | 保持原文，通过 |
| 对照：查询 `St` | 保持原文及原文片段 | 保持原文，通过 |

差异性质：**匹配成功后的展示内容被查询词大小写替换**，不是本测试发现了匹配位置错误或笔记持久化损坏。预期依据来自需求原文和原始输入；没有以个人偏好、特定标签类型或 CSS 类名作为验收标准。

## 6. 证据与执行结果

### 6.1 真实页面截图（用户提供，原文件未编辑）

这两张附件由本次用户提供。这里只保存、引用用户提供的原始截图，不将其描述为本助手新执行的浏览器操作，也不推断截图未显示的属性。

**搜索前：**Search 为空，可见标题为全小写开头的 `study schedule`。

![搜索前：原始标题 study schedule，Search 为空](assets/01-before-search.png)

**实际搜索结果：**Search 输入 `ST`，高亮中的文字变成 `ST`，完整可见标题成为 `STudy schedule`，而不是原文 `study schedule`。

![实际结果：搜索 ST 将原始标题显示为 STudy schedule](assets/02-search-ST-actual.png)

截图证明了标题大小写在搜索展示中被改写，正文的相同内容可辅助识别观察对象。截图没有展示 DOM 或 Accessibility 面板，因此**不把截图本身作为 aria-label 值、正文 RE 场景或清空后恢复行为的直接证据**；A3 的名称不一致由下面脚本输出及源码提供证据。

截图原始尺寸分别为 2316 × 1106 和 2392 × 1292，未裁剪、标注或缩放后覆盖；它们不用于像素级比较，也没有隔离后缀。为便于后续重复执行，可在独立笔记中用 `study schedule [a17-03]` 作为标题、任意不含查询的正文，先观察 Search 为空，再输入 `ST`；期望保留 `study schedule [a17-03]`，当前实现显示 `STudy schedule [a17-03]`。A4 使用这一带后缀 fixture。

### 6.2 自动化及源码证据

| 证据 | 文件 | 证明内容 |
| --- | --- | --- |
| 搜索前截图 | [assets/01-before-search.png](assets/01-before-search.png) | 用户附件：Search 为空、标题为 `study schedule` |
| 实际结果截图 | [assets/02-search-ST-actual.png](assets/02-search-ST-actual.png) | 用户附件：Search 为 `ST`、标题显示 `STudy schedule` |
| 可执行白盒测试 | [regression.test.cjs](regression.test.cjs) | 读取实际实现，以严格相等断言揭露标题/正文片段改写与名称不一致 |
| 完整实测 TAP 输出 | [assets/white-box-01-node-test.txt](assets/white-box-01-node-test.txt) | 源码提交号、Node 环境、运行命令、退出码、actual/expected、4 个失败及 2 个对照通过 |
| 源码路径及根因 | 本文第 1 节 | `app.js:295` 采用 `q` 而非原文片段；第 308/310 行输出产生不一致 |

对同一源码连续独立启动脚本 3 次，每次均得到 `tests 6 / pass 2 / fail 4 / exit 1`；附带其中第 1 次的完整输出。4 个失败用例均来自同一缺陷，不重复申报加分。

未提交依赖、运行时数据库、工作台产物或修复代码；未修改基线测试。

## 7. 模块边界与团队后续扩展

本用例自包含于 `cases/white-box-01/`，报告、脚本、截图、日志和本用例 PR 说明均在该目录。除根团队 README 的一条索引外，不要求队友修改本用例文件，也不要求复用本脚本的 mock 或初始化逻辑。后续测试新建兄弟目录，不在这里追加其他缺陷。编号、隔离数据和合并约定见[团队协作说明](../../CONTRIBUTING.md)。
