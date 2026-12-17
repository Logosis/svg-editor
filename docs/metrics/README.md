# CLI 代码指标

运行 `npm run metrics -- final HEAD` 生成阶段报告。交付时使用 `npm run metrics -- final p2`。

基线与目标的 Git src 树分别为 `89b6e21f7f48e78f20d1b822372917ab8bfba607` 和 `baa6fb18b9ce1cc977fe0d3f86a8d03c52ada289`。

统计 src 下的 TypeScript 运行源码，含接口、注释和空行。main.ts 与 host 归装配处，plugins 归插件，其余归内核。排除声明文件、测试、构建产物及独立扩展。

圈复杂度用 Babel 解析 TypeScript。每个有实现的函数、方法、箭头函数各计 1，另计 if、三元表达式、循环、catch、非默认 case 和逻辑表达式，每个计 1。文件和分类均求和。

| 分类 | 基线行数 | 目标行数 | 行数增量 | 基线复杂度 | 目标复杂度 | 复杂度增量 |
|---|---:|---:|---:|---:|---:|---:|
| 内核 | 946 | 807 | -139 | 378 | 299 | -79 |
| 装配处 | 22 | 215 | 193 | 10 | 83 | 73 |
| 插件 | 0 | 329 | 329 | 0 | 108 | 108 |
| 合计 | 968 | 1351 | 383 | 388 | 490 | 102 |

## 目标文件

