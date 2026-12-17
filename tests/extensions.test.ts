import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Manifest } from '../src/api/index.js';
import pair from './fixtures/pair/index.js';
import { TestSession } from './TestSession.js';

const manifest: Manifest = JSON.parse(readFileSync(new URL('./fixtures/pair/package.json', import.meta.url), 'utf8'));

function withPair(): TestSession {
  const session = new TestSession();
  session.host.load(manifest, pair, { reply: 'pong' });
  return session;
}

test('code and config install the same four extensions, with options and dynamic help', async () => {
  const config = new TestSession();
  await config.host.configure('tests/fixtures/plugins.config.json');
  for (const s of [withPair(), config]) {
    assert.equal(s.run('ping'), 'pong');
    s.fail('ping extra', /invalid command arguments/);
    assert.match(s.run('help'), /\nping\n[\s\S]*  pair <id>/);
    s.run('init');
    s.run('create g scene');
    s.run('create pair pair1 in scene');
    assert.match(s.run('tree'), /g#pair1 \(pair\)/);
    s.run('save pair.svg');
    s.run('read pair.svg');
    assert.match(s.run('tree pair1'), /^g#pair1 \(pair\)/);
    s.fail('ungroup pair1', /cannot ungroup/);
    s.fail('delete pair1-a', /required child/);
    s.fail('addto scene pair1-b', /required child/);
    assert.equal(s.editor.document.find('pair1').kind, 'pair');
    const plain = new TestSession();
    plain.fail('ping', /unknown command: ping/);
    assert.doesNotMatch(plain.run('help'), /ping|pair/);
    plain.files.seed('pair.svg', s.snapshot());
    plain.run('read pair.svg');
    assert.equal(plain.editor.document.find('pair1').kind, 'g');
    assert.doesNotMatch(plain.run('tree'), /\(pair\)/);
    plain.fail('set pair1 color red', /unknown attribute: color/);
    plain.fail('create pair p', /unknown shape type: pair/);
  }
});

test('subtree id conflicts and malformed specialized imports preserve the document', () => {
  const s = withPair();
  s.run('init');
  s.run('create g taken-b');
  const before = s.snapshot();
  s.fail('create pair taken', /id already exists: taken-b/);
  s.files.seed('broken.svg', '<svg><g id="p" data-kind="pair"/></svg>');
  s.fail('read broken.svg', /incomplete pair/);
  assert.equal(s.snapshot(), before);
  s.run('undo');
  assert.equal(s.editor.document.count, 0);
});

test('one attribute edit has one undo unit, partial failures and conflicts preserve both stacks', () => {
  const s = withPair();
  s.run('init');
  s.run('create pair p');
  const before = s.snapshot();
  s.run('set p color red');
  const after = s.snapshot();
  assert.deepEqual(s.editor.document.find('p').children.map(child => child.attributes().fill), ['red', 'red']);
  s.run('undo');
  assert.equal(s.snapshot(), before);
  s.fail('set p color fail', /partial edit/);
  assert.equal(s.snapshot(), before);
  s.host.load({ name: 'other', contributes: { attributes: ['conflict'] } }, {
    activate(context) {
      context.registerAttribute({
        name: 'conflict', handles: (_, attr) => attr === 'color', apply() { assert.fail('ambiguous'); },
      });
    },
  });
  s.fail('set p color blue', /ambiguous attribute: color/);
  assert.equal(s.snapshot(), before);
  s.run('redo');
  assert.equal(s.snapshot(), after);
  s.run('undo');
  s.run('undo');
  assert.equal(s.editor.document.count, 0);
});

test('tree labels compose in order and a failed save does not advance the checkpoint', () => {
  const s = withPair();
  s.host.load({ name: 'checkpoint', contributes: { decorators: ['probe'] } }, {
    activate(context) {
      context.registerDecorator({
        name: 'probe',
        decorate(shape, { checkpoint }) {
          if (shape) return shape.kind === 'pair' ? 'second' : '';
          return `saved=${checkpoint.children.length}`;
        },
      });
    },
  });
  s.run('init');
  s.run('create pair p');
  assert.match(s.run('tree'), /saved=0\n└── g#p \(pair\) second/);
  s.run('save test.svg');
  s.run('delete p');
  s.files.denyWrites();
  s.fail('save', /cannot write/);
  assert.match(s.run('tree'), /saved=1/);
  s.run('undo');
  assert.match(s.run('tree p'), /^g#p \(pair\) second/);
});
