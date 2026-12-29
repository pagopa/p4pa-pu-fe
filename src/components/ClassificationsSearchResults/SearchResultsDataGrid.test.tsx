/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '../../__tests__/renderers';
import type { PagedTreasuredClassificationExtendedDTO } from '../../../generated/core/client';
import SearchResultsDataGrid from './SearchResultsDataGrid';

vi.mock('../DataGrid/CustomDataGrid', () => ({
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
                    id: row.classificationId,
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

const row = {
  classificationId: 1,
  debtPositionTypeOrgDescription: 'Tipo debito',
  iuv: 'IUV1',
  iuf: 'IUF1',
  calculatedAmount: 1234,
  receiptPaymentDateTime: '2023-01-01T10:00:00Z',
  status: 'INFO'
};

describe('Classifications SearchResultsDataGrid', () => {
  it('renders all cells including known and fallback status colors', () => {
    render(
      <SearchResultsDataGrid
        data={
          {
            content: [row, { ...row, classificationId: 2, status: 'OTHER' }],
            totalPages: 2
          } as PagedTreasuredClassificationExtendedDTO
        }
      />
    );

    expect(screen.getByTestId('cell-iuv-0')).toHaveTextContent('IUV1');
    expect(
      screen.getByTestId('cell-receiptPaymentDateTime-0')
    ).toBeInTheDocument();
    expect(screen.getByTestId('cell-status-1')).toBeInTheDocument();
    expect(screen.getByTestId('cell-action-0')).toBeInTheDocument();
  });

  it('handles missing data', () => {
    render(<SearchResultsDataGrid data={undefined as never} />);
    expect(screen.queryByTestId('cell-iuv-0')).not.toBeInTheDocument();
  });
});
