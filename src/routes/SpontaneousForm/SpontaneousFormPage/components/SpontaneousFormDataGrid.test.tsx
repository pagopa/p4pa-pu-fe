/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '../../../../__tests__/renderers';
import type { PagedSpontaneousForm } from '../../../../../generated/core/data-contracts';
import SpontaneousFormDataGrid from './SpontaneousFormDataGrid';

const { navigateMock } = vi.hoisted(() => ({ navigateMock: vi.fn() }));

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigateMock
}));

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
                    id: row.spontaneousFormId,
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

describe('SpontaneousFormDataGrid', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders rows and navigates to the detail page', () => {
    render(
      <SpontaneousFormDataGrid
        data={
          {
            content: [
              {
                spontaneousFormId: 3,
                code: 'FORM',
                debtPositionTypeOrgCount: 2
              }
            ],
            totalPages: 2
          } as PagedSpontaneousForm
        }
      />
    );

    expect(screen.getByTestId('cell-code-0')).toHaveTextContent('FORM');
    fireEvent.click(
      screen.getByTestId('cell-detail-0').querySelector('button') as HTMLElement
    );
    expect(navigateMock).toHaveBeenCalledTimes(1);
  });

  it('handles missing data', () => {
    render(<SpontaneousFormDataGrid data={undefined as never} />);
    expect(screen.queryByTestId('cell-code-0')).not.toBeInTheDocument();
  });
});
