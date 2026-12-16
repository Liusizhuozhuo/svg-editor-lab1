import type { Shape } from "./shapes/Shape.js";
import type { SvgDocument } from "./SvgDocument.js";

export interface AttributeHandler {
  handles(target: Shape, attribute: string): boolean;
  apply(target: Shape, attribute: string, value: string): void | { updated: string; undone: string };
}

export interface TreeDecorator {
  checkpoint?(document: SvgDocument): void;
  label(document: SvgDocument, node?: Shape): string;
}
