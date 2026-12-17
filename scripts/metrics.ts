import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { parse } from '@babel/parser';

const functions = new Set([
  'ArrowFunctionExpression', 'FunctionDeclaration', 'FunctionExpression',
  'ObjectMethod', 'ClassMethod', 'ClassPrivateMethod',
]);
const decisions = new Set([
  'IfStatement', 'ConditionalExpression', 'ForStatement', 'ForInStatement', 'ForOfStatement',
  'WhileStatement', 'DoWhileStatement', 'CatchClause', 'LogicalExpression',
]);

function complexity(source: string): number {
  let total = 0;
  function visit(node: unknown): void {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    if (!('type' in node) || typeof node.type !== 'string') return;
    if (functions.has(node.type) || decisions.has(node.type)) total++;
    if (node.type === 'SwitchCase' && 'test' in node && node.test) total++;
    Object.values(node).forEach(visit);
  }
  visit(parse(source, { sourceType: 'module', plugins: ['typescript'] }).program);
  return total;
}

const roles: Record<string, string> = {
  'main.ts': '读取输入并输出命令结果',
  'api/index.ts': '导出插件可用的领域对象与接口',
  'api/Plugin.ts': '定义扩展点、注册上下文和清单',
  'host/bootstrap.ts': '选择装配方式并安装内置插件',
  'host/PluginLoader.ts': '暂存注册、校验清单和隔离加载失败',
  'host/config.ts': '校验配置、解析入口并读取包清单',
  'cli/PluginRegistry.ts': '按注册结果分发命令、匹配处理器和组合标签',
  'cli/CommandProcessor.ts': '执行单行命令并整理异常',
  'cli/CommandRegistry.ts': '登记命令并生成帮助',
  'cli/Tokenizer.ts': '解析参数、引号及转义',
  'application/Editor.ts': '管理当前文档与文件路径',
  'application/DocumentCodec.ts': '定义文档编解码契约',
  'application/FileStore.ts': '定义文件读写契约',
  'commands/Command.ts': '命令执行与参数校验契约',
  'commands/CommandHistory.ts': '管理撤销、重做与历史屏障',
  'commands/EditCommand.ts': '以快照实现编辑事务',
  'infrastructure/NodeFileStore.ts': '文件读写和原子替换',
  'infrastructure/SvgCodec.ts': '解析和序列化 SVG 文档',
  'infrastructure/XmlWriter.ts': 'XML 转义和排版',
  'model/Group.ts': '维护子树与整体变换',
  'model/Shape.ts': '封装图形几何参数、样式与属性',
  'model/ShapeDefinition.ts': '根据参数定义创建及读回图形',
  'model/ShapeFactory.ts': '分发创建和读回请求',
  'model/ShapeProvider.ts': '定义图形扩展契约',
  'model/MarkupWriter.ts': '定义元素输出接口',
  'model/SvgDocument.ts': '管理画布、节点 ID 和树操作',
  'model/Validation.ts': '校验数值、标识符与 XML 字符',
  'plugins/commands/index.ts': '注册内置命令与语法',
  'plugins/shapes/index.ts': '注册内置图形及参数',
};

function role(path: string): string {
  if (roles[path]) return roles[path];
  const name = basename(path, '.ts');
  if (name.endsWith('Command')) return `执行 ${name.slice(0, -7).toLowerCase()} 命令`;
  if (path.startsWith('model/') || path.startsWith('plugins/shapes/')) return `${name} 图形行为`;
  if (path.startsWith('plugins/')) return `${path.split('/')[1]} 插件的 ${name} 模块`;
  throw new Error(`Add a file responsibility for ${path} in scripts/metrics.ts`);
}

function measure(ref: string) {
  const tree = execFileSync('git', ['rev-parse', '--verify', '--end-of-options', ref + ':src'], { encoding: 'utf8' }).trim();
  const paths = execFileSync('git', ['ls-tree', '-rz', '--name-only', tree], { encoding: 'utf8' })
    .split('\0').filter(path => path.endsWith('.ts') && !path.endsWith('.d.ts'));
  if (!paths.length) throw new Error(`No CLI sources in ${ref}`);
  const files = paths.map(path => {
    const source = execFileSync('git', ['cat-file', 'blob', tree + ':' + path], { encoding: 'utf8' });
    const category = path.startsWith('plugins/') ? '插件'
      : path.startsWith('host/') || path === 'main.ts' ? '装配处' : '内核';
    const lines = source.replace(/\n$/, '').split('\n').length;
    return { path, category, lines, complexity: complexity(source), role: role(path) };
  });
  return { tree, files };
}

const before = measure(process.argv[2] ?? 'final');
const after = measure(process.argv[3] ?? 'HEAD');
const report = [
  '# CLI 代码指标', '',
  '运行 `npm run metrics -- final HEAD` 生成阶段报告。交付时使用 `npm run metrics -- final p2`。', '',
  `基线与目标的 Git src 树分别为 \`${before.tree}\` 和 \`${after.tree}\`。`, '',
  '统计 src 下的 TypeScript 运行源码，含接口、注释和空行。main.ts 与 host 归装配处，plugins 归插件，其余归内核。排除声明文件、测试、构建产物及独立扩展。', '',
  '圈复杂度用 Babel 解析 TypeScript。每个有实现的函数、方法、箭头函数各计 1，另计 if、三元表达式、循环、catch、非默认 case 和逻辑表达式，每个计 1。文件和分类均求和。', '',
  '| 分类 | 基线行数 | 目标行数 | 行数增量 | 基线复杂度 | 目标复杂度 | 复杂度增量 |',
  '|---|---:|---:|---:|---:|---:|---:|',
];
for (const category of ['内核', '装配处', '插件', '合计']) {
  const totals = [before, after].map(({ files }) => {
    const group = files.filter(file => category === '合计' || file.category === category);
    return {
      lines: group.reduce((sum, file) => sum + file.lines, 0),
      cc: group.reduce((sum, file) => sum + file.complexity, 0),
    };
  });
  const a = totals[0]!;
  const b = totals[1]!;
  report.push(`| ${category} | ${a.lines} | ${b.lines} | ${b.lines - a.lines} | ${a.cc} | ${b.cc} | ${b.cc - a.cc} |`);
}
for (const version of [after, before]) {
  report.push('', version === after ? '## 目标文件' : '## 基线文件', '',
    '| 路径 | 分类 | 行数 | 圈复杂度 | 职责 |', '|---|---|---:|---:|---|');
  for (const file of version.files) {
    report.push(`| src/${file.path} | ${file.category} | ${file.lines} | ${file.complexity} | ${file.role} |`);
  }
}
mkdirSync('docs/metrics', { recursive: true });
writeFileSync('docs/metrics/README.md', report.join('\n') + '\n');
