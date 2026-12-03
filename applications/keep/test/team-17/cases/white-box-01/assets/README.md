# white-box-01 证据清单

## 1. 用户提供的真实页面截图

这两张 PNG 来自本次用户附件，按原始字节复制保存，没有裁剪、重绘、标注或修改图片内容。不是本助手新拍摄的截图，也不是参考系统截图。

| 文件 | 原始附件名 | 原始像素尺寸 | 可直接观察到的事实 |
| --- | --- | --- | --- |
| [01-before-search.png](01-before-search.png) | `9ce0c2f6297ba63c0cf5f02210d6edf3.png` | 2316 × 1106 | Search 为空；笔记标题是 `study schedule` |
| [02-search-ST-actual.png](02-search-ST-actual.png) | `b39d21e30d30dd606f004388940fc7be.png` | 2392 × 1292 | Search 是 `ST`；高亮为 `ST`；完整标题显示 `STudy schedule` |

两图的原始尺寸不同，适用于文字行为对比，不用于布局或像素级对比。截图中的笔记未带隔离后缀；自动化 A4 用带后缀的同类输入复现同一根因，不能将后缀描述成截图里已有的内容。

截图不展示 DOM/Accessibility 面板，因此不单独证明 `aria-label` 的值；也不覆盖 `Reminder content` / `RE` 或清空后恢复的场景。报告对这些检查的证据来源另有说明。

原始字节校验（SHA-256）：

```text
d0e8a46c1ef6adaf1e484c80ca717ee88dbc54a987c9b4d5fc85cc84dbc3fc20  01-before-search.png
b1461a15da647853f067c29c65bce626c79b41f260ab392596539ed784ebdef3  02-search-ST-actual.png
```

## 2. 函数级自动化日志

[white-box-01-node-test.txt](white-box-01-node-test.txt) 是对迁移后的脚本重新执行生成的完整 TAP 输出，包含源码提交号、Node.js 环境、命令、退出码、实际/预期及失败统计。提交前仅清理日志行尾空格以通过 Git 空白检查，测试内容、实际值和结果未改写。

在仓库根目录运行：

```sh
node --test --test-reporter=tap applications/keep/test/team-17/cases/white-box-01/regression.test.cjs
```

当前实现的结果为 6 个检查、4 个失败、2 个对照通过，退出码 1：

- A1：`Study schedule` 搜索 `st`，期望保留片段 `St`。
- A2：`Reminder content` 搜索 `RE`，期望保留片段 `Re`。
- A3：搜索状态下，笔记可见标题应与 region 名称一致。
- A4：对应截图的 `study schedule` 搜索 `ST` 组合，期望保留片段 `st`。
- 对照：空查询和大小写一致查询保持原文。

独立运行 3 次均得到上述结果；本文件夹保留第 1 次完整日志。它是执行实际源码渲染函数得到的证据，不是浏览器端到端、持久化或参考系统实测。所有检查属于同一个缺陷，不能按失败断言数量重复申报。
