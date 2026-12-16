import { DomainError } from "../domain/DomainError.js";
import type { AttributeHandler } from "../domain/Extensions.js";
import { AttributeSnapshot } from "../domain/AttributeSnapshot.js";
import type { SvgDocument } from "../domain/SvgDocument.js";
import type { Shape } from "../domain/shapes/Shape.js";
import { CommandResult } from "./CommandResult.js";
import { EditCommand } from "./EditCommand.js";

export class SetCommand extends EditCommand {
  private messages: { updated: string; undone: string } | void = undefined;
  private target: Shape | undefined;
  private before: AttributeSnapshot | undefined;
  private after: AttributeSnapshot | undefined;

  constructor(
    private readonly id: string,
    private readonly attribute: string,
    private readonly value: string | number,
    private readonly handlers: ReadonlyMap<string, AttributeHandler> = new Map()
  ) { super(); }

  protected override apply(document: SvgDocument): CommandResult {
    const target = document.getShape(this.id);
    const matches = [...this.handlers.values()].filter(h => h.handles(target, this.attribute));
    if (matches.length > 1) throw new DomainError(`ambiguous attribute: ${this.attribute}`);
    const capture = () => {
      const nodes = [target];
      if (matches.length) for (const node of nodes) nodes.push(...node.getChildren());
      const snapshots = nodes.map(node => node.captureAttributes());
      return new AttributeSnapshot(() => snapshots.forEach(snapshot => snapshot.restore()));
    };
    const before = capture();
    try {
      if (matches[0]) this.messages = matches[0].apply(target, this.attribute, String(this.value));
      else target.setAttribute(this.attribute, this.value);
      this.after = capture();
    } catch (error) {
      before.restore();
      throw error;
    }
    this.target = target;
    this.before = before;
    return this.updatedResult();
  }

  protected override revert(document: SvgDocument): CommandResult {
    this.assertTarget(document);
    this.before!.restore();
    return new CommandResult(this.messages?.undone ?? `${this.target!.getType()}#${this.id} attribute change undone`);
  }

  protected override reapply(document: SvgDocument): CommandResult {
    this.assertTarget(document);
    this.after!.restore();
    return this.updatedResult();
  }

  private assertTarget(document: SvgDocument): void {
    if (document.getShape(this.id) !== this.target) {
      throw new DomainError("cannot restore attribute: target shape changed");
    }
  }

  private updatedResult(): CommandResult {
    return new CommandResult(this.messages?.updated ?? `${this.target!.getType()}#${this.id} updated: ${this.attribute}=${JSON.stringify(this.value)}`);
  }
}
