import pool from "../db";
import { Diff } from '../utils/diff';

export interface AuditEventInput {
    entityType: string
    entityId: string
    action: "create" | "update" | "delete"
    diff: Diff | null
}

export async function recordAudit({ entityType, entityId, action, diff } : AuditEventInput): Promise<void> {
    await pool.query(
        `INSERT INTO audit_events (entity_type, entity_id, action, diff)
        VALUES ($1, $2, $3, $4)
        `,
        [entityType, entityId, action, diff]
    );
}

export async function getAuditHistory(entityId: string) {
    const { rows } = await pool.query(
        `
        SELECT * FROM audit_events
        WHERE entity_id = $1
        ORDER BY created_at ASC
        `,
        [entityId]
    );

    return rows;
}

export async function reconstructProject(
  entityId: string,
  timestamp: string
): Promise<Record<string, any> | null> {
  const { rows } = await pool.query(
    `
    SELECT * FROM audit_events
    WHERE entity_id = $1 AND created_at <= $2
    ORDER BY created_at ASC
    `,
    [entityId, timestamp]
  );

  let state: Record<string, any> = {};

  for (const event of rows) {
    if (event.action === "delete") {
      return null;
    }

    if (event.diff) {
      for (const key of Object.keys(event.diff)) {
        state[key] = event.diff[key].new;
      }
    }
  }

  return state;
}