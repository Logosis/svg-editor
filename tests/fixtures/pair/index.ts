import {
  Command, Group, type AttributeHandler, type Plugin, type Shape, type ShapeCreator,
  type ShapeProvider, type ShapeView, type TreeDecorator,
} from '../../../src/api/index.js';

class Pair extends Group {
  constructor(id: string, children: readonly Shape[]) {
    super(id);
    if (children.length !== 2) throw new Error('incomplete pair');
    this.preserve('data-kind', this.kind);
    children.forEach(child => this.insert(child));
  }
  override get kind(): string { return 'pair'; }
  override get canUngroup(): boolean { return false; }
  override remove(): never { throw new Error('required child'); }
  override clone(): Pair {
    return this.copyAppearance(new Pair(this.id, this.children.map(item => item.clone())));
  }
}

class PairProvider implements ShapeProvider {
  readonly name = 'pair';
  readonly syntax = 'pair <id>';
  readonly svgTag = 'g';
  create(id: string, _args: readonly string[], shapes: ShapeCreator): Pair {
    return new Pair(id, ['a', 'b'].map(key => shapes.create('circle', `${id}-${key}`, ['1', '2', '3'])));
  }
  fromSvg(id: string, _attrs: unknown, _text: string, children: readonly Shape[]): Pair {
    return new Pair(id, children);
  }
}

class PairColor implements AttributeHandler {
  readonly name = 'pair-color';
  handles(shape: ShapeView, attribute: string): boolean {
    return shape.kind === 'pair' && attribute === 'color';
  }
  apply(shape: Shape, _attribute: string, value: string): void {
    for (const child of shape.children) {
      child.set('fill', value);
      if (value === 'fail') throw new Error('partial edit');
    }
  }
}

class PairTag implements TreeDecorator {
  readonly name = 'pair-tag';
  decorate(shape?: ShapeView): string { return shape?.kind === 'pair' ? '(pair)' : ''; }
}

class PingCommand extends Command {
  constructor(args: readonly string[], private readonly reply: string) { super(args); }
  override execute(): string[] {
    this.count(0);
    return [this.reply];
  }
}

export default {
  activate(context, options) {
    context.registerShape(new PairProvider());
    context.registerCommand({
      name: 'ping', syntax: 'ping', build: args => new PingCommand(args, String(options.reply)),
    });
    context.registerAttribute(new PairColor());
    context.registerDecorator(new PairTag());
  },
} satisfies Plugin;
