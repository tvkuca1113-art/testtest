/**
 * Typed database schema.
 *
 * Hand-maintained to mirror supabase/migrations. Regenerate at any time with:
 *   npx supabase gen types typescript --project-id <ref> > src/lib/database.types.ts
 * (see docs/SETUP.md). Keeping it checked in means `npm run typecheck` catches a
 * mismatch between the app and the migrations without a network round-trip.
 *
 * NUMERIC columns are typed as `string`. supabase-js returns them as strings to
 * avoid the float64 precision loss that would defeat the whole point of using
 * NUMERIC — always feed them into decimal.js, never into `Number()`.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type MemberRole = 'owner' | 'member';
export type PlanIdDb = 'free' | 'starter' | 'business';
export type ImportStatusDb =
  | 'uploaded'
  | 'mapping'
  | 'processing'
  | 'completed'
  | 'partially_failed'
  | 'failed'
  | 'cancelled';
export type MatchStatusDb = 'auto_matched' | 'needs_review' | 'unmatched' | 'confirmed' | 'rejected';
export type MatchMethodDb =
  | 'ean'
  | 'mpn'
  | 'saved_rule_sku'
  | 'saved_rule_name'
  | 'internal_sku'
  | 'exact_normalized_name'
  | 'fuzzy'
  | 'ai_assisted'
  | 'manual'
  | 'none';
export type PoStatusDb = 'draft' | 'sent' | 'confirmed' | 'cancelled';

/** Row -> Insert: primary keys and defaulted columns become optional. */
type Insertable<Row, Optional extends keyof Row> = Omit<Row, Optional> & Partial<Pick<Row, Optional>>;

export type ProfileRow = {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
  updated_at: string;
};

