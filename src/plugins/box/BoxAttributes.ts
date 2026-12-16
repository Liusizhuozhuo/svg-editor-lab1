import type { AttributeHandler } from "../../domain/Extensions.js";
import type { Shape } from "../../domain/shapes/Shape.js";
import { Box } from "./Box.js";

export class BoxAttributes implements AttributeHandler {
  handles(target: Shape, key: string) {
    return target instanceof Box && (key === "fill" || key === "label");
  }

  apply(target: Box, key: string, value: string) {
    const id = target.getId();
    if (key === "fill") {
      target.fillPanel(value);
      return { updated: `box#${id} fill propagated to ${id}-rect`, undone: `box#${id} fill restored` };
    }
    const before = target.getTitle();
    target.setTitle(value);
    return {
      updated: `box#${id} label updated: ${JSON.stringify(value)}`,
      undone: `box#${id} label restored: ${JSON.stringify(before)}`
    };
  }
}
