# white-box-04：给组长的 PR 准备说明

## 本次范围与编号

只提交“重开并关闭编辑器丢失正文首个换行”这一个缺陷。

队长仓库最新 `main` 已合入队友的 `white-box-02` / `white-box-03`，所以本次编号为 **white-box-04**，不得再使用旧的临时编号 white-box-02 覆盖队友文件。缺陷 A 的 PR #1 已合并，不修改那个 PR。

当前已准备本地独立分支 `team-17/keep-leading-newline`，基于队长仓库的 `main`（整理时为 `a6409d1`）。**本次仅准备文件，没有自动 commit、push 或新建 PR。**

## PR 标题

按根 README 的格式：

```text
[Keep][Team 17] Add fault-revealing tests
```

## PR 正文（可复制）

以下链接按已配置的个人 Fork `jyy16/CS3604-software-testing` 和本次分支生成，推送后生效。若自行更换来源分支，应同步更改这些链接。

---

## 新增 white-box-04：不编辑正文，仅重开再关闭也会丢失首个换行

本 PR 只新增 Team 17 的一个独立缺陷测试模块，并在团队索引追加一行；不覆盖队友已合入的用例。

- [完整白盒测试报告](https://github.com/jyy16/CS3604-software-testing/blob/team-17/keep-leading-newline/applications/keep/test/team-17/cases/white-box-04/README.md)
- [独立 Chromium UI 回归脚本](https://github.com/jyy16/CS3604-software-testing/blob/team-17/keep-leading-newline/applications/keep/test/team-17/cases/white-box-04/regression.test.cjs)
- [用户原始截图及自动化证据说明](https://github.com/jyy16/CS3604-software-testing/blob/team-17/keep-leading-newline/applications/keep/test/team-17/cases/white-box-04/assets/README.md)
- [精确观测值](https://github.com/jyy16/CS3604-software-testing/blob/team-17/keep-leading-newline/applications/keep/test/team-17/cases/white-box-04/assets/observations.json)
- [真实执行日志](https://github.com/jyy16/CS3604-software-testing/blob/team-17/keep-leading-newline/applications/keep/test/team-17/cases/white-box-04/assets/execution.txt)

### 缺陷与需求

REQ-2.3 要求打开已有笔记时编辑器包含原来的 title 和 content；REQ-2.2 要求 Close 保存输入的正文并能在刷新后保留。

创建正文 `\nFirst line\nSecond line` 后首次保存正确，但重新打开编辑器时首个换行丢失；不修改字段直接 Close，会把 `First line\nSecond line` 写回并持久化。

根因是 `frontend/app.js:363` 把正文直接放入 `<textarea>` HTML 初始文本，HTML 解析忽略起始标签后的第一个 LF；`syncEditorDraft()` / `closeEditor()` 随后读取 DOM value 覆盖原文。它与已提交的搜索大小写缺陷 A 无关，不需要搜索。

### 与基线区别

仅阅读基线，没有重新运行。REQ-2.2 的多行样例只有中间换行，REQ-2.3 使用单行编辑；本测试增加**开头空行 + 重开后不编辑直接关闭 + 刷新后的精确内容比较**，揭露保存数据被静默改变的路径。

### 复现与证据

手动：Take a note → Title 为 `Persistent note [b17-04]` → Content 先按 Enter，再输入两行 First line / Second line → Close → 重开观察空行丢失 → 不编辑直接 Close → 刷新确认已持久化。

本模块包含两张用户提供的原始截图，以及独立 Chromium 1280 × 720 的输入、保存、重开、重载截图。两类截图注明不同测试标题，不混称为同一轮执行。正文空白的精确判据使用 `inputValue` / `textContent` 和本实例临时状态文件的只读观测，不只凭像素间距判断。

仓库根目录运行（使用 `tools/whitebox-demo` 已安装的 Playwright / Chromium，实测 Node.js v24.20.0）：

```sh
node --test --test-reporter=tap applications/keep/test/team-17/cases/white-box-04/regression.test.cjs
```

最终版独立运行 3 次，均为 `tests 1 / fail 1 / exit 1`。内部普通多行对照通过，失败是本缺陷的正确预期与目标实际结果不一致。脚本自动启动临时 Keep 服务和空白浏览器上下文，业务数据经 UI 创建，运行后清理；不读写用户原有数据库，不运行 baseline。

### 范围确认

- 仅 `cases/white-box-04/` 和团队根 README 追加索引。
- 保留队友全部成员信息、用例索引和模块文件。
- 未修改或修复应用源码，未修改基线、依赖锁文件或其他团队材料。
- 其他搜索/跨应用候选不纳入本 PR；一个根因只申报一个缺陷。

---

## 精确提交命令（供手动执行）

以下命令在仓库根目录运行。当前还有其他候选的未跟踪文件，**不要使用 `git add .` 或暂存整个团队目录**。

```sh
# 确认分支及现有改动
 git branch --show-current
 git status --short

# 若不是本次准备的分支，先按实际工作状态切换；不要覆盖未保存改动
 git switch team-17/keep-leading-newline

# 只添加本缺陷模块及索引一行
 git add applications/keep/test/team-17/cases/white-box-04/
 git add applications/keep/test/team-17/README.md

# 必须人工确认没有已暂存的队友文件/其他候选混入
 git diff --cached --stat
 git diff --cached --check
 git diff --cached --name-only

 git commit -m "test(keep): expose leading newline loss on reopening notes"
 git push -u personal-fork team-17/keep-leading-newline
```

然后向**队长仓库**发起 PR，不是直接向课程上游：

```sh
gh pr create --repo C-Claud/CS3604-software-testing --base main --head jyy16:team-17/keep-leading-newline --title "[Keep][Team 17] Add fault-revealing tests"
```

在 GitHub CLI 提示时填入上方正文，或在网页创建 PR。提交前若队友又合入新内容，先协调编号和更新分支，确保 PR 文件列表仍只有本模块和索引增量。
