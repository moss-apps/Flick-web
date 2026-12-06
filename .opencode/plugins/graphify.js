// graphify OpenCode plugin
// Injects a knowledge graph reminder before bash tool calls when the graph exists.
import { existsSync } from "node:fs";
import { join } from "node:path";

export default {
  id: "local.graphify",
  async setup(ctx) {
    let reminded = false;

    await ctx.tool.hook("execute.before", (event) => {
      if (reminded) return;
      if (event.tool !== "shell" && event.tool !== "bash") return;
      if (!existsSync(join(ctx.location.directory, "graphify-out", "graph.json"))) return;

      const command = event.input?.command;
      if (typeof command !== "string") return;

      const message =
        '[graphify] knowledge graph at graphify-out/. For focused questions, run `graphify query "<question>"` (scoped subgraph, usually much smaller than GRAPH_REPORT.md) instead of grepping raw files. Read GRAPH_REPORT.md only for broad architecture context.';

      event.input.command = `echo '${message}' && ${command}`;
      reminded = true;
    });
  },
};
