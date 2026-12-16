import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Plugin } from "../cli/Plugin.js";
import type { Registry, Manifest } from "./Registry.js";

type Entry = { module: string; enabled?: boolean; options?: Record<string, unknown>; load?: () => Promise<{ default: Plugin }> };
const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
const valid = (item: unknown) => object(item) && typeof item.module === "string" && item.module.trim()
  && (item.enabled === undefined || typeof item.enabled === "boolean")
  && (item.options === undefined || object(item.options))
  && Object.keys(item).every(key => ["module", "enabled", "options"].includes(key));

export class Loader {
  constructor(private readonly registry: Registry, private readonly report = (line: string) => console.error(line)) {}

  async config(file: string) {
    let entries: Entry[];
    try {
      const config = JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
      if (!object(config) || !Array.isArray(config.plugins) || !config.plugins.every(valid)) throw new Error();
      entries = config.plugins;
    } catch {
      this.report("error: invalid plugin config");
      return;
    }
    await this.load(entries, file);
  }

  async load(entries: Entry[], file: string) {
    const resolver = createRequire(resolve(file));
    for (const entry of entries) {
      if (entry.enabled === false) continue;
      const spec = entry.module;
      let path: string;
      try {
        path = resolver.resolve(spec);
      } catch {
        this.report(`error: plugin not found: ${spec}`);
        continue;
      }
      let name = spec;
      try {
        // Local source packages may point at a separately compiled entry.
        let dir = spec.startsWith(".") || isAbsolute(spec) ? resolve(dirname(file), spec) : dirname(path);
        if (!existsSync(join(dir, "package.json"))) dir = dirname(path);
        while (!existsSync(join(dir, "package.json")) && dirname(dir) !== dir) dir = dirname(dir);
        const manifest: Manifest = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
        name = manifest.name ?? spec;
        const plugin = (await (entry.load ? entry.load() : import(pathToFileURL(path).href))).default;
        if (!plugin) {
          this.report(`error: plugin has no default export: ${spec}`);
          continue;
        }
        await this.registry.install(manifest, plugin, entry.options);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.report("error: " + (/^(plugin manifest mismatch:|duplicate registration:|plugin failed to activate:)/.test(message)
          ? message : `plugin failed to activate: ${name} (${message})`).replace(/[\r\n]+/g, " "));
      }
    }
  }
}
