/**
 * Audit log service.
 *
 * The product value of this app is *proof and accountability*, not just
 * detection — so every meaningful action produces an audit entry. These helpers
 * build the records; the store owns the list.
 *
 * Future backend integration: audit logs should be persisted server-side and
 * protected from editing (append-only / immutable). See `backend/TODO_BACKEND.md`.
 */
import type { AuditEventType, AuditLog } from '@/types';

import { generateId } from './ids';

/** Build a single audit log entry. Pure — does not touch any state. */
export function createAuditLog(type: AuditEventType, message: string): AuditLog {
  return {
    id: generateId('audit'),
    type,
    message,
    timestamp: Date.now(),
  };
}
