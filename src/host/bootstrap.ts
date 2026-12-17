import commands, { manifest as commandManifest } from '../plugins/commands/index.js';
import shapes, { manifest as shapeManifest } from '../plugins/shapes/index.js';
import { PluginLoader } from './PluginLoader.js';

export function createHost(report?: (message: string) => void): PluginLoader {
  const host = new PluginLoader(report);
  host.load(shapeManifest, shapes);
  host.load(commandManifest, commands);
  return host;
}

export async function start(args: readonly string[]) {
  const host = createHost();
  if (args[0] === '--config') await host.configure(args[1] ?? '');
  return host.registry;
}
