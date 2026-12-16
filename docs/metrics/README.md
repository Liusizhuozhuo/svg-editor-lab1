# CLI 源码度量

范围为 Git 树中 src 下的 TypeScript 运行源码，排除测试、依赖、产物与 VSCode。两期都把命令解析器与图形定义按插件职责归类。行数含空行和注释。圈复杂度按 TypeScript AST 统计，每个有实现的函数、方法、构造器、访问器和箭头函数基数 1。if、循环、catch、非 default 的 case、三元、逻辑短路及其赋值各加 1，含模块级决策。类型声明、字符串和注释不计。两期使用同一个算法。

| 模块 | final 行 | 本期行 | Δ 行 | final CC | 本期 CC | Δ CC |
|---|---:|---:|---:|---:|---:|---:|
| 内核 | 2046 | 2091 | +45 | 583 | 616 | +33 |
| 装配处 | 6 | 200 | +194 | 0 | 76 | +76 |
| 插件 | 411 | 642 | +231 | 118 | 190 | +72 |
| 总计 | 2463 | 2933 | +470 | 701 | 882 | +181 |

## 本期

| 文件 | 分类 | 职责 | 行 | CC |
|---|---|---|---:|---:|
| `src/application/CommandExecutor.ts` | 内核 | 会话与历史 · Command Executor | 61 | 18 |
| `src/application/CommandHistory.ts` | 内核 | 会话与历史 · Command History | 62 | 11 |
| `src/application/EditorSession.ts` | 内核 | 会话与历史 · Editor Session | 22 | 4 |
| `src/cli/CliApplication.ts` | 内核 | 输入解析与分派 · Cli Application | 44 | 10 |
| `src/cli/CommandParser.ts` | 内核 | 输入解析与分派 · Command Parser | 10 | 0 |
| `src/cli/CommandRouter.ts` | 内核 | 输入解析与分派 · Command Router | 27 | 7 |
| `src/cli/ParsedCommand.ts` | 内核 | 输入解析与分派 · Parsed Command | 7 | 2 |
| `src/cli/Plugin.ts` | 内核 | 输入解析与分派 · Plugin | 16 | 0 |
| `src/cli/Token.ts` | 内核 | 输入解析与分派 · Token | 10 | 4 |
| `src/cli/TokenCursor.ts` | 内核 | 输入解析与分派 · Token Cursor | 26 | 8 |
| `src/cli/Tokenizer.ts` | 内核 | 输入解析与分派 · Tokenizer | 44 | 16 |
| `src/cli/parsers/AddToCommandParser.ts` | 插件 | 输入解析与分派 · Add To Command Parser | 16 | 4 |
| `src/cli/parsers/BackCommandParser.ts` | 插件 | 输入解析与分派 · Back Command Parser | 15 | 4 |
| `src/cli/parsers/CanvasCommandParser.ts` | 插件 | 输入解析与分派 · Canvas Command Parser | 16 | 8 |
| `src/cli/parsers/CreateCommandParser.ts` | 插件 | 输入解析与分派 · Create Command Parser | 31 | 10 |
| `src/cli/parsers/DeleteCommandParser.ts` | 插件 | 输入解析与分派 · Delete Command Parser | 15 | 4 |
| `src/cli/parsers/FrontCommandParser.ts` | 插件 | 输入解析与分派 · Front Command Parser | 15 | 4 |
| `src/cli/parsers/GroupCommandParser.ts` | 插件 | 输入解析与分派 · Group Command Parser | 16 | 5 |
| `src/cli/parsers/HelpCommandParser.ts` | 插件 | 输入解析与分派 · Help Command Parser | 13 | 5 |
| `src/cli/parsers/InitCommandParser.ts` | 插件 | 输入解析与分派 · Init Command Parser | 17 | 6 |
| `src/cli/parsers/MoveCommandParser.ts` | 插件 | 输入解析与分派 · Move Command Parser | 17 | 4 |
| `src/cli/parsers/ReadCommandParser.ts` | 插件 | 输入解析与分派 · Read Command Parser | 15 | 4 |
| `src/cli/parsers/RedoCommandParser.ts` | 插件 | 输入解析与分派 · Redo Command Parser | 12 | 4 |
| `src/cli/parsers/SaveCommandParser.ts` | 插件 | 输入解析与分派 · Save Command Parser | 15 | 5 |
| `src/cli/parsers/ScaleCommandParser.ts` | 插件 | 输入解析与分派 · Scale Command Parser | 16 | 4 |
| `src/cli/parsers/SetCommandParser.ts` | 插件 | 输入解析与分派 · Set Command Parser | 19 | 5 |
| `src/cli/parsers/ShowCommandParser.ts` | 插件 | 输入解析与分派 · Show Command Parser | 15 | 5 |
| `src/cli/parsers/TreeCommandParser.ts` | 插件 | 输入解析与分派 · Tree Command Parser | 15 | 6 |
| `src/cli/parsers/UndoCommandParser.ts` | 插件 | 输入解析与分派 · Undo Command Parser | 12 | 4 |
| `src/cli/parsers/UngroupCommandParser.ts` | 插件 | 输入解析与分派 · Ungroup Command Parser | 15 | 4 |
| `src/commands/AddToCommand.ts` | 内核 | 可撤销编辑 · Add To Command | 12 | 2 |
| `src/commands/BackCommand.ts` | 内核 | 可撤销编辑 · Back Command | 12 | 2 |
| `src/commands/Command.ts` | 内核 | 可撤销编辑 · Command | 6 | 0 |
| `src/commands/CommandResult.ts` | 内核 | 可撤销编辑 · Command Result | 5 | 2 |
| `src/commands/CreateCommand.ts` | 内核 | 可撤销编辑 · Create Command | 40 | 7 |
| `src/commands/DeleteCommand.ts` | 内核 | 可撤销编辑 · Delete Command | 12 | 2 |
| `src/commands/EditCommand.ts` | 内核 | 可撤销编辑 · Edit Command | 45 | 7 |
| `src/commands/FrontCommand.ts` | 内核 | 可撤销编辑 · Front Command | 12 | 2 |
| `src/commands/GroupCommand.ts` | 内核 | 可撤销编辑 · Group Command | 15 | 2 |
| `src/commands/MoveCommand.ts` | 内核 | 可撤销编辑 · Move Command | 53 | 8 |
| `src/commands/ScaleCommand.ts` | 内核 | 可撤销编辑 · Scale Command | 49 | 7 |
| `src/commands/SetCommand.ts` | 内核 | 可撤销编辑 · Set Command | 67 | 19 |
| `src/commands/StructuralEditCommand.ts` | 内核 | 可撤销编辑 · Structural Edit Command | 31 | 3 |
| `src/commands/UndoableCommand.ts` | 内核 | 可撤销编辑 · Undoable Command | 8 | 0 |
| `src/commands/UngroupCommand.ts` | 内核 | 可撤销编辑 · Ungroup Command | 11 | 2 |
| `src/domain/AttributeSnapshot.ts` | 内核 | 图形与文档 · Attribute Snapshot | 5 | 2 |
| `src/domain/DocumentStructureSnapshot.ts` | 内核 | 图形与文档 · Document Structure Snapshot | 10 | 4 |
| `src/domain/DomainError.ts` | 内核 | 图形与文档 · Domain Error | 7 | 1 |
| `src/domain/Extensions.ts` | 内核 | 图形与文档 · Extensions | 12 | 0 |
| `src/domain/GeometrySnapshot.ts` | 内核 | 图形与文档 · Geometry Snapshot | 33 | 8 |
| `src/domain/NumericRules.ts` | 内核 | 图形与文档 · Numeric Rules | 35 | 10 |
| `src/domain/ShapeArguments.ts` | 内核 | 图形与文档 · Shape Arguments | 30 | 10 |
| `src/domain/ShapeDefinition.ts` | 内核 | 图形与文档 · Shape Definition | 13 | 0 |
| `src/domain/ShapeFactory.ts` | 内核 | 图形与文档 · Shape Factory | 33 | 12 |
| `src/domain/ShapeImportData.ts` | 内核 | 图形与文档 · Shape Import Data | 31 | 16 |
| `src/domain/ShapeVisitor.ts` | 内核 | 图形与文档 · Shape Visitor | 18 | 0 |
| `src/domain/SvgDocument.ts` | 内核 | 图形与文档 · Svg Document | 312 | 111 |
| `src/domain/definitions/CircleDefinition.ts` | 插件 | 图形与文档 · Circle Definition | 18 | 4 |
| `src/domain/definitions/EllipseDefinition.ts` | 插件 | 图形与文档 · Ellipse Definition | 18 | 4 |
| `src/domain/definitions/GroupDefinition.ts` | 插件 | 图形与文档 · Group Definition | 18 | 4 |
| `src/domain/definitions/LineDefinition.ts` | 插件 | 图形与文档 · Line Definition | 18 | 4 |
| `src/domain/definitions/RectDefinition.ts` | 插件 | 图形与文档 · Rect Definition | 18 | 4 |
| `src/domain/definitions/TextShapeDefinition.ts` | 插件 | 图形与文档 · Text Shape Definition | 18 | 4 |
| `src/domain/internal/TreeStructure.ts` | 内核 | 图形与文档 · Tree Structure | 61 | 16 |
| `src/domain/shapes/Circle.ts` | 内核 | 图形与文档 · Circle | 56 | 16 |
| `src/domain/shapes/Ellipse.ts` | 内核 | 图形与文档 · Ellipse | 63 | 18 |
| `src/domain/shapes/Group.ts` | 内核 | 图形与文档 · Group | 36 | 18 |
| `src/domain/shapes/Line.ts` | 内核 | 图形与文档 · Line | 67 | 18 |
| `src/domain/shapes/Rect.ts` | 内核 | 图形与文档 · Rect | 63 | 18 |
| `src/domain/shapes/Shape.ts` | 内核 | 图形与文档 · Shape | 135 | 48 |
| `src/domain/shapes/TextShape.ts` | 内核 | 图形与文档 · Text Shape | 52 | 15 |
| `src/host/Host.ts` | 装配处 | 注册与装配 · Host | 58 | 5 |
| `src/host/Loader.ts` | 装配处 | 注册与装配 · Loader | 65 | 34 |
| `src/host/Registry.ts` | 装配处 | 注册与装配 · Registry | 59 | 29 |
| `src/infrastructure/SvgFileRepository.ts` | 内核 | SVG 文件读写 · Svg File Repository | 38 | 9 |
| `src/infrastructure/SvgReader.ts` | 内核 | SVG 文件读写 · Svg Reader | 101 | 54 |
| `src/infrastructure/SvgWriter.ts` | 内核 | SVG 文件读写 · Svg Writer | 36 | 17 |
| `src/infrastructure/XmlEscaper.ts` | 内核 | SVG 文件读写 · Xml Escaper | 19 | 13 |
| `src/main.ts` | 装配处 | CLI 启动 · main | 18 | 8 |
| `src/plugins/box-label/index.ts` | 插件 | 独立扩展 · 标注复合类型 · index | 14 | 3 |
| `src/plugins/box/Box.ts` | 插件 | 独立扩展 · 构造复合节点与转发属性 · Box | 35 | 15 |
| `src/plugins/box/BoxAttributes.ts` | 插件 | 独立扩展 · 构造复合节点与转发属性 · Box Attributes | 23 | 5 |
| `src/plugins/box/BoxProvider.ts` | 插件 | 独立扩展 · 构造复合节点与转发属性 · Box Provider | 28 | 5 |
| `src/plugins/box/index.ts` | 插件 | 独立扩展 · 构造复合节点与转发属性 · index | 10 | 1 |
| `src/plugins/dir/DirectoryCommand.ts` | 插件 | 独立扩展 · 列出当前目录及适配系统 API · Directory Command | 30 | 15 |
| `src/plugins/dir/NodeDirectory.ts` | 插件 | 独立扩展 · 列出当前目录及适配系统 API · Node Directory | 11 | 3 |
| `src/plugins/dir/index.ts` | 插件 | 独立扩展 · 列出当前目录及适配系统 API · index | 7 | 1 |
| `src/plugins/stats/index.ts` | 插件 | 独立扩展 · 遍历并统计叶子与容器 · index | 33 | 10 |
| `src/plugins/tree-star/index.ts` | 插件 | 独立扩展 · 追踪保存点和子树变化 · index | 38 | 13 |
| `src/ports/CommandContext.ts` | 内核 | 应用端口 · Command Context | 6 | 0 |
| `src/ports/DocumentReadResult.ts` | 内核 | 应用端口 · Document Read Result | 9 | 3 |
| `src/ports/DocumentRepository.ts` | 内核 | 应用端口 · Document Repository | 6 | 0 |
| `src/presentation/ShapeFormatter.ts` | 内核 | 文本展示 · Shape Formatter | 60 | 22 |
| `src/presentation/TreeFormatter.ts` | 内核 | 文本展示 · Tree Formatter | 37 | 12 |

