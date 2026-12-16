# SVG Editor Lab1 · CLI Phase 2

在 Node.js 20+ 环境下，从仓库根目录运行以下命令。

```sh
npm ci
npm run check
node dist/main.js
```

默认按代码装配 19 条原有命令、六种基础图形，以及 `stats`、`dir`、`box` 和两个树标签。输入 `help` 查看语法。`node dist/main.js --config plugins.config.json` 按配置加载，`node dist/main.js --base` 仅启用 Phase 1 能力。

```text
dir
init
create box n1 120 100 160 60 "开始"
set n1 fill #f5a623
set n1 label "处理数据 v2"
stats
tree
save demo.svg
```

- [第二部分迭代报告、设计决策与验收步骤](doc/README.md)
- [由 Git 历史生成的度量](docs/metrics/README.md)
- [Phase 1 任务书](phase_cli_1.md) 与 [历史设计记录](doc/phase1.md)
- [GitHub 仓库](https://github.com/Liusizhuozhuo/svg-editor-lab1)

本项目读写指定 SVG 子集，保留图形、显式样式与顺序。外部 CSS、transform、DTD 和任意 SVG 元素不在支持范围。插件与 CLI 在同一进程运行，只加载可信代码。
