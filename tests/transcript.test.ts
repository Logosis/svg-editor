import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

test('both assembly modes reproduce final stdout, stderr, exit status and saved SVG byte for byte', t => {
  const fixture = (name: string) => readFileSync(join('doc/transcript', name));
  const cwd = mkdtempSync(join(tmpdir(), 'svg-transcript-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  copyFileSync('examples/other.svg', join(cwd, 'other.svg'));
  for (const args of [[], ['--config', resolve('plugins.config.json')]]) {
    const result = spawnSync(process.execPath, [
      '--import', import.meta.resolve('tsx'), resolve('src/main.ts'), ...args,
    ], { cwd, input: fixture('cli-1.txt') });
    assert.equal(result.status, 1, result.stderr.toString());
    assert.deepEqual(result.stderr, fixture('cli-1.stderr'));
    assert.deepEqual(result.stdout, fixture('cli-1.stdout'));
    const output = join(cwd, 'demo.svg');
    assert.deepEqual(readFileSync(output), fixture('demo.svg'));
    rmSync(output);
  }
});
