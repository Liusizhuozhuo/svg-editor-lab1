import { readdirSync } from "node:fs";
import type { Directory } from "./DirectoryCommand.js";

export class NodeDirectory implements Directory {
  current() { return process.cwd(); }
  entries(path: string) {
    return readdirSync(path, { withFileTypes: true }).map(entry => ({
      name: entry.name, directory: entry.isDirectory()
    }));
  }
}
