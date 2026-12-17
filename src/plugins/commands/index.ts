import type { CommandRegistration, Plugin } from '../../api/index.js';
import { InitCommand } from './InitCommand.js';
import { ReadCommand } from './ReadCommand.js';
import { SaveCommand } from './SaveCommand.js';
import { CanvasCommand } from './CanvasCommand.js';
import { CreateCommand } from './CreateCommand.js';
import { DeleteCommand } from './DeleteCommand.js';
import { MoveCommand } from './MoveCommand.js';
import { ScaleCommand } from './ScaleCommand.js';
import { SetCommand } from './SetCommand.js';
import { GroupCommand } from './GroupCommand.js';
import { UngroupCommand } from './UngroupCommand.js';
import { AddToCommand } from './AddToCommand.js';
import { FrontCommand } from './FrontCommand.js';
import { BackCommand } from './BackCommand.js';
import { TreeCommand } from './TreeCommand.js';
import { ShowCommand } from './ShowCommand.js';
import { HelpCommand } from './HelpCommand.js';
import { UndoCommand } from './UndoCommand.js';
import { RedoCommand } from './RedoCommand.js';

const commands: CommandRegistration[] = [
  { name: 'init', syntax: 'init [w] [h]', build: args => new InitCommand(args) },
  { name: 'read', syntax: 'read <file.svg>', build: args => new ReadCommand(args) },
  { name: 'save', syntax: 'save [file.svg]', build: args => new SaveCommand(args) },
  { name: 'canvas', syntax: 'canvas [w h]', build: args => new CanvasCommand(args) },
  { name: 'create', syntax: 'create <type> <id> [params...] [in <containerId>]', build: (args, extensions) => new CreateCommand(args, extensions) },
  { name: 'delete', syntax: 'delete <id>', build: args => new DeleteCommand(args) },
  { name: 'move', syntax: 'move <id> <dx> <dy>', build: args => new MoveCommand(args) },
  { name: 'scale', syntax: 'scale <id> <factor>', build: args => new ScaleCommand(args) },
  { name: 'set', syntax: 'set <id> <attr> <value>', build: (args, extensions) => new SetCommand(args, extensions) },
  { name: 'group', syntax: 'group <newGid> <id1> [id2...]', build: args => new GroupCommand(args) },
  { name: 'ungroup', syntax: 'ungroup <gid>', build: args => new UngroupCommand(args) },
  { name: 'addto', syntax: 'addto <gid> <id>', build: args => new AddToCommand(args) },
  { name: 'front', syntax: 'front <id>', build: args => new FrontCommand(args) },
  { name: 'back', syntax: 'back <id>', build: args => new BackCommand(args) },
  { name: 'tree', syntax: 'tree [id]', build: (args, extensions) => new TreeCommand(args, extensions) },
  { name: 'show', syntax: 'show <id>', build: args => new ShowCommand(args) },
  { name: 'undo', syntax: 'undo', build: args => new UndoCommand(args) },
  { name: 'redo', syntax: 'redo', build: args => new RedoCommand(args) },
  { name: 'help', syntax: 'help', build: (args, extensions) => new HelpCommand(args, extensions.help()) },
];

export const manifest = {
  name: 'builtin-commands',
  contributes: { commands: commands.map(command => command.name) },
};

export default {
  activate(context) {
    commands.forEach(command => context.registerCommand(command));
  },
} satisfies Plugin;
