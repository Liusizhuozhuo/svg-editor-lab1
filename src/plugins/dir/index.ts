import type { Plugin } from "../../cli/Plugin.js";
import { DirectoryCommand } from "./DirectoryCommand.js";
import { NodeDirectory } from "./NodeDirectory.js";

export default {
  activate(ctx) { ctx.register("commands", "dir", new DirectoryCommand(new NodeDirectory())); }
} satisfies Plugin;
