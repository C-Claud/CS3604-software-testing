# 缺陷 A 的 PR 增量说明（white-box-01）

## 如何与队友提交合并

- 本文件只说明 `cases/white-box-01/`，**不是团队所有测试的最终汇总**。
- 如果组长已有团队 PR，请保留已有描述，将下方“可追加摘要”作为独立小节加入，再按团队索引列出其他用例；不要用本用例摘要覆盖队友内容。
- 若这是团队首次 PR，可沿用根 README 指定标题：`[Keep][Team 17] Add fault-revealing tests`。
- 本用例的报告、脚本、图片、日志均在本模块内；队友后续创建平级模块，无需修改本模块。
- 团队成员信息在[团队根 README](../../README.md)，请组长提交前补齐真实名单。

## 可追加摘要

### white-box-01：搜索高亮改写笔记原文大小写

- 类型：白盒，依据 REQ-4.1、REQ-2.1；一个缺陷，四个检查点。
- 报告：`applications/keep/test/team-17/cases/white-box-01/README.md`。
- 脚本：`applications/keep/test/team-17/cases/white-box-01/regression.test.cjs`。
- 截图：该模块 `assets/01-before-search.png`、`assets/02-search-ST-actual.png`。
- 日志：该模块 `assets/white-box-01-node-test.txt`。

`highlightContent()` 将查询词 `q` 写入高亮可见文本，而不是保留原文匹配片段。用户提供的真实页面截图显示：原始标题 `study schedule`，搜索 `ST` 后显示为 `STudy schedule`。截图已原样纳入报告。另以函数级执行检查 `Study schedule` 搜索 `st`、`Reminder content` 搜索 `RE`，及搜索期间可见标题与笔记 region 名称的一致性。

基线已使用 `Study schedule` + `st`，但高亮断言采用 `/^st$/i`，且按未改变的可访问名称定位，不能发现可见标题的大小写改变。新增价值是大小写敏感输出比较、正文大写查询、截图对应组合和名称/可见标题关系断言，而非重复申报同一输入。

在仓库根目录执行（Node.js 18+，实测 v24.20.0；无第三方依赖、无需服务）：

```sh
node --test --test-reporter=tap applications/keep/test/team-17/cases/white-box-01/regression.test.cjs
```

迁移及补充 A4 后重新独立运行 3 次，均为 `tests 6 / pass 2 / fail 4 / exit 1`。4 个失败检查属于同一根因，仍只申报一个缺陷。失败是正确预期与目标实现不一致，不是环境准备失败。

证据区分：截图为用户提供的真实页面结果，脚本日志为实际源码函数级执行；未将截图说成本助手新跑的自动化截图，也未声称运行了参考系统或验证持久化数据被改写。未修改应用源码、基线或其他团队文件。

## 本用例链接（在仓库内阅读）

- [完整报告（含内嵌截图）](README.md)
- [脚本](regression.test.cjs)
- [证据来源](assets/README.md)
- [搜索前截图](assets/01-before-search.png)
- [实际结果截图](assets/02-search-ST-actual.png)
- [实测日志](assets/white-box-01-node-test.txt)

## 精确提交范围（由组长手动执行）

先确认当前仓库为自己的 Fork，`origin` 指向自己的 Fork。以下仅为操作说明，没有自动 commit/push。

```sh
# 在仓库根目录检查当前分支、改动和远程
 git status --short
 git remote -v

# 如需新建本用例分支，使用未占用名称；若已有团队分支，按组长安排操作
 git switch -c team-17/keep-search-case

# 失败退出码 1 为本用例当前的预期结果，不与后续命令用 && 串联
 node --test --test-reporter=tap applications/keep/test/team-17/cases/white-box-01/regression.test.cjs

# 仅暂存自己的用例模块
 git add applications/keep/test/team-17/cases/white-box-01/

# 本次初始化/改动的两个共享文件；后续其他模块无需反复改协作约定
 git add applications/keep/test/team-17/README.md
 git add applications/keep/test/team-17/CONTRIBUTING.md

# 确认没有混入已暂存的队友材料或源码
 git diff --cached --stat
 git diff --cached --check
 git commit -m "test(keep): add modular search-case regression with screenshots"
 git push -u origin team-17/keep-search-case
```

向 `code-philia/CS3604-software-testing` 的 `main` 发起 PR，或按团队既有 PR 流程合入。后续队友只新增自己的 `cases/<编号>/` 并追加团队索引，不改写本模块。不要执行 `git add .` 或无差别暂存整个 `team-17/`。
