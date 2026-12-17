import { EditCommand, type Editor, type Extensions } from '../../api/index.js';

export class SetCommand extends EditCommand {
  constructor(args: readonly string[], private readonly extensions: Extensions) { super(args); }
  protected override apply(editor: Editor): string[] {
    this.count(3); const shape = editor.document.find(this.arg(0));
    this.extensions.set(shape, this.arg(1), this.arg(2));
    return [`${shape.label} updated: ${this.arg(1)}=${JSON.stringify(this.arg(2))}`];
  }
}
