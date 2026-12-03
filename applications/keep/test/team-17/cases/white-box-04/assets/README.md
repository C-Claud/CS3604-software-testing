# white-box-04 证据来源与边界

## 用户原始附件

原样复制本次收到的 PNG，没有编辑图片内容。两图中的标题为 `note for blank line`，不是自动化 fixture。

| 保存文件 | 原始附件 | 原始尺寸 | 画面内容 |
| --- | --- | --- | --- |
| [user-01-leading-blank-line.png](user-01-leading-blank-line.png) | 第一张 `image.png` | 2874 × 1632 | 编辑器中 `First line` 上方留有空行 |
| [user-02-reopened-without-blank-line.png](user-02-reopened-without-blank-line.png) | 第二张 `image.png` | 2930 × 1630 | 相同标题的编辑器正文上移，`First line` 出现在正文首行 |

两图尺寸不同，不用于像素级比较。它们辅助呈现空行变化，但不单独证明存储字符串已改变；精确值由独立自动化读取，不把手动附件说成脚本拍摄。

原图 SHA-256（复制后与附件原始字节逐一核对）：

```text
967f8bb3d5492c37b36e9f5db3754487d94c9380640f9c60d4b7d431082049a9  user-01-leading-blank-line.png
fcda8b4f26a797da803dfcd04acdd76c1f2a6e262f9f648669f1854a7e411434  user-02-reopened-without-blank-line.png
```

## 本次真实 UI 自动化证据

使用原始 Keep 服务、全新临时状态文件、独立 Chromium 上下文，视口 1280 × 720。笔记均通过 UI 创建；只有读取持久化值的辅助观测，不通过接口或文件写入预置笔记。

| 文件 | 含义 |
| --- | --- |
| [00-initial-editor-with-blank-line.png](00-initial-editor-with-blank-line.png) | 首次输入包含首个 LF 的正文，尚未关闭 |
| [01-saved-before-reopen.png](01-saved-before-reopen.png) | 首次保存后，卡片仍保留开头空行 |
| [02-reopened-editor-actual.png](02-reopened-editor-actual.png) | 重开编辑器，空行消失 |
| [03-after-close-and-reload.png](03-after-close-and-reload.png) | 不编辑关闭并重载，卡片显示丢失后的正文 |
| [observations.json](observations.json) | 首次输入、首次保存、重开、再次保存后的精确字符串，以及通过对照 |
| [execution.txt](execution.txt) | 最终脚本第 1 次运行的完整 TAP 输出、Node/Playwright 环境、被测源码提交、命令和退出码 |

`persistedBeforeReopen` / `storedAfterClose` 来自读取本测试实例自己的临时状态文件；该文件不是用户实际数据，也不会被提交。

最终版脚本独立执行 3 次，均为 `tests 1 / fail 1 / exit 1`。测试内普通多行对照通过，故失败不是所有多行都无法保存，也不是服务启动/依赖错误。日志仅清理行尾空格，不改实际值或断言结果。

## 运行方法

在仓库根目录：

```sh
node --test --test-reporter=tap applications/keep/test/team-17/cases/white-box-04/regression.test.cjs
```

默认运行后的截图和临时状态随测试清理。保留自己本轮证据时，设置 `KEEP_EVIDENCE_DIR` 到单独目录，勿覆盖此处已归档的用户原图。依赖说明见[测试报告](../README.md#7-自动化依赖与准确运行命令)。不运行 baseline，也不修改应用源码。
