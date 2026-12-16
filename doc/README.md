# 第二部分 · CLI 插件式重构迭代报告

交付范围为同一仓库的 `final` → `p2`。本次只做 CLI，不含 VSCode 或第三部分。历史设计见 [Phase 1 记录](phase1.md)。

## 运行与复核

使用 Node.js 20+、npm 和 Python 3.10+。在含两个标签及历史的完整检出中，从仓库根运行。运行 CLI 本身只需要 Node 和安装好的依赖。

```sh
npm ci
npm run check
node dist/main.js
node dist/main.js --config plugins.config.json
node dist/main.js --base
python doc/verify.py
python docs/metrics/generate.py
git diff --exit-code -- docs/metrics/README.md
```

三个启动命令分别运行一个交互会话，可用 EOF 结束。批处理可用 `node dist/main.js < doc/transcript/box.txt`（Bash），或在 PowerShell 中使用 `Get-Content -Encoding utf8 doc/transcript/box.txt | node dist/main.js`，中文输入需将 `$OutputEncoding` 设为 UTF-8。自动测试直接传入原始字节。

## 架构变化

[重构前 PlantUML](before.puml) 与 [重构后 PlantUML](after.puml) 可分别渲染。原先 CommandRouter 构造所有解析器，ShapeFactory 构造六个定义，读文件与创建命令各自实例化工厂。新增类型需要编辑既有分发表。现在 [Host](../src/host/Host.ts) 组装 Phase 1 能力，向命令、读取器、树展示和会话注入同一宿主实例的注册表视图。插件只使用公开的协议、领域对象和命令请求对象。普通图形保留访问者双分派，自定义叶子可走 visitShape，复合图形复用 Group 的遍历与几何操作。

[源码清单与度量](../docs/metrics/README.md) 记录分类行数和圈复杂度增量。首次度量在 `67ab52d`，当时使用文本估计。最终脚本对两棵 Git 树统一用锁定版本的 TypeScript AST 计数，避免把注释和字符串当分支。装配处新增的大部分决策来自配置校验、加载和失败隔离。内核仍承担事务与组合结构约束。代价是增加接口与适配代码，收益可以通过后续插件接入提交的差异直接检查。

## 扩展点清单

四个入口都经 [PluginContext.register](../src/cli/Plugin.ts) 暂存。除同类重名外，缺方法、非法名称以及命令或图形自报名与注册名不同均由 [Registry.install](../src/host/Registry.ts) 拒绝，报 `error: plugin failed to activate: <name> (invalid registration: <category>/<name>)`。运行期异常由 `src/cli/CliApplication.ts · run` 转为单行 `error: <message>` 写入 stderr，并继续读取下一行。

| 接口与职责 | 内核调用位置 | 实现 | 可选插件关闭及异常 |
|---|---|---|---|
| [ShapeProvider](../src/domain/ShapeDefinition.ts) 创建、导入与语法 | `src/domain/ShapeFactory.ts` 的 `create`、`createFromSvg`、`getSyntax` | `src/domain/definitions` 下 Rect、Circle、Ellipse、Line、TextShape、Group 六个 Definition，另有 BoxProvider | 六类保留。创建未知类型报 `unknown shape type: <type> (is the plugin loaded?)`。未知组合标记回退到原标签。结构损坏报 `invalid box`，不会替换会话 |
| [Command](../src/cli/CommandParser.ts) 提供名称、语法和解析后的请求 | `src/cli/CommandRouter.ts` 的 `parse`、`getHelp`；`CliApplication.executeLine` 调用请求 | `src/cli/parsers` 的 19 个命令解析器、Stats、DirectoryCommand | 未安装不列入 help，调用报 `unknown command: <name>`。多余参数由 TokenCursor.expectEnd 拒绝 |
| [AttributeHandler](../src/domain/Extensions.ts) 定义属性语义 | `src/commands/SetCommand.ts · apply` | BoxAttributes 处理 fill 和 label | 缺省走 Shape.setAttribute 白名单。未知属性报 `unknown attribute: <attr>`，多重命中报 `ambiguous attribute: <attr>`，执行失败回滚并上报原错误 |
| [TreeDecorator](../src/domain/Extensions.ts) 保存基线、返回单行后缀 | `src/application/CommandExecutor.ts · replaceDocument`，`src/presentation/TreeFormatter.ts · format / appendChildren / suffix` | BoxLabel、ModifiedStar | 无标签时完全保留原行，不追加空格。非字符串或含换行的标签报 `invalid tree label` |

