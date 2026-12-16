import type { Contributions, Plugin, PluginContext } from "../cli/Plugin.js";

type Category = keyof Contributions;
const methods = {
  shapes: ["getType", "getSyntax", "create", "createFromSvg"],
  commands: ["getName", "getSyntax", "parse"],
  decorators: ["label"],
  attributes: ["handles", "apply"]
};
const categories = Object.keys(methods) as Category[];
export interface Manifest {
  name: string;
  contributes?: Partial<Record<Category, string[]>>;
}

export class Registry {
  readonly shapes = new Map<string, Contributions["shapes"]>();
  readonly commands = new Map<string, Contributions["commands"]>();
  readonly decorators = new Map<string, Contributions["decorators"]>();
  readonly attributes = new Map<string, Contributions["attributes"]>();

  async install(manifest: Manifest, plugin: Plugin, options?: Record<string, unknown>) {
    const pending = new Map<string, () => void>();
    let duplicate: string | undefined;
    const context: PluginContext = {
      register: <K extends Category>(category: K, name: string, value: Contributions[K]) => {
        const key = `${category}/${name}`;
        if (!categories.includes(category) || typeof name !== "string" || !name || /\s/.test(name)
          || methods[category].some(method => typeof Reflect.get(value, method) !== "function")
          || (category === "commands" && (value as Contributions["commands"]).getName() !== name)
          || (category === "shapes" && (value as Contributions["shapes"]).getType() !== name)) {
          throw new Error(`invalid registration: ${key}`);
        }
        const table: Map<string, Contributions[K]> = this[category] as Map<string, Contributions[K]>;
        if (table.has(name) || pending.has(key)) {
          duplicate = `duplicate registration: ${key}`;
          throw new Error(duplicate);
        }
        pending.set(key, () => table.set(name, value));
      }
    };
    try {
      await plugin.activate(context, options);
    } catch (error) {
      if (duplicate) throw new Error(duplicate);
      throw new Error(`plugin failed to activate: ${manifest.name} (${error instanceof Error ? error.message : error})`);
    }
    if (duplicate) throw new Error(duplicate);
    const declared = [...new Set(Object.entries(manifest.contributes ?? {}).flatMap(([category, names]) =>
      Array.isArray(names) && names.every(name => typeof name === "string" && name.length > 0)
        && categories.includes(category as Category)
        ? names.map(name => `${category}/${name}`) : ["invalid"]))].sort();
    const actual = [...pending.keys()].sort();
    if (JSON.stringify(declared) !== JSON.stringify(actual)) {
      throw new Error(`plugin manifest mismatch: ${manifest.name} (declared: ${declared.join(", ")}, registered: ${actual.join(", ")})`);
    }
    for (const commit of pending.values()) commit();
  }
}
