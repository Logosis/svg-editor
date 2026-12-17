import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Contributions, Manifest, Options, Plugin, PluginContext } from '../api/Plugin.js';
import { PluginRegistry, type Registrations } from '../cli/PluginRegistry.js';
import { parseConfig, resolvePlugin } from './config.js';

const categories = ['shapes', 'commands', 'decorators', 'attributes'] as const;
type Category = keyof Contributions;
const requiredMethods = {
  shapes: ['create', 'fromSvg'], commands: ['build'], decorators: ['decorate'], attributes: ['handles', 'apply'],
};

function reason(error: unknown): string {
  return (error instanceof Error ? error.message : String(error)).replace(/[\r\n\u2028\u2029]+/g, ' ');
}

function describe(entries: Manifest['contributes']): string {
  return JSON.stringify(Object.fromEntries(categories.map(category => {
    const names = entries[category];
    return [category, Array.isArray(names) ? [...names].sort() : names ?? []];
  })));
}

export class PluginLoader {
  private readonly entries: Registrations = {
    shapes: new Map(), commands: new Map(), decorators: new Map(), attributes: new Map(),
  };
  readonly registry = new PluginRegistry(this.entries);

  constructor(private readonly report: (message: string) => void = console.error) {}

  load(manifest: Manifest, plugin: Plugin, options: Options = {}): void {
    const { name, contributes } = manifest;
    const actual: Record<Category, string[]> = { shapes: [], commands: [], decorators: [], attributes: [] };
    const commit: (() => void)[] = [];
    let duplicate: string | undefined;

    const register = <K extends Category>(category: K, entry: Contributions[K]): void => {
      const key = entry.name;
      if (!key || typeof key !== 'string' || /\s/.test(key)) throw new Error(`invalid name in ${category}`);
      if (requiredMethods[category].some(method => typeof Reflect.get(entry, method) !== 'function') ||
          ((category === 'commands' || category === 'shapes') && typeof Reflect.get(entry, 'syntax') !== 'string')) {
        throw new Error(`invalid extension: ${category}/${key}`);
      }
      const target: Map<string, Contributions[K]> = this.entries[category];
      if (target.has(key) || actual[category].includes(key)) {
        duplicate = `duplicate registration: ${category}/${key}`;
        throw new Error(duplicate);
      }
      actual[category].push(key);
      commit.push(() => target.set(key, entry));
    };

    const context: PluginContext = {
      registerShape: shape => register('shapes', shape),
      registerCommand: command => register('commands', command),
      registerDecorator: decorator => register('decorators', decorator),
      registerAttribute: handler => register('attributes', handler),
    };

    try {
      const activation: unknown = plugin.activate(context, options);
      if (activation instanceof Promise) {
        activation.catch(() => {});
        throw new Error('activate must be synchronous');
      }
      if (duplicate) throw new Error(duplicate);
      const declared = describe(contributes);
      const registered = describe(actual);
      if (declared !== registered || Object.keys(contributes).some(key => !categories.includes(key as Category))) {
        this.report(`error: plugin manifest mismatch: ${name} (declared: ${declared}, registered: ${registered})`);
        return;
      }
      commit.forEach(apply => apply());
    } catch (error) {
      this.report(`error: ${duplicate ?? `plugin failed to activate: ${name} (${reason(error)})`}`);
    }
  }

  async configure(file: string): Promise<void> {
    const path = resolve(file);
    let entries;
    try {
      entries = parseConfig(JSON.parse(readFileSync(path, 'utf8')));
    } catch {
      this.report('error: invalid plugin config');
      return;
    }

    for (const { module, enabled, options } of entries) {
      if (enabled === false) continue;
      let name = module;
      try {
        const resolved = resolvePlugin(module, path);
        if (!resolved) {
          this.report(`error: plugin not found: ${module}`);
          continue;
        }
        const { entry, manifest } = resolved;
        name = manifest.name;
        const namespace = await import(pathToFileURL(entry).href);
        if (!('default' in namespace)) {
          this.report(`error: plugin has no default export: ${module}`);
          continue;
        }
        this.load(manifest, namespace.default, options);
      } catch (error) {
        this.report(`error: plugin failed to activate: ${name} (${reason(error)})`);
      }
    }
  }
}
