# CLI 验收记录

[返回迭代报告](README.md) · [度量结果](../docs/metrics/README.md) · [会话文件](transcript/)

本次复核使用 Windows、Node.js 20.17.0，运行代码与测试对应 `p2`（`5ad4c8b`）。在仓库根执行 `npm ci` 和 `npm run check`。实测类型检查通过，**168 项测试通过，失败 0，跳过 0**。以下命令均使用构建后的 dist。

## 一分钟手动演示

运行 `node dist/main.js`，逐行输入下列命令。整个演示不写入文件。

```text
dir
init
create box n1 120 100 160 60 "开始"
set n1 fill #f5a623
set n1 label "处理数据 v2"
stats
tree
undo
tree n1
redo
tree n1
```

观察三处结果。初始化前就能列目录。统计显示 `rect: 1  text: 1  (total 2, containers 1)`。树中出现 `g#n1 (box) *`，撤销只把标题恢复为“开始”，填色仍为 `#f5a623`，重做后标题再次变为“处理数据 v2”。

## 自动验收结果

可在构建后用 `node --test tests/box.test.mjs` 单独复跑任一测试文件。下表的结果来自本次全量测试和历史校验。

| 目的 | 操作或测试入口 | 预期 | 实测 |
|---|---|---|---|
| 兼容性 | [verify.py](verify.py) 重新编译 final，回放 cli-1 和 flowchart | 禁用插件后 stdout、stderr 均与 final 相同 | 两组逐字节一致，cli-1 含两条预期错误 |
| 双装配 | [assembly](../tests/assembly.test.mjs) 在相同目录运行 A、B | 两种装配与各自预期文件一致 | 四组通过，[box 输出](transcript/box.stdout.txt) 显示保存 8 个元素 |
| 查询命令 | [stats](../tests/stats.test.mjs)、[dir](../tests/dir.test.mjs)、[集成](../tests/plugin-cli.test.mjs) | 叶子按首次出现排序，目录不递归，查询不占历史 | 两层 box 统计为 4 个叶子和 2 个容器，目录替身与真实目录均通过，失败后仍能 redo |
| 组合结构 | [box](../tests/box.test.mjs) 测派生 ID、移走部件与读回 | 冲突及损坏输入不能破坏原文档 | 冲突和非法拆分均被拒绝，未装插件时按 g 读回 |
| 属性事务 | [extensions](../tests/extensions.test.mjs) 在写入两部件后抛错 | 文档与两栈不变，多重命中拒绝 | 树及历史状态与执行前相同，原 redo 可执行 |
| 标签 | [star](../tests/star.test.mjs)、[box-label](../tests/box-label.test.mjs) 测保存、编辑、撤销及重做 | 标星反映当前差异，类型标签独立 | 保存后清星，再编辑标星，undo 清星，redo 恢复 |
| 加载隔离 | [extensions](../tests/extensions.test.mjs)、[集成](../tests/plugin-cli.test.mjs) 注入无效配置和失败包 | 失败包不留注册，后续包可用 | 六类错误及依赖缺失均按预期处理，后续标签生效 |

双装配测试使用 [基础输入](transcript/cli-1.txt)、[流程图 A](transcript/flowchart.txt)、[流程图 B](transcript/box.txt) 和 [新增命令](transcript/commands.txt)。输入与预期输出分开保存。目录会话固定包含 docs、.hidden、other.svg，输出仅在内存比较。保存型会话在第二次运行前移除第一次生成的文件。

## Git 历史和度量复核

需 Python 3.10+，并使用包含 final、p2 标签及两个演示提交的完整克隆。以下命令在仓库根运行。

```sh
python doc/verify.py
python docs/metrics/generate.py
git diff --exit-code -- docs/metrics/README.md
```

本次实测，排除新增插件、文档与测试后，A 只改 `src/main.ts`，B 只改 `plugins.config.json`，两次新增的 box 包内容相同。重新生成度量后 Git 差异为空。