## final

| 文件 | 分类 | 职责 | 行 | CC |
|---|---|---|---:|---:|
| `src/application/CommandExecutor.ts` | 内核 | 会话与历史 · Command Executor | 59 | 17 |
| `src/application/CommandHistory.ts` | 内核 | 会话与历史 · Command History | 62 | 11 |
| `src/application/EditorSession.ts` | 内核 | 会话与历史 · Editor Session | 22 | 4 |
| `src/cli/CliApplication.ts` | 内核 | 输入解析与分派 · Cli Application | 44 | 10 |
| `src/cli/CommandParser.ts` | 内核 | 输入解析与分派 · Command Parser | 8 | 0 |
| `src/cli/CommandRouter.ts` | 内核 | 输入解析与分派 · Command Router | 56 | 9 |
| `src/cli/ParsedCommand.ts` | 内核 | 输入解析与分派 · Parsed Command | 7 | 2 |
| `src/cli/Token.ts` | 内核 | 输入解析与分派 · Token | 10 | 4 |
| `src/cli/TokenCursor.ts` | 内核 | 输入解析与分派 · Token Cursor | 26 | 8 |
| `src/cli/Tokenizer.ts` | 内核 | 输入解析与分派 · Tokenizer | 44 | 16 |
| `src/cli/parsers/AddToCommandParser.ts` | 插件 | 输入解析与分派 · Add To Command Parser | 16 | 4 |
| `src/cli/parsers/BackCommandParser.ts` | 插件 | 输入解析与分派 · Back Command Parser | 15 | 4 |
| `src/cli/parsers/CanvasCommandParser.ts` | 插件 | 输入解析与分派 · Canvas Command Parser | 16 | 8 |
| `src/cli/parsers/CreateCommandParser.ts` | 插件 | 输入解析与分派 · Create Command Parser | 31 | 10 |
| `src/cli/parsers/DeleteCommandParser.ts` | 插件 | 输入解析与分派 · Delete Command Parser | 15 | 4 |
| `src/cli/parsers/FrontCommandParser.ts` | 插件 | 输入解析与分派 · Front Command Parser | 15 | 4 |
| `src/cli/parsers/GroupCommandParser.ts` | 插件 | 输入解析与分派 · Group Command Parser | 16 | 5 |
| `src/cli/parsers/HelpCommandParser.ts` | 插件 | 输入解析与分派 · Help Command Parser | 13 | 5 |
| `src/cli/parsers/InitCommandParser.ts` | 插件 | 输入解析与分派 · Init Command Parser | 17 | 6 |
| `src/cli/parsers/MoveCommandParser.ts` | 插件 | 输入解析与分派 · Move Command Parser | 17 | 4 |
| `src/cli/parsers/ReadCommandParser.ts` | 插件 | 输入解析与分派 · Read Command Parser | 15 | 4 |
| `src/cli/parsers/RedoCommandParser.ts` | 插件 | 输入解析与分派 · Redo Command Parser | 12 | 4 |
| `src/cli/parsers/SaveCommandParser.ts` | 插件 | 输入解析与分派 · Save Command Parser | 15 | 5 |
| `src/cli/parsers/ScaleCommandParser.ts` | 插件 | 输入解析与分派 · Scale Command Parser | 16 | 4 |
| `src/cli/parsers/SetCommandParser.ts` | 插件 | 输入解析与分派 · Set Command Parser | 17 | 4 |
| `src/cli/parsers/ShowCommandParser.ts` | 插件 | 输入解析与分派 · Show Command Parser | 15 | 5 |
| `src/cli/parsers/TreeCommandParser.ts` | 插件 | 输入解析与分派 · Tree Command Parser | 15 | 6 |
| `src/cli/parsers/UndoCommandParser.ts` | 插件 | 输入解析与分派 · Undo Command Parser | 12 | 4 |
| `src/cli/parsers/UngroupCommandParser.ts` | 插件 | 输入解析与分派 · Ungroup Command Parser | 15 | 4 |
| `src/commands/AddToCommand.ts` | 内核 | 可撤销编辑 · Add To Command | 12 | 2 |
| `src/commands/BackCommand.ts` | 内核 | 可撤销编辑 · Back Command | 12 | 2 |
| `src/commands/Command.ts` | 内核 | 可撤销编辑 · Command | 6 | 0 |
| `src/commands/CommandResult.ts` | 内核 | 可撤销编辑 · Command Result | 5 | 2 |
| `src/commands/CreateCommand.ts` | 内核 | 可撤销编辑 · Create Command | 40 | 7 |
| `src/commands/DeleteCommand.ts` | 内核 | 可撤销编辑 · Delete Command | 12 | 2 |
| `src/commands/EditCommand.ts` | 内核 | 可撤销编辑 · Edit Command | 45 | 7 |
| `src/commands/FrontCommand.ts` | 内核 | 可撤销编辑 · Front Command | 12 | 2 |
| `src/commands/GroupCommand.ts` | 内核 | 可撤销编辑 · Group Command | 15 | 2 |
| `src/commands/MoveCommand.ts` | 内核 | 可撤销编辑 · Move Command | 50 | 7 |
| `src/commands/ScaleCommand.ts` | 内核 | 可撤销编辑 · Scale Command | 49 | 7 |
| `src/commands/SetCommand.ts` | 内核 | 可撤销编辑 · Set Command | 50 | 7 |
| `src/commands/StructuralEditCommand.ts` | 内核 | 可撤销编辑 · Structural Edit Command | 31 | 3 |
| `src/commands/UndoableCommand.ts` | 内核 | 可撤销编辑 · Undoable Command | 8 | 0 |
| `src/commands/UngroupCommand.ts` | 内核 | 可撤销编辑 · Ungroup Command | 11 | 2 |
| `src/domain/AttributeSnapshot.ts` | 内核 | 图形与文档 · Attribute Snapshot | 5 | 2 |
| `src/domain/DocumentStructureSnapshot.ts` | 内核 | 图形与文档 · Document Structure Snapshot | 10 | 4 |
| `src/domain/DomainError.ts` | 内核 | 图形与文档 · Domain Error | 7 | 1 |
| `src/domain/GeometrySnapshot.ts` | 内核 | 图形与文档 · Geometry Snapshot | 33 | 8 |
| `src/domain/NumericRules.ts` | 内核 | 图形与文档 · Numeric Rules | 35 | 10 |
| `src/domain/ShapeArguments.ts` | 内核 | 图形与文档 · Shape Arguments | 30 | 10 |
| `src/domain/ShapeDefinition.ts` | 内核 | 图形与文档 · Shape Definition | 10 | 0 |
| `src/domain/ShapeFactory.ts` | 内核 | 图形与文档 · Shape Factory | 41 | 8 |
| `src/domain/ShapeImportData.ts` | 内核 | 图形与文档 · Shape Import Data | 30 | 15 |
| `src/domain/ShapeVisitor.ts` | 内核 | 图形与文档 · Shape Visitor | 16 | 0 |
| `src/domain/SvgDocument.ts` | 内核 | 图形与文档 · Svg Document | 308 | 110 |
| `src/domain/definitions/CircleDefinition.ts` | 插件 | 图形与文档 · Circle Definition | 18 | 4 |
| `src/domain/definitions/EllipseDefinition.ts` | 插件 | 图形与文档 · Ellipse Definition | 18 | 4 |
| `src/domain/definitions/GroupDefinition.ts` | 插件 | 图形与文档 · Group Definition | 18 | 4 |
| `src/domain/definitions/LineDefinition.ts` | 插件 | 图形与文档 · Line Definition | 18 | 4 |
| `src/domain/definitions/RectDefinition.ts` | 插件 | 图形与文档 · Rect Definition | 18 | 4 |
| `src/domain/definitions/TextShapeDefinition.ts` | 插件 | 图形与文档 · Text Shape Definition | 18 | 4 |
| `src/domain/internal/TreeStructure.ts` | 内核 | 图形与文档 · Tree Structure | 61 | 16 |
| `src/domain/shapes/Circle.ts` | 内核 | 图形与文档 · Circle | 56 | 16 |
| `src/domain/shapes/Ellipse.ts` | 内核 | 图形与文档 · Ellipse | 63 | 18 |
| `src/domain/shapes/Group.ts` | 内核 | 图形与文档 · Group | 36 | 18 |
| `src/domain/shapes/Line.ts` | 内核 | 图形与文档 · Line | 67 | 18 |
| `src/domain/shapes/Rect.ts` | 内核 | 图形与文档 · Rect | 63 | 18 |
| `src/domain/shapes/Shape.ts` | 内核 | 图形与文档 · Shape | 132 | 44 |
| `src/domain/shapes/TextShape.ts` | 内核 | 图形与文档 · Text Shape | 52 | 15 |
| `src/infrastructure/SvgFileRepository.ts` | 内核 | SVG 文件读写 · Svg File Repository | 37 | 8 |
| `src/infrastructure/SvgReader.ts` | 内核 | SVG 文件读写 · Svg Reader | 101 | 54 |
| `src/infrastructure/SvgWriter.ts` | 内核 | SVG 文件读写 · Svg Writer | 34 | 15 |
| `src/infrastructure/XmlEscaper.ts` | 内核 | SVG 文件读写 · Xml Escaper | 19 | 13 |
| `src/main.ts` | 装配处 | CLI 启动 · main | 6 | 0 |
| `src/ports/CommandContext.ts` | 内核 | 应用端口 · Command Context | 6 | 0 |
| `src/ports/DocumentReadResult.ts` | 内核 | 应用端口 · Document Read Result | 9 | 3 |
| `src/ports/DocumentRepository.ts` | 内核 | 应用端口 · Document Repository | 6 | 0 |
| `src/presentation/ShapeFormatter.ts` | 内核 | 文本展示 · Shape Formatter | 55 | 19 |
| `src/presentation/TreeFormatter.ts` | 内核 | 文本展示 · Tree Formatter | 28 | 7 |
