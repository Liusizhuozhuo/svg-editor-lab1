import type { Plugin } from "../../cli/Plugin.js";
import type { TreeDecorator } from "../../domain/Extensions.js";
import type { Shape } from "../../domain/shapes/Shape.js";
import type { SvgDocument } from "../../domain/SvgDocument.js";

class BoxLabel implements TreeDecorator {
  label(_document: SvgDocument, node?: Shape) {
    return node?.getType() === "box" ? "(box)" : "";
  }
}

export default {
  activate(ctx) { ctx.register("decorators", "box-type-label", new BoxLabel()); }
} satisfies Plugin;
