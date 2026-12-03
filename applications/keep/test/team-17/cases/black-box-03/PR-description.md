# black-box-03 的 PR 增量说明

## 如何与队友提交合并

- 本文件只说明 `cases/black-box-03/`，不是团队所有测试的最终汇总。
- 若组长已有团队 PR，请保留已有描述，将下方“可追加摘要”作为独立小节加入，再按团队索引列出其他用例。
- 本用例的报告、脚本、图片、日志均在本模块内，队友后续创建平级模块无需修改本模块。
- 团队成员信息在[团队根 README](../../README.md)，请组长提交前补齐真实名单。

## 可追加摘要

### black-box-03：归档后进入 Archived 仍残留笔记调色盘

- 类型：黑盒，依据 REQ-2.6、REQ-2.7、REQ-1.1；一个缺陷。
- 报告：`applications/keep/test/team-17/cases/black-box-03/README.md`。
- 脚本：`applications/keep/test/team-17/cases/black-box-03/repro.spec.ts`。
- 复现路径：Notes 中打开笔记调色盘 → 保持调色盘打开并归档该笔记 → 打开 Archived，调色盘仍然显示。
- 预期：Archived 只显示归档笔记与其 `Unarchive` 动作，不应残留 `Background color` 调色盘。
- 截图：该模块 `assets/01-notes-palette-open.png`、`assets/02-archived-palette-still-open.png`、`assets/03-automated-failure.png`。
- 日志：该模块 `assets/execution.txt`。

与 baseline 的区别：baseline 的 REQ-2.6 归档用例不打开调色盘，REQ-2.7 颜色用例不归档也不切换视图，因此都覆盖不到“打开调色盘 + 归档 + 导航”的跨功能组合。

在仓库根目录执行（需要仓库自带 Playwright 环境；实测 Node.js v24.21.0）：

```sh
node tools/whitebox-demo/cli.mjs list --app keep
node tools/whitebox-demo/cli.mjs run --app keep --source frontend/app.js --test 74581221dbe0
```

当前实现预期 `failed; coverage=collected`：`Archived` 视图中 `getByRole('group', { name: 'Background color' })` 期望 0、实际 1。失败是业务断言不一致，不是环境错误。未修改应用源码、基线或其他团队文件。

## 本用例链接（在仓库内阅读）

- [完整报告](README.md)
- [Playwright 脚本](repro.spec.ts)
- [证据来源](assets/README.md)
- [Notes 中打开调色盘](assets/01-notes-palette-open.png)
- [Archived 中调色盘仍在](assets/02-archived-palette-still-open.png)
- [自动化失败截图](assets/03-automated-failure.png)
- [执行记录](assets/execution.txt)

## 精确提交范围（由组长手动执行）

```sh
# 在仓库根目录检查当前分支、改动和远程
 git status --short
 git remote -v

# 仅暂存本用例模块
 git add applications/keep/test/team-17/cases/black-box-03/

# 本次追加的团队索引一行
 git add applications/keep/test/team-17/README.md

# 确认没有混入队友材料或应用源码
 git diff --cached --stat
 git diff --cached --check
```

不要执行 `git add .` 或无差别暂存整个 `team-17/`；不要修改应用源码、`test/baseline/` 或其他团队目录。
