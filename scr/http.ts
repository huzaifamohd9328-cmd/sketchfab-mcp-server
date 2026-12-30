import express, { type Request, type Response, type NextFunction } from "express";
import { timingSafeEqual } from "node:crypto";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createServer } from "./server.js";

function authorized(req: Request): boolean {
  const expected = process.env.MCP_ACCESS_TOKEN ?? "";
  const header = req.header("authorization") ?? "";
  if (!expected || !header.startsWith("Bearer ")) return false;

  const supplied = Buffer.from(header.slice(7));
  const secret = Buffer.from(expected);
  return supplied.length === secret.length && timingSafeEqual(supplied, secret);
}

export async function startHttpServer(): Promise<void> {
  const accessToken = process.env.MCP_ACCESS_TOKEN;
  if (!accessToken || accessToken.length < 32) {
    throw new Error("Set MCP_ACCESS_TOKEN to a random secret of at least 32 characters.");
  }
  if (!process.env.SKETCHFAB_API_KEY) {
    throw new Error("Set SKETCHFAB_API_KEY in the hosting provider's environment variables.");
  }

  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "2mb" }));

  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({ status: "ok", service: "sketchfab-mcp-server" });
  });

  app.all("/mcp", async (req: Request, res: Response, next: NextFunction) => {
    if (!authorized(req)) {
      res.setHeader("WWW-Authenticate", "Bearer");
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    try {
      // Stateless mode: create a fresh server and transport for every HTTP request.
      const mcpServer = createServer();
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
      });
      res.on("close", () => {
        void transport.close();
      });
      await mcpServer.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (error) {
      next(error);
    }
  });

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error("HTTP MCP request failed:", error);
    if (!res.headersSent) res.status(500).json({ error: "Internal server error" });
  });

  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, "0.0.0.0", () => {
    console.error(`Sketchfab MCP HTTP server listening on port ${port}`);
  });
}
