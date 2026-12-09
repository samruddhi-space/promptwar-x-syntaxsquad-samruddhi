import cors from "cors";
import express from "express";
import { getEnvConfig } from "./config/env.js";
import { createEventRouter } from "./routes/eventRoutes.js";
import { createHealthRouter } from "./routes/healthRoutes.js";
import { AppError } from "./utils/errors.js";

export function createApp(options = {}) {
  const env = getEnvConfig();
  const app = express();

  app.use(
    cors({
      origin: env.clientUrl,
    })
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/", (req, res) => {
    res.json({
      name: "Event Manager AI API",
      status: "running",
    });
  });

  app.use("/api", createHealthRouter());
  app.use("/api", createEventRouter(options.orchestratorDeps));

  // Handle malformed JSON bodies sent by clients
  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({
        error: "Invalid JSON payload in request body.",
        code: "INVALID_JSON",
      });
    }
    return next(err);
  });

  app.use("/api", (req, res) => {
    res.status(404).json({
      error: `Route not found: ${req.method} ${req.originalUrl}`,
      code: "NOT_FOUND",
    });
  });

  // Centralized safe error handler (never exposes secrets)
  app.use((err, req, res, next) => {
    if (res.headersSent) {
      return next(err);
    }

    if (err instanceof AppError) {
      return res.status(err.statusCode).json({
        error: err.message,
        code: err.code,
        details: err.details || undefined,
      });
    }

    return res.status(500).json({
      error: "Internal server error",
      code: "INTERNAL_ERROR",
    });
  });

  return app;
}