export type OrganizationRow = {
  id: string;
  name: string;
  base_currency: string;
  default_vat_rate: string;
  cost_increase_pct: string;
  cost_decrease_pct: string;
  unusual_change_pct: string;
  stale_price_list_days: number;
  default_target_margin: string;
  auto_accept_threshold: string;
  review_threshold: string;
  ai_matching_enabled: boolean;
  plan: PlanIdDb;
  plan_valid_until: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type MembershipRow = {
  id: string;
  org_id: string;
  user_id: string;
  role: MemberRole;
  created_at: string;
  updated_at: string;
};

export type SupplierRow = {
  id: string;
  org_id: string;
  name: string;
  contact_email: string | null;
  contact_phone: string | null;
  notes: string | null;
  default_currency: string;
  default_unit: string;
  default_vat_rate: string;
  prices_include_vat: boolean;
  default_discount_pct: string;
  additional_cost_pct: string;
  additional_cost_abs: string;
  strip_prefixes: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type MasterProductRow = {
  id: string;
  org_id: string;
  internal_sku: string | null;
  name: string;
  normalized_name: string;
  brand: string | null;
  mpn: string | null;
  ean: string | null;
  category: string | null;
  base_unit: string;
  pack_qty: string;
  current_sale_price: string | null;
  sale_price_includes_vat: boolean;
  vat_rate: string;
  min_margin_pct: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ImportRow = {
  id: string;
  org_id: string;
  supplier_id: string;
  uploaded_by: string | null;
  original_filename: string;
  file_format: 'csv' | 'xlsx';
  file_size_bytes: number;
  file_hash: string | null;
  sheet_name: string | null;
  delimiter: string | null;
  encoding: string | null;
  status: ImportStatusDb;
  source_headers: Json;
  preview_rows: Json;
  column_mapping: Json;
  total_rows: number;
  imported_rows: number;
  rejected_rows: number;
  duplicate_rows: number;
  auto_matched_rows: number;
  review_rows: number;
  unmatched_rows: number;
  truncated: boolean;
  valid_from: string | null;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
  updated_at: string;
};

export type ImportRowRow = {
  id: string;
  org_id: string;
  import_id: string;
  row_number: number;
  outcome: 'imported' | 'rejected' | 'duplicate';
  raw_values: Json;
  issues: Json;
  created_at: string;
};

export type ColumnMappingRow = {
  id: string;
  org_id: string;
  supplier_id: string;
  source_headers: Json;
  mapping: Json;
  created_at: string;
  updated_at: string;
};

export type SupplierProductRow = {
  id: string;
  org_id: string;
  supplier_id: string;
  supplier_sku: string | null;
  supplier_sku_norm: string | null;
  original_name: string;
  normalized_name: string;
  brand: string | null;
  mpn: string | null;
  mpn_norm: string | null;
  ean: string | null;
  category: string | null;
  source_unit: string;
  pack_qty: string;
  master_product_id: string | null;
  match_status: MatchStatusDb;
  match_method: MatchMethodDb;
  match_confidence: string | null;
  match_reasons: Json;
  match_conflicts: Json;
  match_alternatives: Json;
  reviewed_by: string | null;
  reviewed_at: string | null;
  first_seen_import: string | null;
  last_seen_import: string | null;
  created_at: string;
  updated_at: string;
};

export type SupplierOfferRow = {
  id: string;
  org_id: string;
  supplier_id: string;
  supplier_product_id: string;
  master_product_id: string | null;
  import_id: string;
  source_unit: string;
  base_unit: string;
  pack_qty: string;
  net_unit_price: string;
  gross_unit_price: string;
  vat_rate: string;
  discount_pct: string;
  additional_cost_pct: string;
  additional_cost_abs: string;
  currency: string;
  exchange_rate: string;
  effective_unit_cost: string;
  effective_gross_unit_cost: string;
  cost_breakdown: Json;
  stock_qty: string | null;
  valid_from: string | null;
  imported_at: string;
  is_current: boolean;
  created_at: string;
};

export type MatchRuleRow = {
  id: string;
  org_id: string;
  supplier_id: string;
  supplier_sku_norm: string | null;
  normalized_name: string | null;
  master_product_id: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ExchangeRateRow = {
  id: string;
  org_id: string;
  currency: string;
  rate: string;
  valid_from: string;
  created_at: string;
  updated_at: string;
};

export type PriceHistoryRow = {
  id: string;
  org_id: string;
  supplier_id: string;
  supplier_product_id: string;
  master_product_id: string | null;
  import_id: string | null;
  previous_cost: string | null;
  new_cost: string;
  change_pct: string | null;
  currency: string;
  recorded_at: string;
};

export type PurchaseOrderRow = {
  id: string;
  org_id: string;
  supplier_id: string;
  order_number: string;
  status: PoStatusDb;
  currency: string;
  total_net: string;
  total_vat: string;
  total_gross: string;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  sent_at: string | null;
};

export type PurchaseOrderItemRow = {
  id: string;
  org_id: string;
  purchase_order_id: string;
  master_product_id: string | null;
  supplier_product_id: string | null;
  product_name: string;
  internal_sku: string | null;
  supplier_sku: string | null;
  base_unit: string;
  quantity: string;
  unit_cost: string;
  vat_rate: string;
  line_net: string;
  line_vat: string;
  line_gross: string;
  overridden: boolean;
  cost_vs_cheapest: string;
  created_at: string;
};

export type AuditEventRow = {
  id: number;
  org_id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Json;
  created_at: string;
};

export type AnalyticsEventRow = {
  id: number;
  org_id: string | null;
  user_id: string | null;
  event: string;
  value: number;
  properties: Json;
  created_at: string;
};

/** v_current_offers */
export type CurrentOfferView = {
  offer_id: string;
  org_id: string;
  supplier_id: string;
  supplier_name: string;
  supplier_product_id: string;
  supplier_sku: string | null;
  supplier_product_name: string;
  match_status: MatchStatusDb;
  match_confidence: string | null;
  match_method: MatchMethodDb;
  master_product_id: string | null;
  base_unit: string;
  source_unit: string;
  pack_qty: string;
  net_unit_price: string;
  vat_rate: string;
  discount_pct: string;
  currency: string;
  exchange_rate: string;
  effective_unit_cost: string;
  effective_gross_unit_cost: string;
  cost_breakdown: Json;
  stock_qty: string | null;
  valid_from: string | null;
  imported_at: string;
  import_id: string;
};

/** v_product_comparison */
export type ProductComparisonView = {
  master_product_id: string;
  org_id: string;
  internal_sku: string | null;
  product_name: string;
  brand: string | null;
  category: string | null;
  base_unit: string;
  ean: string | null;
  current_sale_price: string | null;
  sale_price_includes_vat: boolean;
  vat_rate: string;
  min_margin_pct: string;
  is_active: boolean;
  cheapest_supplier_id: string | null;
  cheapest_supplier_name: string | null;
  cheapest_supplier_product_id: string | null;
  cheapest_unit_cost: string | null;
  cheapest_currency: string | null;
  cheapest_stock_qty: string | null;
  cheapest_imported_at: string | null;
  highest_cost: string | null;
  offer_count: number;
  last_offer_at: string | null;
};

type TableDef<Row, OptionalOnInsert extends keyof Row> = {
  Row: Row;
  Insert: Insertable<Row, OptionalOnInsert>;
  Update: Partial<Row>;
  Relationships: [];
};

type Timestamps = 'id' | 'created_at' | 'updated_at';

export interface Database {
  public: {
    Tables: {
      profiles: TableDef<ProfileRow, 'created_at' | 'updated_at' | 'full_name'>;
      organizations: TableDef<OrganizationRow, Timestamps | Exclude<keyof OrganizationRow, 'name' | 'created_by'>>;
      memberships: TableDef<MembershipRow, Timestamps | 'role'>;
      suppliers: TableDef<SupplierRow, Timestamps | Exclude<keyof SupplierRow, 'org_id' | 'name'>>;
      master_products: TableDef<
        MasterProductRow,
        Timestamps | Exclude<keyof MasterProductRow, 'org_id' | 'name'>
      >;
      imports: TableDef<
        ImportRow,
        | Timestamps
        | Exclude<
            keyof ImportRow,
            'org_id' | 'supplier_id' | 'original_filename' | 'file_format' | 'file_size_bytes'
          >
      >;
      import_rows: TableDef<ImportRowRow, 'id' | 'created_at' | 'raw_values' | 'issues'>;
      column_mappings: TableDef<ColumnMappingRow, Timestamps | 'source_headers' | 'mapping'>;
      supplier_products: TableDef<
        SupplierProductRow,
        Timestamps | Exclude<keyof SupplierProductRow, 'org_id' | 'supplier_id' | 'original_name'>
      >;
      supplier_offers: TableDef<
        SupplierOfferRow,
        | 'id'
        | 'created_at'
        | 'imported_at'
        | 'is_current'
        | 'master_product_id'
        | 'cost_breakdown'
        | 'stock_qty'
        | 'valid_from'
        | 'discount_pct'
        | 'additional_cost_pct'
        | 'additional_cost_abs'
      >;
      match_rules: TableDef<MatchRuleRow, Timestamps | 'supplier_sku_norm' | 'normalized_name' | 'created_by'>;
      exchange_rates: TableDef<ExchangeRateRow, Timestamps | 'valid_from'>;
      price_history: TableDef<
        PriceHistoryRow,
        'id' | 'recorded_at' | 'previous_cost' | 'change_pct' | 'master_product_id' | 'import_id'
      >;
      purchase_orders: TableDef<
        PurchaseOrderRow,
        Timestamps | Exclude<keyof PurchaseOrderRow, 'org_id' | 'supplier_id' | 'order_number' | 'currency'>
      >;
      purchase_order_items: TableDef<
        PurchaseOrderItemRow,
        'id' | 'created_at' | 'overridden' | 'cost_vs_cheapest' | 'master_product_id' | 'supplier_product_id'
      >;
      audit_events: TableDef<AuditEventRow, 'id' | 'created_at' | 'metadata' | 'actor_id' | 'entity_id'>;
      analytics_events: TableDef<
        AnalyticsEventRow,
        'id' | 'created_at' | 'value' | 'properties' | 'org_id' | 'user_id'
      >;
    };
    Views: {
      v_current_offers: { Row: CurrentOfferView; Relationships: [] };
      v_product_comparison: { Row: ProductComparisonView; Relationships: [] };
    };
    Functions: {
      create_organization: {
        Args: { org_name: string; org_base_currency?: string };
        Returns: string;
      };
      refresh_current_offers: { Args: { target_org: string }; Returns: number };
      next_order_number: { Args: { target_org: string }; Returns: string };
      delete_organization: { Args: { target_org: string }; Returns: undefined };
      org_usage: {
        Args: { target_org: string };
        Returns: { suppliers: number; master_products: number; imports_this_month: number; members: number }[];
      };
      is_org_member: { Args: { target_org: string }; Returns: boolean };
      is_org_owner: { Args: { target_org: string }; Returns: boolean };
    };
    Enums: {
      member_role: MemberRole;
      plan_id: PlanIdDb;
      import_status: ImportStatusDb;
      match_status: MatchStatusDb;
      match_method: MatchMethodDb;
      po_status: PoStatusDb;
    };
    CompositeTypes: Record<never, never>;
  };
}

/**
 * NOTE FOR MAINTAINERS: every Row/View shape above is a `type` alias, never an
 * `interface`. Interfaces have no implicit index signature, so supabase-js's
 * `Record<string, unknown>` constraint on GenericSchema silently fails and the
 * whole client degrades to `never` — with confusing errors far from the cause.
 */
