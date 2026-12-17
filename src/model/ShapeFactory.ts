import type { Shape } from './Shape.js';
import type { ShapeCreator, ShapeProvider } from './ShapeProvider.js';

export class ShapeFactory implements ShapeCreator {
  constructor(private readonly providers: ReadonlyMap<string, ShapeProvider>) {}

  private provider(type: string): ShapeProvider {
    const provider = this.providers.get(type);
    if (!provider) throw new Error(`unknown shape type: ${type} (is the plugin loaded?)`);
    return provider;
  }

  create(type: string, id: string, args: readonly string[]): Shape {
    const shape = this.provider(type).create(id, args, this);
    if (shape.id !== id) throw new Error(`unexpected shape id: ${shape.id}`);
    return shape;
  }

  fromSvg(tag: string, id: string, attributes: Readonly<Record<string, string>>, text: string, children: readonly Shape[]): Shape {
    const kind = attributes['data-kind'];
    const specialized = kind ? this.providers.get(kind) : undefined;
    const provider = specialized && specialized.svgTag === tag ? specialized : this.provider(tag);
    const shape = provider.fromSvg(id, attributes, text, children);
    if (shape.id !== id) throw new Error(`unexpected shape id: ${shape.id}`);
    if (children.length && !shape.isContainer) throw new Error(`unsupported nested content in <${tag}>`);
    return shape;
  }
}
