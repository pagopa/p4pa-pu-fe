/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '../../../__tests__/renderers';
import type { PagedDebtPositionView } from '../../../../generated/core/data-contracts';
import { DebtPositionsDataGrid } from './DebtPositionsDataGrid';

const { navigateMock } = vi.hoisted(() => ({ navigateMock: vi.fn() }));

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigateMock
}));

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
                    id: row.debtPositionId,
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

describe('DebtPositionsDataGrid', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders all cells and navigates to detail', () => {
    render(
      <DebtPositionsDataGrid
        data={
          {
            content: [
              {
                debtPositionId: 7,
                description: 'Posizione',
                debtPositionTypeOrgDescription: 'Tipo',
                creationDate: '2024-01-01T00:00:00Z',
                status: 'PAID'
              }
            ],
            totalPages: 2
          } as PagedDebtPositionView
        }
      />
    );

    expect(screen.getByTestId('cell-creationDate-0')).toHaveTextContent(
      '01/01/2024'
    );
    expect(screen.getByTestId('cell-status-0')).toBeInTheDocument();

    const button = screen
      .getByTestId('cell-action-0')
      .querySelector('button') as HTMLButtonElement;
    fireEvent.click(button);
    expect(navigateMock).toHaveBeenCalledTimes(1);
  });

  it('handles missing data', () => {
    render(<DebtPositionsDataGrid data={undefined as never} />);
    expect(screen.queryByTestId('cell-description-0')).not.toBeInTheDocument();
  });
});
