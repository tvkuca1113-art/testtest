'use client';

import { updateOrderStatusAction } from '@/app/actions/orders';
import { ActionForm } from '@/components/action-form';
import { Button } from '@/components/ui';
import { canTransition, type PurchaseOrderStatus } from '@/lib/purchase-orders';
import { bs } from '@/i18n';

const TRANSITIONS: { to: PurchaseOrderStatus; label: string; variant: 'primary' | 'secondary' | 'danger' }[] = [
  { to: 'sent', label: bs.orders.markSent, variant: 'primary' },
  { to: 'confirmed', label: bs.orders.markConfirmed, variant: 'primary' },
  { to: 'cancelled', label: bs.orders.markCancelled, variant: 'danger' },
];

export function OrderStatusControls({
  orderId,
  status,
}: {
  orderId: string;
  status: PurchaseOrderStatus;
}) {
  const available = TRANSITIONS.filter((transition) => canTransition(status, transition.to));
  if (available.length === 0) {
    return <span className="text-sm text-ink-500">Status je konačan.</span>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {available.map((transition) => (
        <ActionForm key={transition.to} action={updateOrderStatusAction} hideSubmit className="flex-none">
          {(pending) => (
            <>
              <input type="hidden" name="id" value={orderId} />
              <input type="hidden" name="status" value={transition.to} />
              <Button type="submit" variant={transition.variant} disabled={pending}>
                {transition.label}
              </Button>
            </>
          )}
        </ActionForm>
      ))}
    </div>
  );
}
