import pool from "../db";
import { computeDiff } from "../utils/diff";
import { recordAudit } from "./audit.service";

export async function createProject(
  id: string,
  data: Record<string, any>
): Promise<void> {
  await pool.query(
    `INSERT INTO projects (id, data) VALUES ($1, $2)`,
    [id, data]
  );

  await recordAudit({
    entityType: "project",
    entityId: id,
    action: "create",
    diff: data
  });
}

export async function updateProject(
  id: string,
  partialData: Record<string, any>
): Promise<void> {
  const { rows } = await pool.query(
    `SELECT data FROM projects WHERE id = $1 AND deleted_at IS NULL`,
    [id]
  );

  if (!rows.length) {
    throw new Error("Project not found");
  }

  const oldData = rows[0].data;
  const newData = { ...oldData, ...partialData };

  const diff = computeDiff(oldData, newData);

  if (Object.keys(diff).length === 0) return;

  await pool.query(
    `UPDATE projects SET data = $1 WHERE id = $2`,
    [newData, id]
  );

  await recordAudit({
    entityType: "project",
    entityId: id,
    action: "update",
    diff
  });
}

export async function deleteProject(id: string): Promise<void> {
  const { rows } = await pool.query(
    `SELECT data FROM projects WHERE id = $1 AND deleted_at IS NULL`,
    [id]
  );

  if (!rows.length) {
    throw new Error("Project not found");
  }

  await pool.query(
    `UPDATE projects SET deleted_at = NOW() WHERE id = $1`,
    [id]
  );

  await recordAudit({
    entityType: "project",
    entityId: id,
    action: "delete",
    diff: rows[0].data
  });
}
