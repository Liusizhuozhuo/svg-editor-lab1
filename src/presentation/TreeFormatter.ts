import type { TreeDecorator } from "../domain/Extensions.js";
import type { SvgDocument } from "../domain/SvgDocument.js";
import type { Shape } from "../domain/shapes/Shape.js";
import { ShapeFormatter } from "./ShapeFormatter.js";

export class TreeFormatter {
  constructor(private readonly shapes = new ShapeFormatter(), private readonly labels = new Map<string, TreeDecorator>()) {}

  public format(document: SvgDocument, id?: string): string {
    const lines: string[] = [];
    if (id === undefined) {
      lines.push(`svg (${document.getWidth()}x${document.getHeight()})` + this.suffix(document));
      this.appendChildren(document, document.getChildren(), "", lines);
    } else {
      const shape = document.getShape(id);
      lines.push(this.shapes.inline(shape) + this.suffix(document, shape));
      this.appendChildren(document, shape.getChildren(), "", lines);
    }
    return lines.join("\n");
  }

  private suffix(document: SvgDocument, node?: Shape): string {
    return [...this.labels.values()].map(plugin => {
      const label = plugin.label(document, node);
      if (typeof label !== "string" || /[\r\n]/.test(label)) throw new Error("invalid tree label");
      return label ? " " + label : "";
    }).join("");
  }

  private appendChildren(document: SvgDocument, children: readonly Shape[], prefix: string, lines: string[]): void {
    children.forEach((child, index) => {
      const last = index === children.length - 1;
      lines.push(`${prefix}${last ? "└── " : "├── "}${this.shapes.inline(child)}` + this.suffix(document, child));
      this.appendChildren(document, child.getChildren(), prefix + (last ? "    " : "│   "), lines);
    });
  }
}
