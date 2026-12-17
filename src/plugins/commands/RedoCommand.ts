import { Command, type CommandHistory, type Editor } from '../../api/index.js';

export class RedoCommand extends Command {
  constructor(args: readonly string[]) { super(args); }
  override execute(editor: Editor, history: CommandHistory): string[] {
    this.count(0); void editor.document; return history.redo(editor);
  }
}
