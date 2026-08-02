/**
 * Audit and analytics writers.
 *
 * PRIVACY RULE, enforced by review and by the shape of these functions: neither
 * table may receive product names, prices, supplier names or any file content.
 * Metadata is limited to identifiers, counts and enum values.
 */
import 'server-only';
import type { Json } from '@/lib/database.types';
import type { Db } from './supabase';

export type AuditAction =
  | 'organization.created'
  | 'organization.updated'
  | 'organization.deleted'
  | 'supplier.created'
  | 'supplier.updated'
  | 'supplier.deleted'
  | 'product.created'
  | 'product.updated'
  | 'product.deleted'
  | 'import.started'
  | 'import.mapped'
  | 'import.completed'
  | 'import.failed'
  | 'import.deleted'
  | 'match.confirmed'
  | 'match.rejected'
  | 'match.reassigned'
  | 'match.rule_saved'
  | 'purchase_order.created'
  | 'purchase_order.status_changed'
  | 'purchase_order.exported'
  | 'member.added'
  | 'member.removed'
  | 'settings.updated'
  | 'exchange_rate.updated';

export interface AuditInput {
  orgId: string;
  actorId: string | null;
  action: AuditAction;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, string | number | boolean | null>;
}

/**
 * Append an audit event. Never throws: a failed audit write must not roll back
 * the user's actual work, but it is logged server-side so it is not invisible.
 */
export async function recordAudit(supabase: Db, input: AuditInput): Promise<void> {
  const { error } = await supabase.from('audit_events').insert({
    org_id: input.orgId,
    actor_id: input.actorId,
    action: input.action,
    entity_type: input.entityType,
    entity_id: input.entityId ?? null,
    metadata: (input.metadata ?? {}) as Json,
  });
  if (error) {
    console.error('[audit] zapis nije spremljen', { action: input.action, message: error.message });
  }
}

export type AnalyticsEvent =
  | 'account_created'
  | 'organization_created'
  | 'supplier_added'
  | 'file_uploaded'
  | 'import_completed'
  | 'rows_imported'
  | 'auto_match'
  | 'match_confirmed'
  | 'match_rejected'
  | 'comparison_viewed'
  | 'purchase_order_created'
  | 'purchase_order_exported'
  | 'ai_match_requested'
  | 'ai_match_failed';

/**
 * Increment an internal product counter.
 *
 * Deliberately NOT a third-party analytics service: it costs nothing, the data
 * never leaves the founder's own database, and it answers the only question
 * that matters during validation — do organisations come back and import again?
 */
export async function recordAnalytics(
  supabase: Db,
  event: AnalyticsEvent,
  options: { orgId?: string | null; userId?: string | null; value?: number; properties?: Record<string, string | number | boolean> } = {},
): Promise<void> {
  const { error } = await supabase.from('analytics_events').insert({
    org_id: options.orgId ?? null,
    user_id: options.userId ?? null,
    event,
    value: options.value ?? 1,
    properties: (options.properties ?? {}) as Json,
  });
  if (error) {
    console.error('[analytics] brojač nije spremljen', { event, message: error.message });
  }
}
