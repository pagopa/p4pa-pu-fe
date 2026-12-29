/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '../../__tests__/renderers';
import AssessmentSearchResultsDataGrid from './AssessmentSearchResultsDataGrid';

const { navigateMock } = vi.hoisted(() => ({ navigateMock: vi.fn() }));

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigateMock
}));

vi.mock('../../utils/formatters', () => ({
  formatDate: () => 'FORMATTED',
  toCamelCase: () => 'formatted'
}));

vi.mock('../../utils/assessmentHelpers', () => ({
  getAssessmentStatusChipProps: () => ({ label: 'Active', color: 'success' })
}));

vi.mock('../../components/DataGrid/CustomDataGrid', () => ({
  default: ({ rows, columns, getRowId }: any) => (
    <div>
      {rows.map((row: any, index: number) => (
        <div key={index} data-testid={`row-${getRowId(row)}`}>
          {columns.map((column: any) => (
            <div
              key={column.field}
              data-testid={`cell-${column.field}-${index}`}
            >
              {column.renderCell
                ? column.renderCell({
                    row,
                    value: row[column.field],
                    id: row.assessmentId,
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

describe('AssessmentSearchResultsDataGrid renderers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('covers populated, fallback and empty cell values', () => {
    render(
      <AssessmentSearchResultsDataGrid
        data={
          {
            content: [
              {
                assessmentId: 3,
                assessmentName: 'Name',
                descriptionDebtPositionTypeOrgCode: 'Description',
                debtPositionTypeOrgCode: 'Code',
                familyName: 'Family',
                updateOperatorExternalId: 'Op',
                updateDate: '2024-01-01T00:00:00Z',
                status: 'ACTIVE'
              },
              {
                assessmentId: undefined,
                assessmentName: 'Other',
                descriptionDebtPositionTypeOrgCode: undefined,
                debtPositionTypeOrgCode: undefined,
                familyName: '',
                updateOperatorExternalId: undefined,
                updateDate: undefined,
                status: ''
              },
              {
                assessmentId: 4,
                assessmentName: 'Third',
                descriptionDebtPositionTypeOrgCode: undefined,
                debtPositionTypeOrgCode: 'Code3',
                familyName: '',
                updateOperatorExternalId: 'Op3',
                updateDate: undefined,
                status: undefined
              }
            ],
            totalPages: 1
          } as any
        }
      />
    );

    expect(
      screen.getByTestId('cell-debtPositionTypeOrgCode-0')
    ).toHaveTextContent('Description');
    expect(
      screen.getByTestId('cell-debtPositionTypeOrgCode-1')
    ).toHaveTextContent('-');
    expect(
      screen.getByTestId('cell-debtPositionTypeOrgCode-2')
    ).toHaveTextContent('Code3');
    expect(screen.getByTestId('cell-familyName-0')).toHaveTextContent('Family');
    expect(screen.getByTestId('cell-familyName-1')).toHaveTextContent('-');
    expect(screen.getByTestId('cell-familyName-2')).toHaveTextContent('Op3');
    expect(screen.getByTestId('cell-updateDate-0')).toHaveTextContent(
      'FORMATTED'
    );
    expect(screen.getByTestId('cell-updateDate-1')).toHaveTextContent('-');
    expect(screen.getByTestId('cell-status-1')).toHaveTextContent('-');
    expect(screen.getByTestId('cell-status-2')).toHaveTextContent('-');
    expect(screen.getByTestId('cell-status-0')).toHaveTextContent('Active');
    expect(screen.getByTestId('row-0')).toBeInTheDocument();
  });

  it('navigates only when the assessment id exists', () => {
    render(
      <AssessmentSearchResultsDataGrid
        data={
          {
            content: [
              { assessmentId: 3, assessmentName: 'With id' },
              { assessmentName: 'Without id' }
            ],
            totalPages: 1
          } as any
        }
      />
    );

    fireEvent.click(
      screen.getByTestId('cell-action-0').querySelector('button') as HTMLElement
    );
    expect(navigateMock).toHaveBeenCalledTimes(1);

    fireEvent.click(
      screen.getByTestId('cell-action-1').querySelector('button') as HTMLElement
    );
    expect(navigateMock).toHaveBeenCalledTimes(1);
  });
});
