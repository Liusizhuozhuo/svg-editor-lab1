import type { Command } from "./CommandParser.js";
import type { ShapeProvider } from "../domain/ShapeDefinition.js";
import type { AttributeHandler, TreeDecorator } from "../domain/Extensions.js";

export interface Contributions {
  shapes: ShapeProvider;
  commands: Command;
  attributes: AttributeHandler;
  decorators: TreeDecorator;
}
export interface PluginContext {
  register<K extends keyof Contributions>(category: K, name: string, value: Contributions[K]): void;
}
export interface Plugin {
  activate(context: PluginContext, options?: Record<string, unknown>): void | Promise<void>;
}
