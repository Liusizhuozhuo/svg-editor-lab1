# 第二部分 · CLI 插件式重构迭代报告

交付范围为同一仓库的 `final` → `p2`。本次只做 CLI，不含 VSCode 或第三部分。历史设计见 [Phase 1 记录](phase1.md)。

## 快速验收

**168 项测试全部通过**。先看 [验收表与复现步骤](cli-acceptance.md)，或直接对照 [流程图 B 输入](transcript/box.txt) 和 [实际核对过的输出](transcript/box.stdout.txt)。本次补充文档位于 main，验收基线为 `p2`，源码与测试未变。

使用 Node.js 20+ 和 npm，在仓库根目录运行。最后一条命令启动配置装配的交互会话，输入 `help` 可查看插件命令，EOF 退出。

```sh
npm ci
npm run check
node dist/main.js --config plugins.config.json
```

## 架构变化

**Phase 1** 的 CommandRouter 构造 19 个解析器，ShapeFactory 构造六个图形定义。添加命令或图形需要编辑对应模块。[查看 PlantUML](before.puml)

![重构前，路由器和工厂直接创建具体实现](before.png)

**Phase 2** 由 [Host](../src/host/Host.ts) 组装内置能力，Loader 加载可选包。创建命令与 SVG 读取器共用同一工厂。图中实线表示主要调用或装配关系，空心三角指向插件实现的接口。为突出四个扩展点，省略了两期共用的历史与文件读写细节。[查看 PlantUML](after.puml)

![重构后，四个内核调用者通过绿色接口访问插件](after.png)

## 设计模式与验证方法

| 设计 | 在本项目中如何工作 | 怎么验证 |
|---|---|---|
| 命令模式 | CommandRouter 找到解析器，ParsedCommand 封装请求。`set` 再把 SetCommand 交给 CommandHistory，`stats` 和 `dir` 直接返回查询结果 | 创建图形后运行 `stats` 再 `undo`，被撤销的是创建操作 |
| 装饰器模式 | TreeFormatter 按注册顺序给原始行追加标签。经典装饰器逐层包装同一接口，这里用有序列表组合后缀，插件只需实现 label | 关闭星号插件后，`g#n1 (box)` 仍保留类型标签 |
| 适配器模式 | DirectoryCommand 依赖 Directory，NodeDirectory 把 Node 的目录项转换成名称与目录标志，命令负责排序和输出 | [目录测试](../tests/dir.test.mjs) 同时使用替身与真实目录 |
| 开闭原则 | 新图形的创建、读回和属性语义放在插件包内。扩展已有协议时，变动集中在包及装配入口 | [代码装配提交](https://github.com/Liusizhuozhuo/svg-editor-lab1/commit/420f98a) 和 [配置装配提交](https://github.com/Liusizhuozhuo/svg-editor-lab1/commit/7895954) 均未改动内核 |

### 如何解读度量

[文件清单与统计](../docs/metrics/README.md) 使用同一套 TypeScript AST 规则重算两个标签。总行数增加 470 行，圈复杂度合计增加 181，其中装配处增加 76、插件增加 72、内核增加 33。

- **装配处**的 Loader 与 Registry 合计贡献 63，主要负责配置检查、模块解析、冲突检测和激活回滚。集中处理这些分支可以让两种装配共用一套失败规则。
- **内核**的 SetCommand 从 7 增至 19，增加了处理器匹配、子树快照和失败恢复。TreeFormatter 从 7 增至 12，增加标签组合及输出校验。
- **评价**：总复杂度确实上升。可核验的收益是后续接入 box 和两个标签时，内核无需再改。文件级合计包含新增函数的基数，不能据此推断单个函数更难维护。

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

- **背景**：一次 `set` 可能写入多个子部件，失败时还要保留已有的 redo。
- **备选**：按优先级取首个处理器、串行组合，或拒绝多重命中。
- **决策**：按注册顺序调用纯读的 handles。零命中沿用原白名单，多个命中在写入前拒绝。唯一命中时，apply 只能同步修改目标子树的可快照属性。BoxAttributes 通过 instanceof 识别 Box，调用 fillPanel 或 setTitle。
- **理由**：拒绝歧义可避免加载顺序悄悄改变语义。执行前后各保留一次属性快照，undo 和 redo 可整体恢复，无需重跑插件。
- **影响**：部分写入后抛错立即恢复前态，不再尝试默认写入。CommandHistory 只在成功后入栈并清空 redo。快照空间随子树属性数增长。[事务测试](../tests/extensions.test.mjs)

## ADR 2 · 组合图形与 SVG 往返

- **背景**：Box 继承 Group，保存为 `<g id="n" data-kind="box">`。有的环境没有插件，有的文件缺少必要部件。
- **备选**：一律拒绝、全部按普通分组读取，或区分插件缺失与结构损坏。
- **决策**：未安装时回退为普通 g。已安装时要求直接子节点 `<id>-rect` 和 `<id>-label` 类型正确，否则拒绝整次读入并保留原会话。全局重复 ID 始终拒绝。
- **理由**：无插件也能查看完整子树。已知类型的残缺结构若静默降级，用户可能直到编辑时才发现异常。
- **影响**：普通组重新保存会丢失专用标记。创建时 SvgDocument.insert 检查整棵子树 ID；默认填充 `#4a90d9`，标题位于 `(x + 20, y + h/2 + 5)`。允许嵌套、移动和整棵删除。assertCanDetach 拒绝单独删除、跨父移走或重新收编必要部件，canUngroup 拒绝拆组。[往返与边界测试](../tests/box.test.mjs)

## ADR 3 · 树标签与保存点

- **背景**：撤销后，用户需要知道当前内容与上次保存是否一致。
- **备选**：记录发生过的编辑，或对比当前内容与保存点。
- **决策**：init、成功 read 和 save 建立基线。ModifiedStar 实例保存画布尺寸、根次序、节点类型、显式属性、父 ID 和子项顺序。新节点立即标星，变化向祖先传播至根。按注册顺序用单个空格拼接，默认显示 `g#n1 (box) *`。
- **理由**：折叠查看父节点也能发现子树变化，撤销回保存点时星号自然消失。
- **影响**：redo 后星号重现，保存失败不重置基线。展示深层链状树时会重复遍历子树。[状态测试](../tests/star.test.mjs)

## ADR 4 · 清单校验与失败隔离

- **背景**：插件可能只注册部分功能就抛错，或者实际注册与清单不符。
- **备选**：直接写正式表后逐项撤销，或暂存整个包再提交。
- **决策**：先检查完整配置，按数组顺序加载，跳过 enabled 为 false 的项。每包暂存注册，检查同类重名。activate 成功后按类别和名称比较集合，缺省类别为空，通过才提交。
- **理由**：只有激活结束才能看全本包的实际贡献。暂存可以避免失败包覆盖已启用的实现。
- **影响**：配置无效时只启用内置能力。单包失败保留先前成功的包并继续加载。已找到入口但执行或导入依赖失败时报告激活失败。注册事务无法撤销插件自行产生的外部副作用。[加载测试](../tests/extensions.test.mjs)

<details>
<summary>展开查看六类启动错误</summary>

```text
error: invalid plugin config
error: plugin not found: <module>
error: plugin has no default export: <module>
error: plugin manifest mismatch: <name> (declared: …, registered: …)
error: plugin failed to activate: <name> (<reason>)
error: duplicate registration: <category>/<name>
```

</details>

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
