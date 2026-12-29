/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '../../__tests__/renderers';
import type { PagedAssessmentsRegistry } from '../../../generated/core/data-contracts';
import { SearchResultsDataGrid } from './SearchResultDataGrid';

vi.mock('../../components/DataGrid/CustomDataGrid', () => ({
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
                    id: row.assessmentRegistryId,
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

describe('AssessmentsRegistry SearchResultDataGrid', () => {
  it('renders rows, statuses and action links', () => {
    render(
      <SearchResultsDataGrid
        data={
          {
            content: [
              {
                assessmentRegistryId: 1,
                sectionCode: 'SEC',
                operatingYear: 2024,
                debtPositionTypeOrgDescription: 'Tipo',
                assessmentCode: 'CODE',
                officeCode: 'OFF',
                status: 'ACTIVE'
              },
              {
                assessmentRegistryId: 2,
                sectionCode: 'SEC2',
                operatingYear: 2025,
                debtPositionTypeOrgDescription: 'Tipo2',
                assessmentCode: 'CODE2',
                officeCode: 'OFF2',
                status: 'INACTIVE'
              }
            ],
            totalPages: 1
          } as unknown as PagedAssessmentsRegistry
        }
      />
    );

    expect(screen.getByTestId('cell-status-0')).toBeInTheDocument();
    expect(screen.getByTestId('cell-action-1')).toBeInTheDocument();
  });

  it('handles missing data', () => {
    render(<SearchResultsDataGrid data={undefined} />);
    expect(screen.queryByTestId('cell-officeCode-0')).not.toBeInTheDocument();
  });
});
