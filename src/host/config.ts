import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Manifest, Options } from '../api/Plugin.js';

interface ConfigEntry {
  module: string;
  enabled?: boolean;
  options?: Options;
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseConfig(value: unknown): ConfigEntry[] {
  if (!record(value) || !Array.isArray(value.plugins)) throw new Error('invalid plugin config');
  return value.plugins.map((item: unknown) => {
    if (!record(item) || typeof item.module !== 'string' || !item.module.trim() ||
        (item.enabled !== undefined && typeof item.enabled !== 'boolean') ||
        (item.options !== undefined && !record(item.options))) {
      throw new Error('invalid plugin config');
    }
    return { module: item.module, enabled: item.enabled, options: item.options };
  });
}

function findEntry(module: string, configPath: string): string | undefined {
  const local = module.startsWith('.') || isAbsolute(module);
  const specifier = local ? resolve(dirname(configPath), module) : module;
  try {
    return createRequire(configPath).resolve(specifier);
  } catch (error) {
    if (local) {
      if ((error as NodeJS.ErrnoException).code === 'MODULE_NOT_FOUND') return undefined;
      throw error;
    }
    // Packages with an import-only exports map cannot be resolved with require.
    try {
      return fileURLToPath(import.meta.resolve(module));
    } catch (failure) {
      if ((failure as NodeJS.ErrnoException).code === 'ERR_MODULE_NOT_FOUND') return undefined;
      throw failure;
    }
  }
}

export function resolvePlugin(module: string, configPath: string) {
  const entry = findEntry(module, configPath);
  if (!entry || !existsSync(entry)) return undefined;
  let directory = dirname(entry);
  while (!existsSync(join(directory, 'package.json'))) {
    const parent = dirname(directory);
    if (parent === directory) throw new Error('missing package.json');
    directory = parent;
  }
  const metadata = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'));
  const manifest: Manifest = { name: metadata.name ?? module, contributes: metadata.contributes ?? {} };
  return { entry, manifest };
}
