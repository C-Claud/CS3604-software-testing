# white-box-04（缺陷 B）：重开并关闭编辑器会永久丢失正文首个换行

| 项目 | 内容 |
| --- | --- |
| 应用 / 方法 | Keep / 白盒边界值分析 + 真实 Chromium UI 复现 |
| 需求 | REQ-2.2、REQ-2.3 |
| 根因 | `renderEditor()` 把正文直接作为 `<textarea>` 的 HTML 初始文本；HTML 解析会忽略紧跟开始标签的第一个 LF。关闭时 `syncEditorDraft()` 再把缩水的 DOM value 保存回原笔记 |
| 新增性 | 与缺陷 A 的搜索大小写无关，不需要搜索；属于保存的数据被改写，不只是显示问题 |
| 证据 | 用户原始截图 + 独立 Chromium UI 截图 + [精确观测值](assets/observations.json) + [真实执行日志](assets/execution.txt) |
| 提交范围 | 仅本模块与团队根 README 新增索引；保留队友已合入的 white-box-02 / white-box-03 |

## 1. 需求依据

来源：[requirements.yaml](../../../../requirements/requirements.yaml)。

REQ-2.2 — Create and autosave a personal note：

> Clicking "Close"(role=button) closes the editor and automatically saves one active note with the entered title and content; the note survives reload without an explicit save action.

REQ-2.3 — Edit and persist note content：

> Clicking "Open {title}"(role=button) on a particular note opens Note editor with that note's existing title and content.

本用例使用非空、两行正文，在最前面增加一个空行，不涉及未规定的空输入规则。保存后内容仍正确，但重新打开时已不是 existing content；随后不修改字段直接关闭会把损失后的文本保存。检验的是现有多行正文的保留，不要求额外编辑器功能。

## 2. 白盒设计与源码路径

源文件：[`applications/keep/frontend/app.js`](../../../../frontend/app.js)，以下行号基于本次测试的源码。

- **第 363 行，`renderEditor()`** 生成 `<textarea ...>${esc(d.content)}</textarea>`，没有保护 HTML 的“首个换行忽略”规则；`esc()` 不改变 LF。
- **第 476–489 行，`openEditor()`** 正确把原 `n.content` 放入 draft，但 `render()` 通过 `app.innerHTML` 解析上述 HTML，textarea 的 value 已少一个开头换行。
- **第 492–507、528 行，`syncEditorDraft()` / `closeEditor()`** 首先调用 `syncEditorDraft()`，读取这个 value 覆盖 draft，再把它保存回同一个笔记。

边界输入：`"\nFirst line\nSecond line"`；对照为 `"First line\nSecond line"`。普通两行正文对照通过，只有正文开头紧邻 textarea 起始标签的 LF 被忽略。

## 3. 与基线的区别（仅阅读，没有运行基线）

- `test/baseline/REQ-2.2.spec.ts` 的 `Autosave on closing the editor` 使用 `First line\nSecond line`，换行在中间，不触发 HTML 特殊规则。
- `REQ-2.3.spec.ts` 的 `Save an edited note` 使用单行 `Initial editable content` / `Updated editable content`。
- 本测试增加正文以 LF 开头的边界，并检查“创建后正确 → 重开错误 → 未编辑关闭 → 重载后永久错误”的完整路径，而非重复单行编辑或一般多行保存。

## 4. 前置条件与复现步骤

Node.js 18+，Keep 应用无需第三方依赖。按根 README 在 `applications/keep` 执行 `sh start.sh` 或 PowerShell 的 `.\start.bat`，使用实际打印的 URL。无账号要求；使用本用例独立笔记，不清除其他人的数据。

1. 在 Notes 点击 Take a note，标题输入 `Persistent note [b17-04]`。
2. Content 先按一次 Enter，再输入 `First line`，按 Enter，输入 `Second line`。实际字符串是 `\nFirst line\nSecond line`。
3. 点击 Close。此时卡片正文保留开头空行；自动化另以 `textContent` 严格确认，不能只凭肉眼判断空行。
4. 点击该笔记的 `Open Persistent note [b17-04]`。
5. 观察 Content：最前面的空行已消失，value 为 `First line\nSecond line`。
6. **不编辑任何字段**，点击 Close，刷新页面。
7. 此时卡片/再次打开的内容也不再包含开头换行，数据已发生持久化变化。

重复运行若已存在相同标题，改用另一个确定性后缀；自动化每次独立实例，不会与手动笔记冲突。

## 5. 预期与实际

| 阶段 | 预期精确字符串 | 实际精确字符串 |
| --- | --- | --- |
| 普通多行对照重开 | `First line\nSecond line` | 相同，通过 |
| 新笔记保存后 | `\nFirst line\nSecond line` | 相同，创建阶段正确 |
| 重开 Content value | `\nFirst line\nSecond line` | `First line\nSecond line` |
| 不编辑关闭并刷新后 | `\nFirst line\nSecond line` | `First line\nSecond line` |

