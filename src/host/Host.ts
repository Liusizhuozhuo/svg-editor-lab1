import { RectDefinition } from "../domain/definitions/RectDefinition.js";
import { CircleDefinition } from "../domain/definitions/CircleDefinition.js";
import { EllipseDefinition } from "../domain/definitions/EllipseDefinition.js";
import { LineDefinition } from "../domain/definitions/LineDefinition.js";
import { TextShapeDefinition } from "../domain/definitions/TextShapeDefinition.js";
import { GroupDefinition } from "../domain/definitions/GroupDefinition.js";

import { ReadCommandParser } from "../cli/parsers/ReadCommandParser.js";
import { SaveCommandParser } from "../cli/parsers/SaveCommandParser.js";
import { CanvasCommandParser } from "../cli/parsers/CanvasCommandParser.js";
import { DeleteCommandParser } from "../cli/parsers/DeleteCommandParser.js";
import { ScaleCommandParser } from "../cli/parsers/ScaleCommandParser.js";
import { SetCommandParser } from "../cli/parsers/SetCommandParser.js";
import { UngroupCommandParser } from "../cli/parsers/UngroupCommandParser.js";
import { AddToCommandParser } from "../cli/parsers/AddToCommandParser.js";
import { FrontCommandParser } from "../cli/parsers/FrontCommandParser.js";
import { BackCommandParser } from "../cli/parsers/BackCommandParser.js";
import { GroupCommandParser } from "../cli/parsers/GroupCommandParser.js";
import { InitCommandParser } from "../cli/parsers/InitCommandParser.js";
import { CreateCommandParser } from "../cli/parsers/CreateCommandParser.js";
import { MoveCommandParser } from "../cli/parsers/MoveCommandParser.js";
import { UndoCommandParser } from "../cli/parsers/UndoCommandParser.js";
import { RedoCommandParser } from "../cli/parsers/RedoCommandParser.js";
import { TreeCommandParser } from "../cli/parsers/TreeCommandParser.js";
import { ShowCommandParser } from "../cli/parsers/ShowCommandParser.js";
import { HelpCommandParser } from "../cli/parsers/HelpCommandParser.js";
import { CommandRouter } from "../cli/CommandRouter.js";
import { CliApplication } from "../cli/CliApplication.js";
import { CommandExecutor } from "../application/CommandExecutor.js";
import { ShapeFactory } from "../domain/ShapeFactory.js";
import { TreeFormatter } from "../presentation/TreeFormatter.js";
import { SvgReader } from "../infrastructure/SvgReader.js";
import { SvgFileRepository } from "../infrastructure/SvgFileRepository.js";
import { Registry } from "./Registry.js";

export class Host {
  readonly registry = new Registry();
  readonly factory = new ShapeFactory(this.registry.shapes);
  readonly router = new CommandRouter(this.registry.commands, this.factory);
  readonly handlers = this.registry.attributes;
  readonly labels = this.registry.decorators;

  constructor() {
    for (const shape of [new RectDefinition(), new CircleDefinition(), new EllipseDefinition(), new LineDefinition(), new TextShapeDefinition(), new GroupDefinition()]) {
      this.registry.shapes.set(shape.getType(), shape);
    }
    for (const command of [new ReadCommandParser(), new SaveCommandParser(), new CanvasCommandParser(), new InitCommandParser(), new CreateCommandParser(this.factory),
      new DeleteCommandParser(), new ScaleCommandParser(), new SetCommandParser(this.handlers), new UngroupCommandParser(), new AddToCommandParser(), new FrontCommandParser(), new BackCommandParser(), new GroupCommandParser(),
      new MoveCommandParser(), new UndoCommandParser(), new RedoCommandParser(),
      new TreeCommandParser(new TreeFormatter(undefined, this.labels)), new ShowCommandParser(), new HelpCommandParser(() => this.router.getHelp())]) {
      this.registry.commands.set(command.getName(), command);
    }
  }

  application(editor = new CommandExecutor(new SvgFileRepository(new SvgReader(this.factory)), this.labels)) {
    return new CliApplication(editor, this.router);
  }
}
