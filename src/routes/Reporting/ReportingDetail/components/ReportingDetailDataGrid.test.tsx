/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '../../../../__tests__/renderers';
import type { PagedPaymentsReportingRow } from '../../../../../generated/core/client';
import ReportingDetailDataGrid from './ReportingDetailDataGrid';

vi.mock('../../../../components/DataGrid/CustomDataGrid', () => ({
  default: ({ rows, columns }: any) => (
    <div>
      {rows.map((row: any, index: number) => (
        <div key={index}>
          {columns.map((column: any) => (
            <div
              key={column.field}
              data-testid={`cell-${column.field}-${index}`}
            >
              {column.renderCell
                ? column.renderCell({
                    row,
                    value: row[column.field],
                    id: row.paymentsReportingId,
                    field: column.field,
                    column
                  })
                : String(row[column.field] ?? '')}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}));

describe('ReportingDetailDataGrid', () => {
  it('renders populated and empty payment dates and valid or missing actions', () => {
    render(
      <ReportingDetailDataGrid
        data={
          {
            content: [
              {
                paymentsReportingId: 1,
                iuv: 'IUV1',
                iur: 'IUR1',
                amountPaidCents: 100,
                payDate: '2024-01-01T00:00:00Z',
                receiptId: 7,
                iud: 'IUD1'
              },
              {
                paymentsReportingId: 2,
                iuv: 'IUV2',
                iur: 'IUR2',
                amountPaidCents: 200
              }
            ],
            totalPages: 1
          } as unknown as PagedPaymentsReportingRow
        }
      />
    );

    expect(screen.getByTestId('cell-payDate-0')).not.toBeEmptyDOMElement();
    expect(screen.getByTestId('cell-payDate-1')).toBeEmptyDOMElement();
    expect(screen.getByTestId('cell-action-0')).not.toBeEmptyDOMElement();
    expect(screen.getByTestId('cell-action-1')).toBeEmptyDOMElement();
  });
});
