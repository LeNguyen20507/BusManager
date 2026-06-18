/**
 * Local ID generation for MVP records.
 *
 * Good enough for on-device demo data. A future backend should generate IDs
 * server-side (e.g. UUID / database sequence) — see `backend/`.
 */
let counter = 0;

export function generateId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}
