import { DomainError } from "../domain/DomainError.js";
import { ShapeFactory } from "../domain/ShapeFactory.js";
import type { CommandParser } from "./CommandParser.js";
import type { ParsedCommand } from "./ParsedCommand.js";
import { Tokenizer } from "./Tokenizer.js";
import { TokenCursor } from "./TokenCursor.js";

export class CommandRouter {
  private readonly tokenizer = new Tokenizer();
  constructor(private readonly parsers: ReadonlyMap<string, CommandParser>, private readonly factory: ShapeFactory) {}

  public parse(line: string): ParsedCommand | undefined {
    const args = new TokenCursor(this.tokenizer.tokenize(line));
    if (!args.hasNext()) return undefined;
    const name = args.readString("command");
    const parser = this.parsers.get(name);
    if (!parser) throw new DomainError(`unknown command: ${name}`);
    return parser.parse(args);
  }

  public getHelp(): string {
    return ["Available commands:", ...[...this.parsers.values()].map(parser => `  ${parser.getSyntax()}`),
      "", "Shape parameters:", ...this.factory.getSyntax().map(syntax => `  ${syntax}`),
      "", 'Use double quotes for arguments containing spaces. Lines starting with # are comments.',
      "EOF or Ctrl+C ends the session."].join("\n");
  }
}
