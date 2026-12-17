import { EditCommand, type Editor } from '../../api/index.js';

export class FrontCommand extends EditCommand {
  constructor(args: readonly string[]) { super(args); }
  protected override apply(editor: Editor): string[] {
    this.count(1); const shape = editor.document.find(this.arg(0)); editor.document.reorder(shape.id, true);
    return [`${shape.label} brought to front`];
  }
}
