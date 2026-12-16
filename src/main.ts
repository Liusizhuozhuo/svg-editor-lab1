import treeStar from "./plugins/tree-star/index.js";
import boxLabel from "./plugins/box-label/index.js";
import box from "./plugins/box/index.js";
import dir from "./plugins/dir/index.js";
import stats from "./plugins/stats/index.js";
import { fileURLToPath } from "node:url";
import { Host } from "./host/Host.js";
import { Loader } from "./host/Loader.js";

const host = new Host();
const loader = new Loader(host.registry);
const [mode, file] = process.argv.slice(2);
if (mode === "--config") await loader.config(file ?? "");
else if (mode !== "--base") {
  await loader.load([
    { module: "./src/plugins/stats", plugin: stats },
    { module: "./src/plugins/dir", plugin: dir },
    { module: "./src/plugins/box", plugin: box },
    { module: "./src/plugins/box-label", plugin: boxLabel },
    { module: "./src/plugins/tree-star", plugin: treeStar },
  ], fileURLToPath(new URL("../plugins.config.json", import.meta.url)));
}
await host.application().run();
