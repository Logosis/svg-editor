import type { Shape } from './Shape.js';

export interface ShapeCreator {
  create(type: string, id: string, args: readonly string[]): Shape;
}

export interface ShapeProvider {
  readonly name: string;
  readonly syntax: string;
  /** For a specialized SVG type represented by <svgTag data-kind="name">. */
  readonly svgTag?: string;
  create(id: string, args: readonly string[], shapes: ShapeCreator): Shape;
  fromSvg(
    id: string, attributes: Readonly<Record<string, string>>, text: string,
    children: readonly Shape[],
  ): Shape;
}
