/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '../../../__tests__/renderers';
import AssessmentDetailDataGrid from './AssessmentDetailDataGrid';

const { navigateMock } = vi.hoisted(() => ({ navigateMock: vi.fn() }));

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigateMock,
  useParams: () => ({ id: '12' })
}));

vi.mock('../../../components/DataGrid/CustomDataGrid', () => ({
  default: ({ rows, columns, getRowId }: any) => (
    <div>
      {rows.map((row: any, index: number) => (
        <div key={index} data-testid={`row-id-${getRowId(row)}`}>
          {columns.map((column: any) => (
            <div
              key={column.field}
              data-testid={`cell-${column.field}-${index}`}
            >
              {column.renderCell
                ? column.renderCell({
                    row,
                    value: row[column.field],
                    id: row.assessmentDetailId,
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

describe('AssessmentDetailDataGrid renderers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('covers populated and empty dates and both row id formats', () => {
    render(
      <AssessmentDetailDataGrid
        data={
          {
            assessmentsName: 'Assessment',
            pagedAssessmentsRowsDetail: {
              content: [
                {
                  assessmentDetailId: 1,
                  assessmentId: 9,
                  iuv: 'IUV1',
                  amountCents: 100,
                  paymentDateTime: '2024-01-01T00:00:00Z',
                  updateDate: '2024-01-02T00:00:00Z',
                  receiptId: 5
                },
                {
                  assessmentId: 9,
                  iuv: 'IUV2',
                  amountCents: 200
                }
              ],
              totalPages: 1
            }
          } as any
        }
      />
    );

    expect(
      screen.getByTestId('cell-paymentDateTime-0')
    ).not.toBeEmptyDOMElement();
    expect(screen.getByTestId('cell-paymentDateTime-1')).toBeEmptyDOMElement();
    expect(screen.getByTestId('cell-updateDate-0')).not.toBeEmptyDOMElement();
    expect(screen.getByTestId('cell-updateDate-1')).toBeEmptyDOMElement();
    expect(screen.getByTestId('row-id-1')).toBeInTheDocument();
    expect(screen.getByTestId('row-id-9-IUV2')).toBeInTheDocument();
  });

  it('navigates to receipt detail when receipt and iud exist', () => {
    render(
      <AssessmentDetailDataGrid
        data={
          {
            assessmentsName: 'Assessment',
            pagedAssessmentsRowsDetail: {
              content: [
                {
                  assessmentDetailId: 1,
                  assessmentId: 9,
                  iuv: 'IUV1',
                  iud: 'IUD1',
                  amountCents: 100,
                  receiptId: 5
                }
              ],
              totalPages: 1
            }
          } as any
        }
      />
    );

    fireEvent.click(
      screen.getByTestId('cell-action-0').querySelector('button') as HTMLElement
    );
    expect(navigateMock).toHaveBeenCalledTimes(1);
  });

  it('ignores detail navigation without receipt data', () => {
    render(
      <AssessmentDetailDataGrid
        data={
          {
            pagedAssessmentsRowsDetail: {
              content: [
                { assessmentDetailId: 1, assessmentId: 9, iuv: 'IUV1' }
              ],
              totalPages: 1
            }
          } as any
        }
      />
    );

    fireEvent.click(
      screen.getByTestId('cell-action-0').querySelector('button') as HTMLElement
    );
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
