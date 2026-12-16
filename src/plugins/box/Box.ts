import { Group } from "../../domain/shapes/Group.js";
import type { Shape } from "../../domain/shapes/Shape.js";
import { DomainError } from "../../domain/DomainError.js";

export class Box extends Group {
  private readonly panel: Shape;
  private readonly title: Shape;

  constructor(id: string, children: readonly Shape[]) {
    const panel = children.find(child => child.getId() === `${id}-rect`);
    const title = children.find(child => child.getId() === `${id}-label`);
    if (panel?.getType() !== "rect" || title?.getType() !== "text") {
      throw new DomainError(`invalid box: ${id} (expected rect#${id}-rect and text#${id}-label)`);
    }
    super(id, children);
    this.panel = panel;
    this.title = title;
  }

  override getType() { return "box"; }
  override svgTag() { return "g"; }
  override canUngroup() { return false; }
  override assertCanDetach(child: Shape) {
    if (child === this.panel || child === this.title) {
      throw new DomainError(`cannot detach required part: ${child.getId()}`);
    }
  }
  override creationDetails() {
    return ` (g#${this.getId()} + rect#${this.panel.getId()} + text#${this.title.getId()})`;
  }

  fillPanel(color: string) { this.panel.setAttribute("fill", color); }
  setTitle(text: string) { this.title.setAttribute("text", text); }
  getTitle() { return String(this.title.getAttributes().text); }
}
