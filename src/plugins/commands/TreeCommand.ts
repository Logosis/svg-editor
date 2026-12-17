import { Command, type Editor, type Extensions, type ShapeView, type TreeContext } from '../../api/index.js';

export class TreeCommand extends Command {
  constructor(args: readonly string[], private readonly extensions: Extensions) { super(args); }

  override execute(editor: Editor): string[] {
    this.count(0, 1);
    const document = editor.document;
    const context: TreeContext = { document, checkpoint: editor.checkpoint };
    const root = this.args.length ? document.find(this.arg(0)) : undefined;
    const title = root?.summary() ?? `svg (${document.width}x${document.height})`;
    const lines = [this.extensions.decorate(title, root, context)];
    const render = (children: readonly ShapeView[], prefix: string): void => {
      children.forEach((shape, index) => {
        const last = index === children.length - 1;
        const summary = this.extensions.decorate(shape.summary(), shape, context);
        lines.push(`${prefix}${last ? '└── ' : '├── '}${summary}`);
        render(shape.children, prefix + (last ? '    ' : '│   '));
      });
    };
    render(root?.children ?? document.children, '');
    return lines;
  }
}
