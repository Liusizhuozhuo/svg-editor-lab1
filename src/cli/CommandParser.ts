import type { ParsedCommand } from "./ParsedCommand.js";
import type { TokenCursor } from "./TokenCursor.js";

export interface Command {
  getName(): string;
  getSyntax(): string;
  parse(args: TokenCursor): ParsedCommand;
}

export type CommandParser = Command;
