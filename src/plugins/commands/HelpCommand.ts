import { Command } from '../../api/index.js';
export class HelpCommand extends Command {
  constructor(args: readonly string[], private readonly syntax: readonly string[]) { super(args); }
  override execute(): string[] {
    this.count(0);
    return [
      ...this.syntax,
      'Set: fill / stroke / stroke-width, own geometry attributes, text content via text.',
      'All create forms accept trailing in <containerId>. Ctrl+C / Ctrl+D exits; EOF ends a script.',
    ];
  }
}
