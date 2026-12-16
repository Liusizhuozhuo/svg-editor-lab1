import type { Command } from "../../cli/CommandParser.js";
import { ParsedCommand } from "../../cli/ParsedCommand.js";
import type { TokenCursor } from "../../cli/TokenCursor.js";

export interface Directory {
  current(): string;
  entries(path: string): readonly { name: string; directory: boolean }[];
}

export class DirectoryCommand implements Command {
  constructor(private readonly directory: Directory) {}
  getName() { return "dir"; }
  getSyntax() { return "dir"; }
  parse(args: TokenCursor) {
    args.expectEnd();
    return new ParsedCommand(() => {
      let path = ".";
      try {
        path = this.directory.current();
        const items = this.directory.entries(path).filter(e => e.name !== "." && e.name !== "..");
        items.sort((a, b) => Number(b.directory) - Number(a.directory)
          || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
        return items.map(e => `${e.directory ? "[DIR]" : "[FILE]"}  ${e.name}`).join("\n")
          || "(empty directory)";
      } catch {
        throw new Error(`cannot read directory: ${path}`);
      }
    });
  }
}
