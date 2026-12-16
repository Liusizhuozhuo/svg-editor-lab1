import { fileURLToPath } from "node:url";
import { Host } from "./host/Host.js";
import { Loader } from "./host/Loader.js";

const host = new Host();
const loader = new Loader(host.registry);
const [mode, file] = process.argv.slice(2);
if (mode === "--config") await loader.config(file ?? "");
else if (mode !== "--base") {
  await loader.load([
    { module: "./src/plugins/stats", load: () => import("./plugins/stats/index.js") },
    { module: "./src/plugins/dir", load: () => import("./plugins/dir/index.js") },
    { module: "./src/plugins/box", load: () => import("./plugins/box/index.js") },
    { module: "./src/plugins/box-label", load: () => import("./plugins/box-label/index.js") },
    { module: "./src/plugins/tree-star", load: () => import("./plugins/tree-star/index.js") },
  ], fileURLToPath(new URL("../plugins.config.json", import.meta.url)));
}
await host.application().run();
