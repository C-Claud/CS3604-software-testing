# black-box-04 的 PR 增量说明

## 如何与队友提交合并

- 本文件只说明 `cases/black-box-04/`，不是团队所有测试的最终汇总。
- 若组长已有团队 PR，请保留已有描述，将下方“可追加摘要”作为独立小节加入，再按团队索引列出其他用例。
- 本用例的报告、脚本、图片、日志均在本模块内，队友后续创建平级模块无需修改本模块。
- 团队成员信息在[团队根 README](../../README.md)，请组长提交前补齐真实名单。

## 可追加摘要

### black-box-04：归档后进入 Archived 仍残留 More options 菜单

- 类型：黑盒，依据 REQ-2.6、REQ-2.4、REQ-2.8、REQ-1.1；一个缺陷。
- 报告：`applications/keep/test/team-17/cases/black-box-04/README.md`。
- 脚本：`applications/keep/test/team-17/cases/black-box-04/repro.spec.ts`。
- 复现路径：Notes 中打开笔记 `More options` 菜单 → 保持菜单打开并归档该笔记 → 打开 Archived，`Delete Note` / `Change labels` 菜单仍然显示。
- 预期：Archived 只显示归档笔记与其 `Unarchive` 动作，不应残留 `More options` 菜单。
- 截图：该模块 `assets/01-notes-menu-open.png`、`assets/02-archived-menu-still-open.png`、`assets/03-automated-failure.png`。
- 日志：该模块 `assets/execution.txt`。

与 baseline 的区别：baseline 的 REQ-2.4 / REQ-2.8 在 Notes 中使用 More options 后不归档、不切换视图；REQ-2.6 归档时不打开 More options。因此都覆盖不到“菜单打开 + 归档 + 导航”的组合。

与 black-box-03 的区别：black-box-03 泄漏的是 `Background color` 调色盘（`role=group`）；本用例泄漏的是 `More options` 动作菜单（`role=menu` / `menuitem`），暴露的动作也不同。是否同一根因由评审判断，本用例作为独立的可观察结果记录。

在仓库根目录执行（需要仓库自带 Playwright 环境；实测 Node.js v24.21.0）：

```sh
node tools/whitebox-demo/cli.mjs list --app keep
node tools/whitebox-demo/cli.mjs run --app keep --source frontend/app.js --test a3d8b5ee6e57
```

当前实现预期 `failed; coverage=collected`：Archived 中该笔记的 `getByRole('menu')` 期望 0、实际 1。失败是业务断言不一致，不是环境错误。未修改应用源码、基线或其他团队文件。

## 本用例链接（在仓库内阅读）

- [完整报告](README.md)
- [Playwright 脚本](repro.spec.ts)
- [证据来源](assets/README.md)
- [Notes 中打开菜单](assets/01-notes-menu-open.png)
- [Archived 中菜单仍在](assets/02-archived-menu-still-open.png)
- [自动化失败截图](assets/03-automated-failure.png)
- [执行记录](assets/execution.txt)

## 精确提交范围（由组长手动执行）

```sh
# 在仓库根目录检查当前分支、改动和远程
 git status --short
 git remote -v

# 仅暂存本用例模块
 git add applications/keep/test/team-17/cases/black-box-04/

# 本次追加的团队索引一行
 git add applications/keep/test/team-17/README.md

# 确认没有混入队友材料或应用源码
 git diff --cached --stat
 git diff --cached --check
```

不要执行 `git add .` 或无差别暂存整个 `team-17/`；不要修改应用源码、`test/baseline/` 或其他团队目录。
