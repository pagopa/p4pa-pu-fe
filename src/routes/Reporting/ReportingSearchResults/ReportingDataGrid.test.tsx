/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '../../../__tests__/renderers';
import type { PagedPaymentsReportingView } from '../../../../generated/core/data-contracts';
import SearchResultsDataGrid from './ReportingDataGrid';

vi.mock('../../../components/DataGrid/CustomDataGrid', () => ({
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
                    id: row.iuf,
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

vi.mock('../../../api/ingestionFlowFiles', () => ({
  getIngestionFlowFile: () => ({
    mutateAsync: vi.fn()
  })
}));

describe('ReportingDataGrid', () => {
  it('renders date values and empty date fallbacks', () => {
    render(
      <SearchResultsDataGrid
        data={
          {
            content: [
              {
                id: 1,
                iuf: 'IUF1',
                idReporting: 'REP1',
                idRegulation: 'REG1',
                regulationUniqueIdentifier: 'RU1',
                regulationDate: '2024-01-01T00:00:00Z',
                flowDateTime: '2024-01-02T00:00:00Z',
                totalPayments: '1',
                totalAmountCents: 100
              },
              {
                id: 2,
                iuf: 'IUF2',
                regulationDate: '',
                flowDateTime: ''
              }
            ],
            totalPages: 2
          } as unknown as PagedPaymentsReportingView
        }
      />
    );

    expect(
      screen.getByTestId('cell-regulationDate-0')
    ).not.toBeEmptyDOMElement();
    expect(screen.getByTestId('cell-regulationDate-1')).toBeEmptyDOMElement();
    expect(screen.getByTestId('cell-flowDateTime-0')).not.toBeEmptyDOMElement();
    expect(screen.getByTestId('cell-flowDateTime-1')).toBeEmptyDOMElement();
    expect(screen.getByTestId('cell-action-0')).toBeInTheDocument();
  });

  it('handles missing data', () => {
    render(<SearchResultsDataGrid data={undefined as never} />);
    expect(screen.queryByTestId('cell-iuf-0')).not.toBeInTheDocument();
  });
});
