import type { ShapeProvider } from "../../domain/ShapeDefinition.js";
import type { ShapeArguments } from "../../domain/ShapeArguments.js";
import type { ShapeImportData } from "../../domain/ShapeImportData.js";
import { Rect } from "../../domain/shapes/Rect.js";
import { TextShape } from "../../domain/shapes/TextShape.js";
import { Box } from "./Box.js";

export class BoxProvider implements ShapeProvider {
  getType() { return "box"; }
  svgTag() { return "g"; }
  getSyntax() { return '<x> <y> <w> <h> "<title>"'; }

  create(id: string, args: ShapeArguments) {
    const x = args.number("x"), y = args.number("y");
    const width = args.number("width"), height = args.number("height");
    const title = args.text("title");
    args.expectEnd();
    return new Box(id, [
      new Rect(`${id}-rect`, x, y, width, height, "#4a90d9"),
      new TextShape(`${id}-label`, x + 20, y + height / 2 + 5, title)
    ]);
  }

  createFromSvg(id: string, data: ShapeImportData) {
    data.validate(["data-kind"], false, true);
    return new Box(id, data.getChildren());
  }
}
