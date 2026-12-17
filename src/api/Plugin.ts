import type { Command } from '../commands/Command.js';
import type { Shape } from '../model/Shape.js';
import type { ShapeCreator, ShapeProvider } from '../model/ShapeProvider.js';
import type { SvgDocument } from '../model/SvgDocument.js';

export interface ShapeView extends Pick<Shape, 'id' | 'type' | 'kind' | 'isContainer' | 'attributes' | 'text' | 'summary'> {
  readonly children: readonly ShapeView[];
}

export interface DocumentView extends Pick<SvgDocument, 'width' | 'height'> {
  readonly children: readonly ShapeView[];
}

export interface TreeContext {
  readonly document: DocumentView;
  readonly checkpoint: DocumentView;
}

export interface TreeDecorator {
  readonly name: string;
  /** The canvas row has no shape. An empty string adds no label. */
  decorate(shape: ShapeView | undefined, context: TreeContext): string;
}

export interface AttributeHandler {
  readonly name: string;
  handles(shape: ShapeView, attribute: string): boolean;
  apply(shape: Shape, attribute: string, value: string): void;
}

export interface Extensions extends ShapeCreator {
  help(): string[];
  set(shape: Shape, attribute: string, value: string): void;
  decorate(title: string, shape: ShapeView | undefined, context: TreeContext): string;
}

export interface CommandRegistration {
  readonly name: string;
  readonly syntax: string;
  build(args: readonly string[], extensions: Extensions): Command;
}

export interface Contributions {
  shapes: ShapeProvider;
  commands: CommandRegistration;
  decorators: TreeDecorator;
  attributes: AttributeHandler;
}

export type Manifest = {
  name: string;
  contributes: { [K in keyof Contributions]?: readonly string[] };
};

export interface PluginContext {
  registerShape(provider: ShapeProvider): void;
  registerCommand(command: CommandRegistration): void;
  registerDecorator(decorator: TreeDecorator): void;
  registerAttribute(handler: AttributeHandler): void;
}

export type Options = Readonly<Record<string, unknown>>;

export interface Plugin {
  activate(context: PluginContext, options: Options): void;
}
