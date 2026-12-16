# CLI 源码度量

范围为 Git 树中 src 下的 TypeScript 运行源码，排除测试、依赖、产物与 VSCode。两期都把命令解析器与图形定义按插件职责归类。行数含空行和注释。圈复杂度为文件级 McCabe 静态估算，每文件基数 1，分支、循环、catch、case、短路及三元决策各加 1。正则屏蔽注释和字符串，模板插值、正则字面量可能引起偏差。

| 模块 | final 行 | 本期行 | Δ 行 | final CC | 本期 CC | Δ CC |
|---|---:|---:|---:|---:|---:|---:|
| 内核 | 2046 | 2077 | +31 | 285 | 299 | +14 |
| 装配处 | 6 | 194 | +188 | 1 | 53 | +52 |
| 插件 | 411 | 413 | +2 | 38 | 38 | +0 |
| 总计 | 2463 | 2684 | +221 | 324 | 390 | +66 |

## 本期

| 文件 | 分类 | 职责 | 行 | CC |
|---|---|---|---:|---:|
| `src/application/CommandExecutor.ts` | 内核 | 会话与历史 · Command Executor | 61 | 6 |
| `src/application/CommandHistory.ts` | 内核 | 会话与历史 · Command History | 62 | 5 |
| `src/application/EditorSession.ts` | 内核 | 会话与历史 · Editor Session | 22 | 2 |
| `src/cli/CliApplication.ts` | 内核 | 输入解析与分派 · Cli Application | 44 | 8 |
| `src/cli/CommandParser.ts` | 内核 | 输入解析与分派 · Command Parser | 10 | 1 |
| `src/cli/CommandRouter.ts` | 内核 | 输入解析与分派 · Command Router | 27 | 3 |
| `src/cli/ParsedCommand.ts` | 内核 | 输入解析与分派 · Parsed Command | 7 | 1 |
| `src/cli/Plugin.ts` | 内核 | 输入解析与分派 · Plugin | 16 | 1 |
| `src/cli/Token.ts` | 内核 | 输入解析与分派 · Token | 10 | 1 |
| `src/cli/TokenCursor.ts` | 内核 | 输入解析与分派 · Token Cursor | 26 | 3 |
| `src/cli/Tokenizer.ts` | 内核 | 输入解析与分派 · Tokenizer | 44 | 16 |
| `src/cli/parsers/AddToCommandParser.ts` | 插件 | 输入解析与分派 · Add To Command Parser | 16 | 1 |
| `src/cli/parsers/BackCommandParser.ts` | 插件 | 输入解析与分派 · Back Command Parser | 15 | 1 |
| `src/cli/parsers/CanvasCommandParser.ts` | 插件 | 输入解析与分派 · Canvas Command Parser | 16 | 5 |
| `src/cli/parsers/CreateCommandParser.ts` | 插件 | 输入解析与分派 · Create Command Parser | 31 | 5 |
| `src/cli/parsers/DeleteCommandParser.ts` | 插件 | 输入解析与分派 · Delete Command Parser | 15 | 1 |
| `src/cli/parsers/FrontCommandParser.ts` | 插件 | 输入解析与分派 · Front Command Parser | 15 | 1 |
| `src/cli/parsers/GroupCommandParser.ts` | 插件 | 输入解析与分派 · Group Command Parser | 16 | 2 |
| `src/cli/parsers/HelpCommandParser.ts` | 插件 | 输入解析与分派 · Help Command Parser | 13 | 1 |
| `src/cli/parsers/InitCommandParser.ts` | 插件 | 输入解析与分派 · Init Command Parser | 17 | 3 |
| `src/cli/parsers/MoveCommandParser.ts` | 插件 | 输入解析与分派 · Move Command Parser | 17 | 1 |
| `src/cli/parsers/ReadCommandParser.ts` | 插件 | 输入解析与分派 · Read Command Parser | 15 | 1 |
| `src/cli/parsers/RedoCommandParser.ts` | 插件 | 输入解析与分派 · Redo Command Parser | 12 | 1 |
| `src/cli/parsers/SaveCommandParser.ts` | 插件 | 输入解析与分派 · Save Command Parser | 15 | 2 |
| `src/cli/parsers/ScaleCommandParser.ts` | 插件 | 输入解析与分派 · Scale Command Parser | 16 | 1 |
| `src/cli/parsers/SetCommandParser.ts` | 插件 | 输入解析与分派 · Set Command Parser | 19 | 1 |
| `src/cli/parsers/ShowCommandParser.ts` | 插件 | 输入解析与分派 · Show Command Parser | 15 | 1 |
| `src/cli/parsers/TreeCommandParser.ts` | 插件 | 输入解析与分派 · Tree Command Parser | 15 | 2 |
| `src/cli/parsers/UndoCommandParser.ts` | 插件 | 输入解析与分派 · Undo Command Parser | 12 | 1 |
| `src/cli/parsers/UngroupCommandParser.ts` | 插件 | 输入解析与分派 · Ungroup Command Parser | 15 | 1 |
| `src/commands/AddToCommand.ts` | 内核 | 可撤销编辑 · Add To Command | 12 | 1 |
| `src/commands/BackCommand.ts` | 内核 | 可撤销编辑 · Back Command | 12 | 1 |
| `src/commands/Command.ts` | 内核 | 可撤销编辑 · Command | 6 | 1 |
| `src/commands/CommandResult.ts` | 内核 | 可撤销编辑 · Command Result | 5 | 1 |
| `src/commands/CreateCommand.ts` | 内核 | 可撤销编辑 · Create Command | 40 | 3 |
| `src/commands/DeleteCommand.ts` | 内核 | 可撤销编辑 · Delete Command | 12 | 1 |
| `src/commands/EditCommand.ts` | 内核 | 可撤销编辑 · Edit Command | 45 | 4 |
| `src/commands/FrontCommand.ts` | 内核 | 可撤销编辑 · Front Command | 12 | 1 |
| `src/commands/GroupCommand.ts` | 内核 | 可撤销编辑 · Group Command | 15 | 1 |
| `src/commands/MoveCommand.ts` | 内核 | 可撤销编辑 · Move Command | 50 | 2 |
| `src/commands/ScaleCommand.ts` | 内核 | 可撤销编辑 · Scale Command | 49 | 2 |
| `src/commands/SetCommand.ts` | 内核 | 可撤销编辑 · Set Command | 66 | 7 |
| `src/commands/StructuralEditCommand.ts` | 内核 | 可撤销编辑 · Structural Edit Command | 31 | 1 |
| `src/commands/UndoableCommand.ts` | 内核 | 可撤销编辑 · Undoable Command | 8 | 1 |
| `src/commands/UngroupCommand.ts` | 内核 | 可撤销编辑 · Ungroup Command | 11 | 1 |
| `src/domain/AttributeSnapshot.ts` | 内核 | 图形与文档 · Attribute Snapshot | 5 | 1 |
| `src/domain/DocumentStructureSnapshot.ts` | 内核 | 图形与文档 · Document Structure Snapshot | 10 | 2 |
| `src/domain/DomainError.ts` | 内核 | 图形与文档 · Domain Error | 7 | 1 |
| `src/domain/Extensions.ts` | 内核 | 图形与文档 · Extensions | 12 | 1 |
| `src/domain/GeometrySnapshot.ts` | 内核 | 图形与文档 · Geometry Snapshot | 33 | 6 |
| `src/domain/NumericRules.ts` | 内核 | 图形与文档 · Numeric Rules | 35 | 7 |
| `src/domain/ShapeArguments.ts` | 内核 | 图形与文档 · Shape Arguments | 30 | 5 |
| `src/domain/ShapeDefinition.ts` | 内核 | 图形与文档 · Shape Definition | 13 | 1 |
| `src/domain/ShapeFactory.ts` | 内核 | 图形与文档 · Shape Factory | 31 | 5 |
| `src/domain/ShapeImportData.ts` | 内核 | 图形与文档 · Shape Import Data | 31 | 10 |
| `src/domain/ShapeVisitor.ts` | 内核 | 图形与文档 · Shape Visitor | 16 | 1 |
| `src/domain/SvgDocument.ts` | 内核 | 图形与文档 · Svg Document | 312 | 73 |
| `src/domain/definitions/CircleDefinition.ts` | 插件 | 图形与文档 · Circle Definition | 18 | 1 |
| `src/domain/definitions/EllipseDefinition.ts` | 插件 | 图形与文档 · Ellipse Definition | 18 | 1 |
| `src/domain/definitions/GroupDefinition.ts` | 插件 | 图形与文档 · Group Definition | 18 | 1 |
| `src/domain/definitions/LineDefinition.ts` | 插件 | 图形与文档 · Line Definition | 18 | 1 |
| `src/domain/definitions/RectDefinition.ts` | 插件 | 图形与文档 · Rect Definition | 18 | 1 |
| `src/domain/definitions/TextShapeDefinition.ts` | 插件 | 图形与文档 · Text Shape Definition | 18 | 1 |
| `src/domain/internal/TreeStructure.ts` | 内核 | 图形与文档 · Tree Structure | 61 | 8 |
| `src/domain/shapes/Circle.ts` | 内核 | 图形与文档 · Circle | 56 | 2 |
| `src/domain/shapes/Ellipse.ts` | 内核 | 图形与文档 · Ellipse | 63 | 2 |
| `src/domain/shapes/Group.ts` | 内核 | 图形与文档 · Group | 36 | 4 |
| `src/domain/shapes/Line.ts` | 内核 | 图形与文档 · Line | 67 | 2 |
| `src/domain/shapes/Rect.ts` | 内核 | 图形与文档 · Rect | 63 | 2 |
| `src/domain/shapes/Shape.ts` | 内核 | 图形与文档 · Shape | 135 | 13 |
| `src/domain/shapes/TextShape.ts` | 内核 | 图形与文档 · Text Shape | 52 | 1 |
| `src/host/Host.ts` | 装配处 | 注册与装配 · Host | 58 | 3 |
| `src/host/Loader.ts` | 装配处 | 注册与装配 · Loader | 65 | 26 |
| `src/host/Registry.ts` | 装配处 | 注册与装配 · Registry | 58 | 20 |
| `src/infrastructure/SvgFileRepository.ts` | 内核 | SVG 文件读写 · Svg File Repository | 38 | 7 |
| `src/infrastructure/SvgReader.ts` | 内核 | SVG 文件读写 · Svg Reader | 101 | 45 |
| `src/infrastructure/SvgWriter.ts` | 内核 | SVG 文件读写 · Svg Writer | 35 | 4 |
| `src/infrastructure/XmlEscaper.ts` | 内核 | SVG 文件读写 · Xml Escaper | 19 | 11 |
| `src/main.ts` | 装配处 | CLI 启动 · main | 13 | 4 |
| `src/ports/CommandContext.ts` | 内核 | 应用端口 · Command Context | 6 | 1 |
| `src/ports/DocumentReadResult.ts` | 内核 | 应用端口 · Document Read Result | 9 | 1 |
| `src/ports/DocumentRepository.ts` | 内核 | 应用端口 · Document Repository | 6 | 1 |
| `src/presentation/ShapeFormatter.ts` | 内核 | 文本展示 · Shape Formatter | 55 | 1 |
| `src/presentation/TreeFormatter.ts` | 内核 | 文本展示 · Tree Formatter | 37 | 6 |