CLI 的 Command 负责语法与请求，原 `src/commands/Command.ts` 负责应用层编辑执行。查询不提交给 CommandHistory。stats 对画布子项反向入栈，按深度优先次序取出，以 Map 的首次插入顺序统计叶子。容器只计数量，空画布输出 `(total 0, containers 0)`。

## 装配与插件包

**方式 A** 在 [src/main.ts](../src/main.ts) 的数组增加模块标识及有类型检查的 `load: () => import(...)`，重新构建。宿主需要包清单，方式 A 不读取配置内容。**方式 B** 用 `--config` 指定 JSON，只在配置数组中新增包。两种方式都调用 [Loader.load](../src/host/Loader.ts) 与 Registry.install，使用相同的默认导出及注册顺序。`--base` 跳过可选包，等价于 [空配置](transcript/base.json)。

```json
{
  "plugins": [
    { "module": "./src/plugins/box", "options": {} },
    { "module": "./src/plugins/box-label" },
    { "module": "./src/plugins/tree-star", "enabled": false }
  ]
}
```

配置文件是含 plugins 数组的对象。每项仅接受非空 module 字符串、可选布尔 enabled 和可选对象 options。相对路径从配置文件的目录解析，包名由 Node createRequire 解析入口，再按文件 URL 动态导入。请使用带 package.json 的包目录或已安装的包，入口须支持 Node 的 require.resolve 解析。仓库内包用 main 指向 `dist/plugins/<目录>/index.js`，需先编译并保留源包清单。options 原样传给 `activate(ctx, options)`，省略为 undefined。当前五个包无必填选项。完整顺序见 [plugins.config.json](../plugins.config.json)。

例如 [box 清单](../src/plugins/box/package.json) 声明 `shapes: ["box"]` 与 `attributes: ["box-attributes"]`。默认导出提供 activate，在其中同步或异步完成注册。插件对象拥有自己的状态。扩展代码与 CLI 共享进程，注册事务仅隔离注册表，不隔离任意文件写入等外部副作用。

## ADR 1 · 属性修改与历史

处理器只接收公开 Shape、属性名和值。handles 必须纯读，按注册顺序询问所有处理器，多个命中在写入前拒绝。BoxAttributes 通过 instanceof 和 Box 的 fillPanel、setTitle 访问封装部件。apply 只能同步修改目标子树内可快照的属性，可返回更新与撤销文案。无命中时只捕获目标自身并沿用旧规则。

命中时先捕获整棵目标子树的属性，包括原来缺省的样式。成功后再捕获一次。undo 与 redo 恢复前后快照，避免重新运行插件。部分写入后抛错立即恢复前态并向外抛出，禁止再走默认写入。CommandHistory 只在 execute 成功返回后入栈并清空 redo。空间成本与目标子树属性数量成正比。测试同时覆盖多部件单次撤销、多重命中和已有 redo 时失败。

## ADR 2 · 组合图形与 SVG 往返

Box 继承 Group，默认蓝色 `#4a90d9`，标题位置为 `(x + 20, y + h/2 + 5)`。两个必要直接子节点的 ID 为 `<id>-rect`、`<id>-label`。SvgDocument.insert 在挂接前检查整棵子树与全局索引。允许嵌套、收编、移动、整棵删除及同父排序。删除、跨父移动或单独收编必要部件均在写入前由 assertCanDetach 拒绝，canUngroup 返回 false。

写入为 `<g id="n" data-kind="box">`。读回时先全局保留 ID，发现重复立即拒绝。按 data-kind 查找与 SVG 标签兼容的提供者，存在时校验直接部件类型和 ID，缺失或类型错误拒绝整个读入。新文档完整构造后才替换会话。未安装时按普通 g 保留子树，失去专用属性与结构保护，重新保存时不保留该标记。

## ADR 3 · 树标签与保存点

init、成功 read 和 save 建立基线。ModifiedStar 实例记录画布大小、根次序与各节点的类型、显式属性、父 ID、直接子项顺序。新节点立即标星，子树变化向祖先传播至根。undo 回到保存点星号消失，redo 再显示。保存失败不重置基线。按注册顺序用一个空格连接非空标签，默认 `g#n1 (box) *`。标签互不依赖。每次展示重新比较内容，避免监听所有编辑事件，深层链状树会重复遍历子树。