仅一个根因、一个缺陷，不将“重开丢失”和“保存丢失”拆成两个申报。未运行参考系统，预期依据是需求的 existing content / entered content 合同及原始输入。

## 6. 真实截图与精确日志

### 6.1 用户提供的原始截图

以下两张 PNG 是本次用户提供的原始附件，原样保存，未裁剪、缩放覆盖或标注。截图使用标题 `note for blank line`，与自动化的 `Persistent note [b17-04]` **不是同一条测试笔记**，不能混称为一次自动化运行。

第一张编辑器画面中，`First line` 上方留有空白行：

![用户截图：正文上方留有空行](assets/user-01-leading-blank-line.png)

第二张编辑器画面中，正文上移，`First line` 位于正文首行：

![用户截图：开头空行消失后的编辑器](assets/user-02-reopened-without-blank-line.png)

两图原始尺寸为 2874 × 1632 和 2930 × 1630，仅作文字/空行状态的辅助观察，不进行像素级间距比较；截图本身不能证明换行字节数或后端已保存的内容。下面的独立 UI 自动化及持久化文件只读观测提供精确证据。来源与原图 SHA-256 见 [assets/README.md](assets/README.md)。

### 6.2 独立 UI 自动化截图

脚本在独立 Chromium 1280 × 720 中通过 UI 创建笔记；没有改图，也没有通过数据库预置笔记。除 UI 读取外，脚本只读检查自身临时实例的状态文件，用于区分保存前后值，不修改状态文件。

#### 首次输入：编辑框包含开头空行

![首次输入的完整编辑器](assets/00-initial-editor-with-blank-line.png)

#### 保存后：卡片仍有开头空行

![保存后原始正文](assets/01-saved-before-reopen.png)

#### 重开：开头空行已丢失

![重开编辑器实际结果](assets/02-reopened-editor-actual.png)

#### 不编辑关闭、刷新后：丢失已持久化

![刷新后的错误正文](assets/03-after-close-and-reload.png)

### 6.3 精确观测与重复性

空白字符不容易仅由截图精确判别，因此必须结合 [observations.json](assets/observations.json) 与 [execution.txt](assets/execution.txt) 中转义后的字符串阅读：

- `entered`：首次输入值；
- `savedBeforeReopen` / `persistedBeforeReopen`：首次保存后的卡片文本 / 临时状态文件值，两者均保留首个 LF；
- `reopened`：重开编辑器的 Content value，首个 LF 已消失；
- `persistedAfterClose` / `storedAfterClose`：不编辑直接关闭并重载后的卡片文本 / 临时状态文件值，两者均已丢失首个 LF。

最终版脚本独立执行 3 次，普通多行对照均通过，缺陷检查均以 `AssertionError` 稳定失败；附带第 1 次完整日志和证据。未运行任何基线测试。

## 7. 自动化依赖与准确运行命令

依赖：Node.js、仓库 `tools/whitebox-demo` 已安装的 Playwright 及其 Chromium；本地实测 Node.js v24.20.0。该脚本**不启动白盒工作台、不导入/运行任何 baseline**。依赖准备按 [工具部署指南](../../../../../../tools/whitebox-demo/DEPLOYMENT.md) 执行，不改已有配置或源码。

仓库根目录执行：

```sh
node --test --test-reporter=tap applications/keep/test/team-17/cases/white-box-04/regression.test.cjs
```

脚本自动启动临时 Keep 服务和空白浏览器上下文，服务状态放在操作系统临时目录。退出时清理；不操作用户原有数据库。默认截图写临时目录，需要保留本轮证据时指定独立输出目录，例如 PowerShell：

```powershell
$env:KEEP_EVIDENCE_DIR = Join-Path $PWD '.local-runtime/keep-b-evidence'
node --test --test-reporter=tap applications/keep/test/team-17/cases/white-box-04/regression.test.cjs
Remove-Item Env:KEEP_EVIDENCE_DIR
```

当前实现预期 `tests 1 / fail 1 / exit 1`，失败类型应为 `AssertionError`，实际和预期差异为正文首个 LF；若依赖/服务失败，不应计为发现缺陷。附带证据来自本次真实执行。

## 8. PR 与团队协作边界

- 队友已合入并占用 `white-box-02` / `white-box-03`，故本缺陷使用 `white-box-04`，没有覆盖或改写他们的报告。
- 完整材料只在 `cases/white-box-04/`；团队根 README 仅追加一条索引。其他未提交候选不在本次范围。
- 本报告只提交能揭露缺陷的测试，未修改或修复应用源码，未修改 baseline、依赖锁文件或其他团队材料。
- 可复制的 PR 标题、正文及精确暂存命令见 [PR-description.md](PR-description.md)。本次整理不自动 commit/push，也不修改此前已合并的 PR。
