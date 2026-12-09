import { Router } from "express";
import { planEventWithTrio } from "../orchestrator/planEventOrchestrator.js";

export function createEventRouter(orchestratorDeps = {}) {
  const router = Router();

  router.post("/events/plan", async (req, res, next) => {
    try {
      const result = await planEventWithTrio(req.body, orchestratorDeps);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
