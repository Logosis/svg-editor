import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createHost } from '../src/host/bootstrap.js';
import { TestSession } from './TestSession.js';

test('config errors are isolated, skipped modules stay unloaded and all staged entries roll back', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'svg-plugins-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  function plugin(path: string, source: string, decorators: string[] = []): void {
    const folder = join(dir, path);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'package.json'), JSON.stringify({
      type: 'module', main: 'index.js', name: path, contributes: { decorators },
    }));
    writeFileSync(join(folder, 'index.js'), source);
  }

  const tag = (name: string) => `ctx.registerDecorator({ name: '${name}', decorate: () => '${name}' });`;
  plugin('named', 'export const plugin = {};');
  plugin('broken', 'import "./missing-dependency.js";');
  plugin('throws', `export default { activate(ctx) { ${tag('partial')} throw Error("stop"); } };`, ['partial']);
  plugin('mismatch', `export default { activate(ctx) { ${tag('extra')} } };`, ['wrong']);
  plugin('duplicate', `export default { activate(ctx) { ${tag('discard')} ${tag('first')} } };`, ['discard', 'first']);
  plugin('first', `export default { activate(ctx) { ${tag('first')} } };`, ['first']);
  plugin('node_modules/last', `export default { activate(ctx) { ${tag('last')} } };`, ['last']);
  const config = join(dir, 'plugins.json');
  const modules = ['./first', './absent', './named', './broken', './throws', './mismatch', './duplicate', 'last'];
  writeFileSync(config, JSON.stringify({
    plugins: [{ module: './disabled', enabled: false }, ...modules.map(module => ({ module }))],
  }));
  const errors: string[] = [];
  const host = createHost(message => errors.push(message));
  await host.configure(config);
  assert.equal(errors.length, 6, errors.join('\n'));
  assert.equal(errors[0], 'error: plugin not found: ./absent');
  assert.equal(errors[1], 'error: plugin has no default export: ./named');
  assert.match(errors[2]!, /^error: plugin failed to activate: broken \(.*missing-dependency/);
  assert.equal(errors[3], 'error: plugin failed to activate: throws (stop)');
  assert.match(errors[4]!, /^error: plugin manifest mismatch: mismatch \(declared: .*wrong.*registered: .*extra/);
  assert.equal(errors[5], 'error: duplicate registration: decorators/first');
  const empty = { width: 1, height: 1, children: [] };
  assert.equal(host.registry.decorate('root', undefined, { document: empty, checkpoint: empty }), 'root first last');
});

test('invalid config is rejected in full before any activation', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'svg-invalid-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'config.json');
  for (const source of ['{', '{}', '{"plugins":[{"module":"missing"},{"module":"x","enabled":42}]}',
    '{"plugins":[{"module":"x","options":[]}]}']) {
    const errors: string[] = [];
    const host = createHost(message => errors.push(message));
    writeFileSync(file, source);
    await host.configure(file);
    assert.deepEqual(errors, ['error: invalid plugin config']);
    assert.match(host.registry.help().join('\n'), /rect <id>/);
  }
});

test('code assembly also rejects duplicates inside a plugin and across categories of a bad manifest', () => {
  const errors: string[] = [];
  const host = createHost(message => errors.push(message));
  const decorator = { name: 'tag', decorate: () => 'tag' };
  host.load({ name: 'twice', contributes: { decorators: ['tag'] } }, {
    activate(ctx) {
      ctx.registerDecorator(decorator);
      ctx.registerDecorator(decorator);
    },
  });
  host.load({ name: 'wrong', contributes: { commands: ['tag'] } }, {
    activate(ctx) { ctx.registerDecorator(decorator); },
  });
  host.load({ name: 'retry', contributes: { decorators: ['tag'] } }, {
    activate(ctx) { ctx.registerDecorator(decorator); },
  });
  assert.equal(errors.length, 2);
  assert.equal(errors[0], 'error: duplicate registration: decorators/tag');
  assert.match(errors[1]!, /manifest mismatch: wrong/);
});

test('invalid extensions fail during activation and cannot occupy a registration name', () => {
  const errors: string[] = [];
  const host = createHost(message => errors.push(message));
  const manifest = { name: 'test', contributes: { decorators: ['tag'] } };
  host.load(manifest, {
    activate(ctx) {
      // @ts-expect-error A dynamically loaded JavaScript plugin may omit the method.
      ctx.registerDecorator({ name: 'tag' });
    },
  });
  host.load(manifest, {
    activate(ctx) { ctx.registerDecorator({ name: 'tag', decorate: () => 'ok' }); },
  });
  assert.deepEqual(errors, ['error: plugin failed to activate: test (invalid extension: decorators/tag)']);
});

test('disabled optional plugins leave a usable CLI', async () => {
  const s = new TestSession();
  await s.host.configure('plugins.config.json');
  s.run('init');
  s.run('create g scene');
  assert.equal(s.run('tree'), 'svg (800x600)\n└── g#scene');
});
