# Team 17 — Keep 测试提交索引

## 团队成员

- 组长网站用户名：**CClaud**（来源：仓库根 README；不将其推定为 GitHub 用户名）。
- 组员：王辰骏、吴思衡、江宜阳。

## 用例索引

每个缺陷使用独立目录。新增测试时保留已有行，只追加自己的用例；本文不代替各用例的完整报告。

| 编号 | 缺陷摘要 | 方法 | 需求 | 报告与证据 | 独立自动化入口 |
| --- | --- | --- | --- | --- | --- |
| white-box-01（缺陷 A） | 搜索高亮改写原文大小写 | 白盒 | REQ-4.1、REQ-2.1 | [报告（含真实页面截图）](cases/white-box-01/README.md) | [regression.test.cjs](cases/white-box-01/regression.test.cjs) |
| black-box-01 | 从归档页搜索找不到活动笔记 | 黑盒 | REQ-4.1 | [报告与证据](cases/black-box-01/README.md) | 手工复现 |
| black-box-02 | 清空回收站后撤销误报成功 | 黑盒 | REQ-2.4、REQ-2.5 | [报告与证据](cases/black-box-02/README.md) | 手工复现 |
| white-box-02 | 回收站内的正文修改会持久化 | 白盒 | REQ-2.5 | [报告与证据](cases/white-box-02/README.md) | 手工复现 |
| white-box-03 | 切换侧栏标签后旧关键词仍过滤笔记 | 白盒 | REQ-3.2、REQ-4.1 | [报告与证据](cases/white-box-03/README.md) | 手工复现 |
| white-box-04（缺陷 B） | 重开并关闭编辑器丢失正文首个换行 | 白盒 | REQ-2.2、REQ-2.3 | [报告与真实截图](cases/white-box-04/README.md) | [regression.test.cjs](cases/white-box-04/regression.test.cjs) |
| black-box-03 | 调色盘在归档并进入 Archived 后仍然残留 | 黑盒 | REQ-2.6、REQ-2.7、REQ-1.1 | [报告与自动化证据](cases/black-box-03/README.md) | [repro.spec.ts](cases/black-box-03/repro.spec.ts) |
| black-box-04 | More options 菜单在归档并进入 Archived 后仍然残留 | 黑盒 | REQ-2.6、REQ-2.4、REQ-2.8、REQ-1.1 | [报告与自动化证据](cases/black-box-04/README.md) | [repro.spec.ts](cases/black-box-04/repro.spec.ts) |

> 后续用例在这里追加一行，不改写已有用例目录或把多个缺陷混进同一份报告。

## 目录组织

```text
team-17/
├── README.md                    # 团队成员及用例索引（共享）
├── CONTRIBUTING.md              # 模块边界、编号、提交约定（共享）
└── cases/
    ├── white-box-01/            # 缺陷 A：搜索高亮改写原文大小写
    ├── white-box-02/            # 回收站内的正文修改会持久化
    ├── white-box-03/            # 切换侧栏标签后旧关键词仍过滤笔记
    ├── white-box-04/            # 重开编辑器丢失正文首个换行
    ├── black-box-01/            # 从归档页搜索找不到活动笔记
    ├── black-box-02/            # 清空回收站后撤销误报成功
    ├── black-box-03/            # 调色盘在归档并进入 Archived 后残留
    └── black-box-04/            # More options 菜单在归档并进入 Archived 后残留
```

每个用例目录自带 `README.md`、可选的自动化脚本/`PR-description.md` 与 `assets/` 证据。新增用例另建平级目录，按团队协调的编号创建，不创建空用例或预留占位报告。

## 运行方式

各用例自行注明依赖、命令及预期退出码，不要求队友迁就统一测试框架，也不改仓库根配置或基线测试。

缺陷 A 在**仓库根目录**运行：

```sh
node --test --test-reporter=tap applications/keep/test/team-17/cases/white-box-01/regression.test.cjs
```

该用例无需第三方依赖或服务；当前实现预期 `tests 6 / pass 2 / fail 4 / exit 1`。4 个失败是同一缺陷的检查点，仍只申报一个缺陷。用户提供的真实页面截图与函数级自动化日志分别注明来源，不混称为端到端实测。

black-box-03 与 black-box-04 使用仓库自带白盒工作台的 Playwright 环境，在**仓库根目录**运行：

```sh
node tools/whitebox-demo/cli.mjs list --app keep
node tools/whitebox-demo/cli.mjs run --app keep --source frontend/app.js --test 74581221dbe0
node tools/whitebox-demo/cli.mjs run --app keep --source frontend/app.js --test a3d8b5ee6e57
```

需要先按 `tools/whitebox-demo/DEPLOYMENT.md` 准备 Node.js 与 Chromium。当前实现预期两条用例均为 `failed; coverage=collected`：black-box-03 在 Archived 中仍能找到 `Background color` 调色盘，black-box-04 在 Archived 中仍能找到 `More options` 菜单；失败属于业务断言不一致，不是环境错误。

协作规范见 [CONTRIBUTING.md](CONTRIBUTING.md)；white-box-01、black-box-03、black-box-04 的增量说明分别见 [white-box-01/PR-description.md](cases/white-box-01/PR-description.md)、[black-box-03/PR-description.md](cases/black-box-03/PR-description.md) 和 [black-box-04/PR-description.md](cases/black-box-04/PR-description.md)。仅提交本团队测试材料，不修改应用源码、基线或其他团队文件。
