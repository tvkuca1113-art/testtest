import type { Metadata } from 'next';
import Link from 'next/link';
import { requireOrg } from '@/server/auth';
import { SettingsPanels } from '@/components/settings-panels';
import { Alert, PageHeader } from '@/components/ui';
import { PLANS } from '@/lib/plans';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: bs.settings.title };
export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const { supabase, org, isOwner, plan, user } = await requireOrg();

  const [{ data: rates }, { data: memberships }, { data: usage }] = await Promise.all([
    supabase.from('exchange_rates').select('*').eq('org_id', org.id).order('currency'),
    supabase.from('memberships').select('user_id, role, created_at').eq('org_id', org.id),
    supabase.rpc('org_usage', { target_org: org.id }),
  ]);

  const memberIds = (memberships ?? []).map((m) => m.user_id);
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, email, full_name')
    .in('id', memberIds.length > 0 ? memberIds : ['00000000-0000-0000-0000-000000000000']);
  const profileById = new Map((profiles ?? []).map((p) => [p.id, p]));

  // Keep only the newest rate per currency for display.
  const latestRates = new Map<string, { currency: string; rate: string; valid_from: string }>();
  for (const rate of rates ?? []) {
    const existing = latestRates.get(rate.currency);
    if (!existing || rate.valid_from > existing.valid_from) {
      latestRates.set(rate.currency, { currency: rate.currency, rate: rate.rate, valid_from: rate.valid_from });
    }
  }

  const snapshot = usage?.[0] ?? { suppliers: 0, master_products: 0, imports_this_month: 0, members: 0 };

  return (
    <>
      <PageHeader title={bs.settings.title} description={`Organizacija: ${org.name}`} />

      {!isOwner ? (
        <Alert tone="info" className="mb-4">
          Postavke organizacije može mijenjati samo vlasnik. Vi ste član i vidite trenutne vrijednosti.
        </Alert>
      ) : null}

      <SettingsPanels
        org={org}
        isOwner={isOwner}
        plan={plan}
        plans={Object.values(PLANS)}
        usage={{
          suppliers: snapshot.suppliers,
          masterProducts: snapshot.master_products,
          importsThisMonth: snapshot.imports_this_month,
          members: snapshot.members,
        }}
        exchangeRates={[...latestRates.values()]}
        members={(memberships ?? []).map((m) => ({
          userId: m.user_id,
          role: m.role,
          email: profileById.get(m.user_id)?.email ?? 'nepoznato',
          fullName: profileById.get(m.user_id)?.full_name ?? null,
          isSelf: m.user_id === user.id,
        }))}
        aiKeyConfigured={Boolean(process.env.ANTHROPIC_API_KEY)}
      />

      <p className="mt-6 text-sm">
        <Link href="/privatnost" className="text-brand-600 hover:underline">
          {bs.settings.privacy} →
        </Link>
      </p>
    </>
  );
}
