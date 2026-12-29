/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '../../__tests__/renderers';
import type { PagedTreasuryView } from '../../../generated/core/client';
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
                    id: row.treasuryId,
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
  treasuryId: 1,
  billYear: '2024',
  billCode: 'BILL',
  regionValueDate: '2024-01-01T00:00:00Z',
  billDate: '2024-01-02T00:00:00Z',
  iuf: 'IUF',
  billAmountCents: 500
};

describe('Treasury SearchResultsDataGrid', () => {
  it('renders cells with dates and empty date values', () => {
    render(
      <SearchResultsDataGrid
        data={
          {
            content: [
              row,
              {
                ...row,
                treasuryId: 2,
                regionValueDate: '',
                billDate: ''
              }
            ],
            totalPages: 2
          } as unknown as PagedTreasuryView
        }
      />
    );

    expect(
      screen.getByTestId('cell-regionValueDate-0')
    ).not.toBeEmptyDOMElement();
    expect(screen.getByTestId('cell-regionValueDate-1')).toBeEmptyDOMElement();
    expect(screen.getByTestId('cell-billDate-1')).toBeEmptyDOMElement();
    expect(screen.getByTestId('cell-action-0')).toBeInTheDocument();
  });

  it('handles missing data', () => {
    render(<SearchResultsDataGrid data={undefined as never} />);
    expect(screen.queryByTestId('cell-iuf-0')).not.toBeInTheDocument();
  });
});
