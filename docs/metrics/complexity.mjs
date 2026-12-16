import { API } from "typescript/unstable/sync";
import { SyntaxKind as K } from "typescript/unstable/ast";
import { resolve, relative } from "node:path";

// Sum modified McCabe complexity across executable functions, plus module-level decisions.
const functions = new Set([K.MethodDeclaration, K.Constructor, K.GetAccessor, K.SetAccessor,
  K.ArrowFunction, K.FunctionDeclaration, K.FunctionExpression]);
const branches = new Set([K.IfStatement, K.ForStatement, K.ForInStatement, K.ForOfStatement,
  K.WhileStatement, K.DoStatement, K.CatchClause, K.CaseClause, K.ConditionalExpression]);
const logical = new Set([K.AmpersandAmpersandToken, K.BarBarToken, K.QuestionQuestionToken,
  K.AmpersandAmpersandEqualsToken, K.BarBarEqualsToken, K.QuestionQuestionEqualsToken]);

function complexity(file) {
  let count = 0;
  function visit(node) {
    if (functions.has(node.kind) && node.body) count++;
    if (branches.has(node.kind)) count++;
    if (node.kind === K.BinaryExpression && logical.has(node.operatorToken.kind)) count++;
    node.forEachChild(visit);
  }
  visit(file);
  return count;
}

const api = new API();
const root = resolve(process.argv[2]);
try {
  const project = api.updateSnapshot({openProjects:[resolve(root, "tsconfig.json")]}).getProjects()[0];
  const result = {};
  for (const file of project.rootFiles) {
    result[relative(root,file).replaceAll("\\","/")] = complexity(project.program.getSourceFile(file));
  }
  console.log(JSON.stringify(result));
} finally {
  api.close();
}