## final

| 文件 | 分类 | 职责 | 行 | CC |
|---|---|---|---:|---:|
| `src/application/CommandExecutor.ts` | 内核 | 会话与历史 · Command Executor | 59 | 5 |
| `src/application/CommandHistory.ts` | 内核 | 会话与历史 · Command History | 62 | 5 |
| `src/application/EditorSession.ts` | 内核 | 会话与历史 · Editor Session | 22 | 2 |
| `src/cli/CliApplication.ts` | 内核 | 输入解析与分派 · Cli Application | 44 | 8 |
| `src/cli/CommandParser.ts` | 内核 | 输入解析与分派 · Command Parser | 8 | 1 |
| `src/cli/CommandRouter.ts` | 内核 | 输入解析与分派 · Command Router | 56 | 4 |
| `src/cli/ParsedCommand.ts` | 内核 | 输入解析与分派 · Parsed Command | 7 | 1 |
| `src/cli/Token.ts` | 内核 | 输入解析与分派 · Token | 10 | 1 |
| `src/cli/TokenCursor.ts` | 内核 | 输入解析与分派 · Token Cursor | 26 | 3 |
| `src/cli/Tokenizer.ts` | 内核 | 输入解析与分派 · Tokenizer | 44 | 16 |
| `src/cli/parsers/AddToCommandParser.ts` | 插件 | 输入解析与分派 · Add To Command Parser | 16 | 1 |
| `src/cli/parsers/BackCommandParser.ts` | 插件 | 输入解析与分派 · Back Command Parser | 15 | 1 |
| `src/cli/parsers/CanvasCommandParser.ts` | 插件 | 输入解析与分派 · Canvas Command Parser | 16 | 5 |
| `src/cli/parsers/CreateCommandParser.ts` | 插件 | 输入解析与分派 · Create Command Parser | 31 | 5 |
| `src/cli/parsers/DeleteCommandParser.ts` | 插件 | 输入解析与分派 · Delete Command Parser | 15 | 1 |
| `src/cli/parsers/FrontCommandParser.ts` | 插件 | 输入解析与分派 · Front Command Parser | 15 | 1 |
| `src/cli/parsers/GroupCommandParser.ts` | 插件 | 输入解析与分派 · Group Command Parser | 16 | 2 |
| `src/cli/parsers/HelpCommandParser.ts` | 插件 | 输入解析与分派 · Help Command Parser | 13 | 1 |
| `src/cli/parsers/InitCommandParser.ts` | 插件 | 输入解析与分派 · Init Command Parser | 17 | 3 |
| `src/cli/parsers/MoveCommandParser.ts` | 插件 | 输入解析与分派 · Move Command Parser | 17 | 1 |
| `src/cli/parsers/ReadCommandParser.ts` | 插件 | 输入解析与分派 · Read Command Parser | 15 | 1 |
| `src/cli/parsers/RedoCommandParser.ts` | 插件 | 输入解析与分派 · Redo Command Parser | 12 | 1 |
| `src/cli/parsers/SaveCommandParser.ts` | 插件 | 输入解析与分派 · Save Command Parser | 15 | 2 |
| `src/cli/parsers/ScaleCommandParser.ts` | 插件 | 输入解析与分派 · Scale Command Parser | 16 | 1 |
| `src/cli/parsers/SetCommandParser.ts` | 插件 | 输入解析与分派 · Set Command Parser | 17 | 1 |
| `src/cli/parsers/ShowCommandParser.ts` | 插件 | 输入解析与分派 · Show Command Parser | 15 | 1 |
| `src/cli/parsers/TreeCommandParser.ts` | 插件 | 输入解析与分派 · Tree Command Parser | 15 | 2 |
| `src/cli/parsers/UndoCommandParser.ts` | 插件 | 输入解析与分派 · Undo Command Parser | 12 | 1 |
| `src/cli/parsers/UngroupCommandParser.ts` | 插件 | 输入解析与分派 · Ungroup Command Parser | 15 | 1 |
| `src/commands/AddToCommand.ts` | 内核 | 可撤销编辑 · Add To Command | 12 | 1 |
| `src/commands/BackCommand.ts` | 内核 | 可撤销编辑 · Back Command | 12 | 1 |
| `src/commands/Command.ts` | 内核 | 可撤销编辑 · Command | 6 | 1 |
| `src/commands/CommandResult.ts` | 内核 | 可撤销编辑 · Command Result | 5 | 1 |
| `src/commands/CreateCommand.ts` | 内核 | 可撤销编辑 · Create Command | 40 | 3 |
| `src/commands/DeleteCommand.ts` | 内核 | 可撤销编辑 · Delete Command | 12 | 1 |
| `src/commands/EditCommand.ts` | 内核 | 可撤销编辑 · Edit Command | 45 | 4 |
| `src/commands/FrontCommand.ts` | 内核 | 可撤销编辑 · Front Command | 12 | 1 |
| `src/commands/GroupCommand.ts` | 内核 | 可撤销编辑 · Group Command | 15 | 1 |
| `src/commands/MoveCommand.ts` | 内核 | 可撤销编辑 · Move Command | 50 | 2 |
| `src/commands/ScaleCommand.ts` | 内核 | 可撤销编辑 · Scale Command | 49 | 2 |
| `src/commands/SetCommand.ts` | 内核 | 可撤销编辑 · Set Command | 50 | 2 |
| `src/commands/StructuralEditCommand.ts` | 内核 | 可撤销编辑 · Structural Edit Command | 31 | 1 |
| `src/commands/UndoableCommand.ts` | 内核 | 可撤销编辑 · Undoable Command | 8 | 1 |
| `src/commands/UngroupCommand.ts` | 内核 | 可撤销编辑 · Ungroup Command | 11 | 1 |
| `src/domain/AttributeSnapshot.ts` | 内核 | 图形与文档 · Attribute Snapshot | 5 | 1 |
| `src/domain/DocumentStructureSnapshot.ts` | 内核 | 图形与文档 · Document Structure Snapshot | 10 | 2 |
| `src/domain/DomainError.ts` | 内核 | 图形与文档 · Domain Error | 7 | 1 |
| `src/domain/GeometrySnapshot.ts` | 内核 | 图形与文档 · Geometry Snapshot | 33 | 6 |
| `src/domain/NumericRules.ts` | 内核 | 图形与文档 · Numeric Rules | 35 | 7 |
| `src/domain/ShapeArguments.ts` | 内核 | 图形与文档 · Shape Arguments | 30 | 5 |
| `src/domain/ShapeDefinition.ts` | 内核 | 图形与文档 · Shape Definition | 10 | 1 |
| `src/domain/ShapeFactory.ts` | 内核 | 图形与文档 · Shape Factory | 41 | 3 |
| `src/domain/ShapeImportData.ts` | 内核 | 图形与文档 · Shape Import Data | 30 | 10 |
| `src/domain/ShapeVisitor.ts` | 内核 | 图形与文档 · Shape Visitor | 16 | 1 |
| `src/domain/SvgDocument.ts` | 内核 | 图形与文档 · Svg Document | 308 | 72 |
| `src/domain/definitions/CircleDefinition.ts` | 插件 | 图形与文档 · Circle Definition | 18 | 1 |
| `src/domain/definitions/EllipseDefinition.ts` | 插件 | 图形与文档 · Ellipse Definition | 18 | 1 |
| `src/domain/definitions/GroupDefinition.ts` | 插件 | 图形与文档 · Group Definition | 18 | 1 |
| `src/domain/definitions/LineDefinition.ts` | 插件 | 图形与文档 · Line Definition | 18 | 1 |
| `src/domain/definitions/RectDefinition.ts` | 插件 | 图形与文档 · Rect Definition | 18 | 1 |
| `src/domain/definitions/TextShapeDefinition.ts` | 插件 | 图形与文档 · Text Shape Definition | 18 | 1 |
| `src/domain/internal/TreeStructure.ts` | 内核 | 图形与文档 · Tree Structure | 61 | 8 |
| `src/domain/shapes/Circle.ts` | 内核 | 图形与文档 · Circle | 56 | 2 |
| `src/domain/shapes/Ellipse.ts` | 内核 | 图形与文档 · Ellipse | 63 | 2 |
| `src/domain/shapes/Group.ts` | 内核 | 图形与文档 · Group | 36 | 4 |
| `src/domain/shapes/Line.ts` | 内核 | 图形与文档 · Line | 67 | 2 |
| `src/domain/shapes/Rect.ts` | 内核 | 图形与文档 · Rect | 63 | 2 |
| `src/domain/shapes/Shape.ts` | 内核 | 图形与文档 · Shape | 132 | 13 |
| `src/domain/shapes/TextShape.ts` | 内核 | 图形与文档 · Text Shape | 52 | 1 |
| `src/infrastructure/SvgFileRepository.ts` | 内核 | SVG 文件读写 · Svg File Repository | 37 | 7 |
| `src/infrastructure/SvgReader.ts` | 内核 | SVG 文件读写 · Svg Reader | 101 | 45 |
| `src/infrastructure/SvgWriter.ts` | 内核 | SVG 文件读写 · Svg Writer | 34 | 3 |
| `src/infrastructure/XmlEscaper.ts` | 内核 | SVG 文件读写 · Xml Escaper | 19 | 11 |
| `src/main.ts` | 装配处 | CLI 启动 · main | 6 | 1 |
| `src/ports/CommandContext.ts` | 内核 | 应用端口 · Command Context | 6 | 1 |
| `src/ports/DocumentReadResult.ts` | 内核 | 应用端口 · Document Read Result | 9 | 1 |
| `src/ports/DocumentRepository.ts` | 内核 | 应用端口 · Document Repository | 6 | 1 |
| `src/presentation/ShapeFormatter.ts` | 内核 | 文本展示 · Shape Formatter | 55 | 1 |
| `src/presentation/TreeFormatter.ts` | 内核 | 文本展示 · Tree Formatter | 28 | 3 |
