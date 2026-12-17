import type { Contributions, Extensions, ShapeView, TreeContext } from '../api/Plugin.js';
import type { Command } from '../commands/Command.js';
import type { Shape } from '../model/Shape.js';
import { ShapeFactory } from '../model/ShapeFactory.js';

export type Registrations = { [K in keyof Contributions]: Map<string, Contributions[K]> };

export class PluginRegistry implements Extensions {
  readonly shapes: ShapeFactory;

  constructor(private readonly entries: Registrations) {
    this.shapes = new ShapeFactory(entries.shapes);
  }

  command(tokens: readonly string[]): Command {
    const name = tokens[0]!;
    const entry = this.entries.commands.get(name);
    if (!entry) throw new Error(`unknown command: ${name}`);
    return entry.build(tokens.slice(1), this);
  }

  help(): string[] {
    return [
      ...Array.from(this.entries.commands.values(), entry => entry.syntax),
      '', 'Shape parameters:',
      ...Array.from(this.entries.shapes.values(), entry => `  ${entry.syntax}`),
    ];
  }

  create(type: string, id: string, args: readonly string[]): Shape {
    return this.shapes.create(type, id, args);
  }

  set(shape: Shape, attribute: string, value: string): void {
    const matches = [...this.entries.attributes.values()].filter(handler => {
      const match = handler.handles(shape, attribute);
      if (typeof match !== 'boolean') throw new Error(`invalid attribute match: ${handler.name}`);
      return match;
    });
    if (matches.length > 1) throw new Error(`ambiguous attribute: ${attribute}`);
    if (matches[0]) matches[0].apply(shape, attribute, value);
    else shape.set(attribute, value);
  }

  decorate(title: string, shape: ShapeView | undefined, context: TreeContext): string {
    const parts = [title];
    for (const decorator of this.entries.decorators.values()) {
      const label = decorator.decorate(shape, context);
      if (typeof label !== 'string' || /[\r\n\u2028\u2029]/u.test(label)) {
        throw new Error(`invalid tree label: ${decorator.name}`);
      }
      if (label) parts.push(label);
    }
    return parts.join(' ');
  }
}
