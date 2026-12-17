import { EditCommand, type Editor } from '../../api/index.js';

export class BackCommand extends EditCommand {
  constructor(args: readonly string[]) { super(args); }
  protected override apply(editor: Editor): string[] {
    this.count(1); const shape = editor.document.find(this.arg(0)); editor.document.reorder(shape.id, false);
    return [`${shape.label} sent to back`];
  }
}