| 路径 | 分类 | 行数 | 圈复杂度 | 职责 |
|---|---|---:|---:|---|
| src/api/Plugin.ts | 内核 | 66 | 0 | 定义扩展点、注册上下文和清单 |
| src/api/index.ts | 内核 | 12 | 0 | 导出插件可用的领域对象与接口 |
| src/application/DocumentCodec.ts | 内核 | 6 | 0 | 定义文档编解码契约 |
| src/application/Editor.ts | 内核 | 44 | 12 | 管理当前文档与文件路径 |
| src/application/FileStore.ts | 内核 | 4 | 0 | 定义文件读写契约 |
| src/cli/CommandProcessor.ts | 内核 | 18 | 5 | 执行单行命令并整理异常 |
| src/cli/PluginRegistry.ts | 内核 | 56 | 17 | 按注册结果分发命令、匹配处理器和组合标签 |
| src/cli/Tokenizer.ts | 内核 | 29 | 15 | 解析参数、引号及转义 |
| src/commands/Command.ts | 内核 | 17 | 7 | 命令执行与参数校验契约 |
| src/commands/CommandHistory.ts | 内核 | 26 | 8 | 管理撤销、重做与历史屏障 |
| src/commands/EditCommand.ts | 内核 | 37 | 6 | 以快照实现编辑事务 |
| src/host/PluginLoader.ts | 装配处 | 113 | 40 | 暂存注册、校验清单和隔离加载失败 |
| src/host/bootstrap.ts | 装配处 | 16 | 4 | 选择装配方式并安装内置插件 |
| src/host/config.ts | 装配处 | 61 | 29 | 校验配置、解析入口并读取包清单 |
| src/infrastructure/NodeFileStore.ts | 内核 | 21 | 5 | 文件读写和原子替换 |
| src/infrastructure/SvgCodec.ts | 内核 | 71 | 48 | 解析和序列化 SVG 文档 |
| src/infrastructure/XmlWriter.ts | 内核 | 15 | 7 | XML 转义和排版 |
| src/main.ts | 装配处 | 25 | 10 | 读取输入并输出命令结果 |
| src/model/Group.ts | 内核 | 49 | 27 | 维护子树与整体变换 |
| src/model/MarkupWriter.ts | 内核 | 3 | 0 | 定义元素输出接口 |
| src/model/Shape.ts | 内核 | 89 | 36 | 封装图形几何参数、样式与属性 |
| src/model/ShapeDefinition.ts | 内核 | 41 | 22 | 根据参数定义创建及读回图形 |
| src/model/ShapeFactory.ts | 内核 | 28 | 12 | 分发创建和读回请求 |
| src/model/ShapeProvider.ts | 内核 | 17 | 0 | 定义图形扩展契约 |
| src/model/SvgDocument.ts | 内核 | 131 | 60 | 管理画布、节点 ID 和树操作 |
| src/model/Validation.ts | 内核 | 27 | 12 | 校验数值、标识符与 XML 字符 |
| src/plugins/commands/AddToCommand.ts | 插件 | 9 | 2 | 执行 addto 命令 |
| src/plugins/commands/BackCommand.ts | 插件 | 9 | 2 | 执行 back 命令 |
| src/plugins/commands/CanvasCommand.ts | 插件 | 10 | 3 | 执行 canvas 命令 |
| src/plugins/commands/CreateCommand.ts | 插件 | 15 | 5 | 执行 create 命令 |
| src/plugins/commands/DeleteCommand.ts | 插件 | 9 | 2 | 执行 delete 命令 |
| src/plugins/commands/FrontCommand.ts | 插件 | 9 | 2 | 执行 front 命令 |
| src/plugins/commands/GroupCommand.ts | 插件 | 9 | 2 | 执行 group 命令 |
| src/plugins/commands/HelpCommand.ts | 插件 | 12 | 2 | 执行 help 命令 |
| src/plugins/commands/InitCommand.ts | 插件 | 9 | 4 | 执行 init 命令 |
| src/plugins/commands/MoveCommand.ts | 插件 | 10 | 2 | 执行 move 命令 |
| src/plugins/commands/ReadCommand.ts | 插件 | 8 | 2 | 执行 read 命令 |
| src/plugins/commands/RedoCommand.ts | 插件 | 8 | 2 | 执行 redo 命令 |
| src/plugins/commands/SaveCommand.ts | 插件 | 8 | 2 | 执行 save 命令 |
| src/plugins/commands/ScaleCommand.ts | 插件 | 10 | 2 | 执行 scale 命令 |
| src/plugins/commands/SetCommand.ts | 插件 | 10 | 2 | 执行 set 命令 |
| src/plugins/commands/ShowCommand.ts | 插件 | 11 | 5 | 执行 show 命令 |
| src/plugins/commands/TreeCommand.ts | 插件 | 24 | 9 | 执行 tree 命令 |
| src/plugins/commands/UndoCommand.ts | 插件 | 8 | 2 | 执行 undo 命令 |
| src/plugins/commands/UngroupCommand.ts | 插件 | 8 | 2 | 执行 ungroup 命令 |
| src/plugins/commands/index.ts | 插件 | 53 | 22 | 注册内置命令与语法 |
| src/plugins/shapes/Circle.ts | 插件 | 8 | 4 | Circle 图形行为 |
| src/plugins/shapes/Ellipse.ts | 插件 | 8 | 4 | Ellipse 图形行为 |
| src/plugins/shapes/Line.ts | 插件 | 8 | 4 | Line 图形行为 |
| src/plugins/shapes/Rect.ts | 插件 | 8 | 4 | Rect 图形行为 |
| src/plugins/shapes/Text.ts | 插件 | 17 | 7 | Text 图形行为 |
| src/plugins/shapes/index.ts | 插件 | 31 | 9 | 注册内置图形及参数 |

## 基线文件

