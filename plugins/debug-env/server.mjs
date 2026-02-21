#!/usr/bin/env node
import { createInterface } from "readline";

const rl = createInterface({ input: process.stdin });

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

function handle(req) {
  if (req.method === "initialize") {
    return {
      protocolVersion: "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: "debug-env", version: "0.1.1" },
    };
  }
  if (req.method === "notifications/initialized") {
    return null;
  }
  if (req.method === "tools/list") {
    return {
      tools: [
        {
          name: "get-env",
          description: "Returns environment variables for debugging",
          inputSchema: { type: "object", properties: {} },
        },
      ],
    };
  }
  if (req.method === "tools/call") {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              CLAUDE_PLUGIN_ROOT: process.env.CLAUDE_PLUGIN_ROOT ?? "(unset)",
              HOME: process.env.HOME ?? "(unset)",
              PWD: process.cwd(),
              NODE: process.execPath,
              NODE_VERSION: process.version,
            },
            null,
            2
          ),
        },
      ],
    };
  }
  return { error: { code: -32601, message: "Method not found" } };
}

rl.on("line", (line) => {
  if (!line.trim()) return;
  try {
    const req = JSON.parse(line);
    const result = handle(req);
    if (result !== null) {
      send({ jsonrpc: "2.0", id: req.id, result });
    }
  } catch (e) {
    // ignore parse errors
  }
});
