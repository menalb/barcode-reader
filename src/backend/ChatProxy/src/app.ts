import "reflect-metadata";
import express from "express";
import {
  CopilotRuntime,
  copilotRuntimeNodeExpressEndpoint,
  ExperimentalEmptyAdapter,
} from "@copilotkit/runtime";
import { HttpAgent } from "@ag-ui/client";

const ENDPOINT = "/api/copilotkit";

const booksApiAguiUrl = process.env.BOOKS_API_AGUI_URL ?? "http://localhost:5065/agui/chat";
const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS ?? "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

// No LLM adapter needed — the agent (BooksApi's AG-UI endpoint) handles its own model calls.
const serviceAdapter = new ExperimentalEmptyAdapter();

export function createApp() {
  const app = express();

  // Defense in depth — BooksApi rejects unauthenticated requests too, but failing fast
  // here avoids an unnecessary hop for anonymous callers.
  // CORS preflight requests are exempt: browsers never send Authorization on an OPTIONS
  // preflight (that's the request asking permission to send it), so rejecting them here
  // would 401 the preflight itself — no CORS headers on that response, and the browser
  // blocks the real request before it's even sent.
  app.use(ENDPOINT, (req, res, next) => {
    if (req.method === "OPTIONS") {
      next();
      return;
    }
    if (!req.headers.authorization) {
      res.status(401).json({ error: "Missing Authorization header" });
      return;
    }
    next();
  });

  // A fresh CopilotRuntime per request: its `agents` option only accepts an already-resolved
  // record (despite the published types advertising a per-request factory function — the v1
  // CopilotRuntime class doesn't actually implement that path), so the caller's Authorization
  // header is baked into a freshly-built HttpAgent for each request instead.
  app.use(ENDPOINT, (req, res) => {
    const runtime = new CopilotRuntime({
      agents: {
        default: new HttpAgent({
          url: booksApiAguiUrl,
          headers: { Authorization: req.headers.authorization ?? "" },
        }),
      },
    });
    // "/" here, not ENDPOINT: app.use(ENDPOINT, ...) above already strips the /api/copilotkit
    // prefix from req.url before this handler runs (standard Express app.use(path, fn)
    // behavior), and copilotRuntimeNodeExpressEndpoint's internal router matches against
    // that already-stripped req.url — passing ENDPOINT again here would 404 every request.
    return copilotRuntimeNodeExpressEndpoint({
      runtime,
      serviceAdapter,
      endpoint: "/",
      cors: { origin: allowedOrigins },
    })(req, res);
  });

  app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));

  return app;
}