## ADR 4 · 清单校验与失败隔离

先完整检查配置结构，再按数组顺序处理。enabled 为 false 时跳过解析及求值。每个包先暂存，activate 成功后按类别和名称比较集合，缺省类别为空，顺序无关。比较通过才提交本包。失败保留先前已成功的包并继续。错误格式如下。

```text
error: invalid plugin config
error: plugin not found: <module>
error: plugin has no default export: <module>
error: plugin manifest mismatch: <name> (declared: …, registered: …)
error: plugin failed to activate: <name> (<reason>)
error: duplicate registration: <category>/<name>
```

配置无效只启动内置功能。入口已解析但执行或依赖导入失败按激活失败报告。清单差异用排序后的 `类别/名称` 列表显示。

## dir 的适配器设计

[DirectoryCommand](../src/plugins/dir/DirectoryCommand.ts) 是客户，Directory 是目标接口，current 和 entries 只描述目录路径与直接条目。[NodeDirectory](../src/plugins/dir/NodeDirectory.ts) 是对象适配器，把 process.cwd 与 fs.readdirSync 的 Dirent 转为名称和目录标志。命令可注入测试替身。符号链接及其他非目录项统一显示为 `[FILE]`，不访问目标。目录在前，同组按 UTF-16 码元顺序，保留隐藏项，标记后两个空格。空目录显示 `(empty directory)`。读取失败报 `error: cannot read directory: <path>`。命令无需文档，不改变工作目录或历史。

## 过程与验收证据

| 节点 | 提交与检查 |
|---|---|
| 框架 | `67ab52d`，151 项原有回归及属性、加载事务测试。测试夹具改由 Host 注入，历史未跟踪的会话改从 doc/transcript 读取 |
| 命令 | `c8d3fb3` 代码接入 stats，`79db6e5` 配置接入 dir 并启用 stats，`6b702ea` 补齐 dir 代码装配及双路径会话。架构测试只为目录适配器开放 node:fs |
| 复合图形 | 共同父提交 `3925a19`。`420f98a`（codex/box-code）新增插件并只改 src/main.ts，`7895954`（main）新增同包并只改 plugins.config.json。两边均增加独立测试和 box 输入。`3b19f9b` 合并并固定输出 |
| 标签 | `ccdb53d` 接入类型标签，`2c78c53` 接入星号。分别增加插件、两种装配入口、独立测试并更新预期树输出，内核和渲染器无变化 |
| 收尾 | `f26fcaf` 统一延迟导入并补充跨插件验收。最终报告与度量随 p2 提交。全程未更改依赖和锁文件 |

```sh
git diff --name-status 420f98a^ 420f98a
git diff --name-status 7895954^ 7895954
git diff 7895954^ 7895954 -- src ":(exclude)src/plugins/box/**"
git diff ccdb53d^ 2c78c53 -- src/presentation src/domain src/cli src/host
rg -n "import|require|switch" src/host/Loader.ts
```

[verify.py](verify.py) 检查路径存在、A/B 差异范围及两个包完全相同，并在临时目录从 final 编译、比较基础会话。Loader 中只按入口路径加载，具体包选择位于 main 或配置。新包的 package.json 仅提供名称、入口、模块类型与清单。

[双装配测试](../tests/assembly.test.mjs) 使用 [会话目录](transcript/) 中 cli-1、flowchart、box、commands 的纯输入及独立 stdout/stderr。前两组禁用插件与 final 比较，后两组使用完整装配。命令会话固定目录内容为 docs、.hidden、other.svg，日志只在内存，保存型会话在第二次运行前移除产物以恢复初始状态。cli-1 的两条错误为预期行为。box 保存 8 个元素，树输出包含未保存标签。

按需单独运行 `node --test tests/dir.test.mjs`，文件名可替换为 stats、box、box-label、star、extensions、plugin-cli、assembly 对应的 .test.mjs。dir 覆盖测试替身与临时真实目录，extensions 覆盖异常回滚与后续插件，plugin-cli 覆盖禁用、无效配置和跨插件集成。`npm run check` 包含上述测试及 Phase 1 回归。
