import { Router } from "express";
import { getEnvConfig } from "../config/env.js";

export function createHealthRouter() {
  const router = Router();

  router.get("/health", (req, res) => {
    const env = getEnvConfig();
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      geminiConfigured: env.isGeminiConfigured,
      model: env.geminiModel,
    });
  });

  return router;
}
