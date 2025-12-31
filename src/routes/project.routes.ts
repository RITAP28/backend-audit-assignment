import { Router, Request, Response } from "express";
import { createProject, updateProject, deleteProject } from "../services/project.service";
import { getAuditHistory, reconstructProject } from "../services/audit.service";

const router = Router();

router.post("/projects/:id", async (req: Request, res: Response) => {
  await createProject(req.params.id, req.body);
  res.sendStatus(201);
});

router.patch("/projects/:id", async (req: Request, res: Response) => {
  await updateProject(req.params.id, req.body);
  res.sendStatus(200);
});

router.delete("/projects/:id", async (req: Request, res: Response) => {
  await deleteProject(req.params.id);
  res.sendStatus(200);
});

router.get("/projects/:id/history", async (req: Request, res: Response) => {
  const history = await getAuditHistory(req.params.id);
  res.json(history);
});

router.get("/projects/:id/state", async (req: Request, res: Response) => {
  const state = await reconstructProject(
    req.params.id,
    req.query.at as string
  );
  res.json(state);
});

export default router;
