import type { Plugin } from "../../cli/Plugin.js";
import type { TreeDecorator } from "../../domain/Extensions.js";
import type { Shape } from "../../domain/shapes/Shape.js";
import type { SvgDocument } from "../../domain/SvgDocument.js";

class ModifiedStar implements TreeDecorator {
  private saved = new Map<string, string>();
  private canvas = "";

  private signature(document: SvgDocument, node?: Shape) {
    const children = (node ?? document).getChildren().map(child => child.getId());
    return JSON.stringify(node
      ? [node.getType(), node.getAttributes(), node.getParent()?.getId(), children]
      : [document.getWidth(), document.getHeight(), children]);
  }

  checkpoint(document: SvgDocument) {
    const saved = new Map<string, string>();
    const nodes = [...document.getChildren()];
    for (const node of nodes) {
      saved.set(node.getId(), this.signature(document, node));
      nodes.push(...node.getChildren());
    }
    this.canvas = this.signature(document);
    this.saved = saved;
  }

  label(document: SvgDocument, node?: Shape): string {
    const before = node ? this.saved.get(node.getId()) : this.canvas;
    if (before !== this.signature(document, node)) return "*";
    // Descendant changes propagate up even when the parent has no own edits.
    return (node ?? document).getChildren().some(child => this.label(document, child)) ? "*" : "";
  }
}

export default {
  activate(ctx) { ctx.register("decorators", "modified-star", new ModifiedStar()); }
} satisfies Plugin;
