import { Group, ShapeDefinition, type Plugin } from '../../api/index.js';
import { Circle } from './Circle.js';
import { Ellipse } from './Ellipse.js';
import { Line } from './Line.js';
import { Rect } from './Rect.js';
import { Text } from './Text.js';

const shapes = [
  new ShapeDefinition('rect', 'rect <id> <x> <y> <w> <h> [fill]', ['x', 'y', 'width', 'height'],
    (id, v) => new Rect(id, v[0]!, v[1]!, v[2]!, v[3]!), 'fill'),
  new ShapeDefinition('circle', 'circle <id> <cx> <cy> <r> [fill]', ['cx', 'cy', 'r'],
    (id, v) => new Circle(id, v[0]!, v[1]!, v[2]!), 'fill'),
  new ShapeDefinition('ellipse', 'ellipse <id> <cx> <cy> <rx> <ry> [fill]', ['cx', 'cy', 'rx', 'ry'],
    (id, v) => new Ellipse(id, v[0]!, v[1]!, v[2]!, v[3]!), 'fill'),
  new ShapeDefinition('line', 'line <id> <x1> <y1> <x2> <y2> [stroke]', ['x1', 'y1', 'x2', 'y2'],
    (id, v) => new Line(id, v[0]!, v[1]!, v[2]!, v[3]!), 'stroke'),
  new ShapeDefinition('text', 'text <id> <x> <y> "content"', ['x', 'y'],
    (id, v, text) => new Text(id, v[0]!, v[1]!, text), undefined, true),
  new ShapeDefinition('g', 'g <id>', [], id => new Group(id)),
];

export const manifest = {
  name: 'builtin-shapes',
  contributes: { shapes: shapes.map(shape => shape.name) },
};

export default {
  activate(context) {
    shapes.forEach(shape => context.registerShape(shape));
  },
} satisfies Plugin;
