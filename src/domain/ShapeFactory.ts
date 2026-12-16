import type { ShapeImportData } from "./ShapeImportData.js";
import { DomainError } from "./DomainError.js";
import { ShapeArguments } from "./ShapeArguments.js";
import type { ShapeDefinition } from "./ShapeDefinition.js";
import type { Shape } from "./shapes/Shape.js";
export class ShapeFactory {
  constructor(private readonly definitions: ReadonlyMap<string, ShapeDefinition>) {}

  public create(type: string, id: string, values: readonly (string | number)[]): Shape {
    return this.resolve(type).create(id, new ShapeArguments(values));
  }

  public createFromSvg(type: string, id: string, data: ShapeImportData): Shape {
    const kind = data.getKind();
    const provider = kind && this.definitions.get(kind);
    const selected = provider && provider.svgTag?.() === type ? provider : this.resolve(type);
    if (selected.svgTag && selected.svgTag() !== type) throw new DomainError(`invalid SVG tag: ${type}`);
    const shape = selected.createFromSvg(id, data);
    data.applyStyles(shape);
    return shape;
  }

  private resolve(type: string): ShapeDefinition {
    const definition = this.definitions.get(type);
    if (!definition) throw new DomainError(`unknown shape type: ${type} (is the plugin loaded?)`);
    return definition;
  }

  public getSyntax(): readonly string[] {
    return Object.freeze([...this.definitions.values()].map(definition =>
      `create ${definition.getType()} <id> ${definition.getSyntax()} [in <containerId>]`.replace(/ +/g, " ")));
  }
}
