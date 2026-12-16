import type { Plugin } from "../../cli/Plugin.js";
import type { Command } from "../../cli/CommandParser.js";
import type { TokenCursor } from "../../cli/TokenCursor.js";
import { ParsedCommand } from "../../cli/ParsedCommand.js";

class Stats implements Command {
  getName() { return "stats"; }
  getSyntax() { return "stats"; }
  parse(args: TokenCursor) {
    args.expectEnd();
    return new ParsedCommand(editor => {
      const pending = [...editor.getDocument().getChildren()].reverse();
      const counts = new Map<string, number>();
      let total = 0, containers = 0;
      while (pending.length) {
        const node = pending.pop()!;
        if (node.isContainer()) {
          containers++;
          for (const child of [...node.getChildren()].reverse()) pending.push(child);
        } else {
          total++;
          counts.set(node.getType(), (counts.get(node.getType()) ?? 0) + 1);
        }
      }
      const parts = [...counts].map(([type, count]) => `${type}: ${count}`);
      return [...parts, `(total ${total}, containers ${containers})`].join("  ");
    });
  }
}

export default {
  activate(ctx) { ctx.register("commands", "stats", new Stats()); }
} satisfies Plugin;