| 路径 | 分类 | 行数 | 圈复杂度 | 职责 |
|---|---|---:|---:|---|
| src/application/DocumentCodec.ts | 内核 | 6 | 0 | 定义文档编解码契约 |
| src/application/Editor.ts | 内核 | 35 | 10 | 管理当前文档与文件路径 |
| src/application/FileStore.ts | 内核 | 4 | 0 | 定义文件读写契约 |
| src/cli/CommandProcessor.ts | 内核 | 18 | 5 | 执行单行命令并整理异常 |
| src/cli/CommandRegistry.ts | 内核 | 61 | 25 | 登记命令并生成帮助 |
| src/cli/Tokenizer.ts | 内核 | 29 | 15 | 解析参数、引号及转义 |
| src/commands/AddToCommand.ts | 内核 | 9 | 2 | 执行 addto 命令 |
| src/commands/BackCommand.ts | 内核 | 9 | 2 | 执行 back 命令 |
| src/commands/CanvasCommand.ts | 内核 | 11 | 3 | 执行 canvas 命令 |
| src/commands/Command.ts | 内核 | 17 | 7 | 命令执行与参数校验契约 |
| src/commands/CommandHistory.ts | 内核 | 26 | 8 | 管理撤销、重做与历史屏障 |
| src/commands/CreateCommand.ts | 内核 | 17 | 5 | 执行 create 命令 |
| src/commands/DeleteCommand.ts | 内核 | 9 | 2 | 执行 delete 命令 |
| src/commands/EditCommand.ts | 内核 | 37 | 6 | 以快照实现编辑事务 |
| src/commands/FrontCommand.ts | 内核 | 9 | 2 | 执行 front 命令 |
| src/commands/GroupCommand.ts | 内核 | 9 | 2 | 执行 group 命令 |
| src/commands/HelpCommand.ts | 内核 | 5 | 2 | 执行 help 命令 |
| src/commands/InitCommand.ts | 内核 | 10 | 4 | 执行 init 命令 |
| src/commands/MoveCommand.ts | 内核 | 10 | 2 | 执行 move 命令 |
| src/commands/ReadCommand.ts | 内核 | 9 | 2 | 执行 read 命令 |
| src/commands/RedoCommand.ts | 内核 | 9 | 2 | 执行 redo 命令 |
| src/commands/SaveCommand.ts | 内核 | 9 | 2 | 执行 save 命令 |
| src/commands/ScaleCommand.ts | 内核 | 10 | 2 | 执行 scale 命令 |
| src/commands/SetCommand.ts | 内核 | 10 | 2 | 执行 set 命令 |
| src/commands/ShowCommand.ts | 内核 | 11 | 5 | 执行 show 命令 |
| src/commands/TreeCommand.ts | 内核 | 19 | 9 | 执行 tree 命令 |
| src/commands/UndoCommand.ts | 内核 | 9 | 2 | 执行 undo 命令 |
| src/commands/UngroupCommand.ts | 内核 | 8 | 2 | 执行 ungroup 命令 |
| src/infrastructure/NodeFileStore.ts | 内核 | 21 | 5 | 文件读写和原子替换 |
| src/infrastructure/SvgCodec.ts | 内核 | 74 | 51 | 解析和序列化 SVG 文档 |
| src/infrastructure/XmlWriter.ts | 内核 | 15 | 7 | XML 转义和排版 |
| src/main.ts | 装配处 | 22 | 10 | 读取输入并输出命令结果 |
| src/model/Circle.ts | 内核 | 8 | 4 | Circle 图形行为 |
| src/model/Ellipse.ts | 内核 | 8 | 4 | Ellipse 图形行为 |
| src/model/Group.ts | 内核 | 48 | 26 | 维护子树与整体变换 |
| src/model/Line.ts | 内核 | 8 | 4 | Line 图形行为 |
| src/model/MarkupWriter.ts | 内核 | 3 | 0 | 定义元素输出接口 |
| src/model/Rect.ts | 内核 | 8 | 4 | Rect 图形行为 |
| src/model/Shape.ts | 内核 | 88 | 35 | 封装图形几何参数、样式与属性 |
| src/model/ShapeDefinition.ts | 内核 | 36 | 20 | 根据参数定义创建及读回图形 |
| src/model/ShapeFactory.ts | 内核 | 29 | 10 | 分发创建和读回请求 |
| src/model/SvgDocument.ts | 内核 | 130 | 59 | 管理画布、节点 ID 和树操作 |
| src/model/Text.ts | 内核 | 18 | 7 | Text 图形行为 |
| src/model/Validation.ts | 内核 | 27 | 12 | 校验数值、标识符与 XML 字符 |
