'use client';

import { useState } from 'react';
import { deleteImportAction } from '@/app/actions/settings';
import { ActionForm } from '@/components/action-form';
import { Alert, Badge, Button, Card, EmptyState, Td, TableWrap, Th } from '@/components/ui';
import { bs } from '@/i18n';

export interface ImportHistoryRow {
  id: string;
  supplierName: string;
  filename: string;
  status: string;
  createdAt: string;
  totalRows: number;
  importedRows: number;
  rejectedRows: number;
  duplicateRows: number;
  reviewRows: number;
  errorMessage: string | null;
}

const STATUS: Record<string, { label: string; tone: 'good' | 'warn' | 'bad' | 'neutral' }> = {
  uploaded: { label: 'Učitano', tone: 'neutral' },
  mapping: { label: 'Mapiranje', tone: 'neutral' },
  processing: { label: 'Obrada', tone: 'warn' },
  completed: { label: 'Završeno', tone: 'good' },
  partially_failed: { label: 'Djelimično', tone: 'warn' },
  failed: { label: 'Greška', tone: 'bad' },
  cancelled: { label: 'Otkazano', tone: 'neutral' },
};

export function ImportHistory({
  imports,
  canDelete,
}: {
  imports: ImportHistoryRow[];
  canDelete: boolean;
}) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  return (
    <Card title="Istorija uvoza" description="Svaki uvoz i sve cijene koje je donio ostaju dostupni.">
      {imports.length === 0 ? (
        <EmptyState title="Još nema uvoza" description="Učitajte prvi cjenovnik iznad." />
      ) : (
        <TableWrap caption="Istorija uvoza">
          <thead>
            <tr>
              <Th>Datum</Th>
              <Th>{bs.imports.supplier}</Th>
              <Th>{bs.imports.file}</Th>
              <Th>{bs.imports.status}</Th>
              <Th numeric>{bs.imports.rows}</Th>
              <Th numeric>{bs.imports.imported}</Th>
              <Th numeric>{bs.imports.rejected}</Th>
              <Th numeric>{bs.imports.needsReview}</Th>
              <Th>Izvještaj</Th>
              {canDelete ? <Th>{bs.common.delete}</Th> : null}
            </tr>
          </thead>
          <tbody>
            {imports.map((row) => {
              const status = STATUS[row.status] ?? { label: row.status, tone: 'neutral' as const };
              return (
                <tr key={row.id}>
                  <Td>{new Date(row.createdAt).toLocaleString('bs-BA', { dateStyle: 'short', timeStyle: 'short' })}</Td>
                  <Td>{row.supplierName}</Td>
                  <Td className="max-w-60 truncate" title={row.filename}>
                    {row.filename}
                  </Td>
                  <Td>
                    <Badge tone={status.tone}>{status.label}</Badge>
                    {row.errorMessage ? (
                      <span className="mt-1 block max-w-75 text-xs text-ink-500">{row.errorMessage}</span>
                    ) : null}
                  </Td>
                  <Td numeric>{row.totalRows}</Td>
                  <Td numeric>{row.importedRows}</Td>
                  <Td numeric>{row.rejectedRows + row.duplicateRows}</Td>
                  <Td numeric>{row.reviewRows}</Td>
                  <Td>
                    {row.rejectedRows + row.duplicateRows > 0 ? (
                      <a
                        href={`/api/izvoz/odbijeni-redovi/${row.id}`}
                        className="text-xs text-brand-600 hover:underline"
                      >
                        {bs.common.download} CSV
                      </a>
                    ) : (
                      <span className="text-xs text-ink-400">—</span>
                    )}
                  </Td>
                  {canDelete ? (
                    <Td>
                      {confirmingId === row.id ? (
                        <ActionForm action={deleteImportAction} hideSubmit className="flex flex-col gap-2">
                          {(pending) => (
                            <>
                              <input type="hidden" name="id" value={row.id} />
                              <Alert tone="warn">{bs.imports.deleteWarning}</Alert>
                              <div className="flex gap-1">
                                <Button type="submit" variant="danger" disabled={pending}>
                                  {bs.common.confirm}
                                </Button>
                                <Button type="button" variant="ghost" onClick={() => setConfirmingId(null)}>
                                  {bs.common.cancel}
                                </Button>
                              </div>
                            </>
                          )}
                        </ActionForm>
                      ) : (
                        <Button variant="ghost" className="text-bad-600" onClick={() => setConfirmingId(row.id)}>
                          {bs.common.delete}
                        </Button>
                      )}
                    </Td>
                  ) : null}
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}
    </Card>
  );
}
