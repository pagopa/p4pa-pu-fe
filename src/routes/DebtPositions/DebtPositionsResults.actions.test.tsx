/* eslint-disable @typescript-eslint/no-explicit-any */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '../../__tests__/renderers';
import * as ReactRouter from 'react-router';
import { SearchType } from '../../models/DebtPositions';
import { DebtPositionResults } from './DebtPositionsResults';
import * as useSearchModule from '../../hooks/useSearch';
import useDebtPositionFilters from '../../hooks/useDebtPositionsFilters';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key })
}));

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal()),
  useLocation: vi.fn(),
  useNavigate: vi.fn()
}));
vi.mock('../../hooks/useSearch');
vi.mock('../../hooks/useDebtPositionsFilters');

const renderChangeButtons = (
  onChange: (id: string, value: unknown) => void
) => (
  <>
    <button data-testid="change-iuv" onClick={() => onChange('iuv', ' 123 ')}>
      iuv
    </button>
    <button data-testid="change-empty-iuv" onClick={() => onChange('iuv', '')}>
      empty iuv
    </button>
    <button
      data-testid="change-date-empty"
      onClick={() => onChange('dateRange', { from: null, to: null })}
    >
      empty date
    </button>
    <button
      data-testid="change-date-from"
      onClick={() => onChange('dateRange', { from: new Date(), to: null })}
    >
      date from
    </button>
    <button
      data-testid="change-date-to"
      onClick={() => onChange('dateRange', { from: null, to: new Date() })}
    >
      date to
    </button>
    <button
      data-testid="change-object"
      onClick={() => onChange('obj', { value: 1 })}
    >
      object
    </button>
    <button
      data-testid="change-null"
      onClick={() => onChange('nullable', null)}
    >
      null
    </button>
    <button
      data-testid="change-undefined"
      onClick={() => onChange('undef', undefined)}
    >
      undefined
    </button>
    <button
      data-testid="change-fiscal-code"
      onClick={() => onChange('fiscalCode', ' rssmra80a01h501u ')}
    >
      fiscal
    </button>
    <button
      data-testid="change-invalid-fiscal-code"
      onClick={() => onChange('fiscalCode', 'invalid')}
    >
      invalid fiscal
    </button>
    <button
      data-testid="change-error"
      onClick={() => onChange('fiscalCode_error', 'error')}
    >
      error
    </button>
  </>
);

vi.mock(
  '../../components/FilterContainer/FilterContainer',
  async (importOriginal) => {
    const originalModule =
      await importOriginal<
        typeof import('../../components/FilterContainer/FilterContainer')
      >();
    return {
      ...originalModule,
      default: ({ values, onChange, onSubmit }: any) => (
        <div>
          <span data-testid="filter-values">{JSON.stringify(values)}</span>
          {renderChangeButtons(onChange)}
          <button data-testid="submit-filters" onClick={onSubmit}>
            submit
          </button>
        </div>
      )
    };
  }
);

vi.mock('../../components/FilterContainerDrawer/FilterContainerDrawer', () => ({
  default: ({ open, onClose, onSubmit, onChange, buttons, values }: any) =>
    open ? (
      <div data-testid="filter-container-drawer">
        <span data-testid="drawer-values">{JSON.stringify(values)}</span>
        {renderChangeButtons(onChange)}
        <button data-testid="drawer-submit" onClick={onSubmit}>
          submit
        </button>
        {buttons?.map((button: any, index: number) => (
          <button
            key={index}
            data-testid={`drawer-button-${index}`}
            onClick={button.onClick}
          >
            {button.buttonText}
          </button>
        ))}
        <button data-testid="drawer-close" onClick={onClose}>
          close
        </button>
      </div>
    ) : null,
  FilterContainerDrawer: vi.fn()
}));

vi.mock('./components/DebtPositionIUVDataGrid', () => ({
  IUVDataGrid: vi.fn(() => <div>IUVDataGrid</div>)
}));
vi.mock('./components/DebtPositionsDataGrid', () => ({
  DebtPositionsDataGrid: vi.fn(() => <div>DebtPositionsDataGrid</div>)
}));
vi.mock('../../components/TitleComponent/TitleComponent', () => ({
  default: ({ title }: { title: string }) => <div>{title}</div>
}));

describe('DebtPositionResults actions', () => {
  const mockUseLocation = vi.mocked(ReactRouter.useLocation);
  const mockUseNavigate = vi.mocked(ReactRouter.useNavigate);
  const mockUseSearch = vi.mocked(useSearchModule.useSearch);
  const mockUseDebtPositionFilters = vi.mocked(useDebtPositionFilters);
  const applyFilters = vi.fn();

  const renderPage = (searchType = SearchType.IUV) => {
    mockUseLocation.mockReturnValue({
      state: { searchType },
      pathname: searchType === SearchType.IUV ? '/results-IUV' : '/results',
      hash: ''
    } as never);
    return render(<DebtPositionResults />);
  };

  const openDrawer = () => {
    fireEvent.click(screen.getByRole('button', { name: /filtersField/ }));
  };

  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState({}, '', '#');
    mockUseNavigate.mockReturnValue(vi.fn());
    mockUseDebtPositionFilters.mockReturnValue({ filters: [] });
    mockUseSearch.mockReturnValue({
      query: { data: { content: [], totalElements: 0 } },
      applyFilters,
      handleFilterChange: vi.fn(),
      handlePaginationChange: vi.fn(),
      setSort: vi.fn(),
      filters: {}
    } as never);
  });

  it('falls back to the pathname when location state is missing', () => {
    mockUseLocation.mockReturnValue({
      pathname: '/results-IUV',
      hash: ''
    } as never);
    const { unmount } = render(<DebtPositionResults />);
    expect(screen.getByText('IUVDataGrid')).toBeInTheDocument();
    unmount();

    mockUseLocation.mockReturnValue({
      pathname: '/results',
      hash: ''
    } as never);
    render(<DebtPositionResults />);
    expect(screen.getByText('DebtPositionsDataGrid')).toBeInTheDocument();
  });

  it('normalizes filters, applies them and closes the drawer', () => {
    renderPage();
    openDrawer();

    fireEvent.click(screen.getByTestId('change-iuv'));
    fireEvent.click(screen.getByTestId('change-fiscal-code'));
    fireEvent.click(screen.getByTestId('drawer-submit'));

    expect(applyFilters).toHaveBeenCalledWith(
      expect.objectContaining({
        iuv: '123',
        fiscalCode: 'RSSMRA80A01H501U',
        fiscalCode_error: ''
      })
    );
    expect(
      screen.queryByTestId('filter-container-drawer')
    ).not.toBeInTheDocument();
  });

  it('shows a validation error for an invalid fiscal code', () => {
    renderPage(SearchType.DEBT_POSITION);

    fireEvent.click(screen.getByTestId('change-iuv'));
    fireEvent.click(screen.getByTestId('change-invalid-fiscal-code'));
    fireEvent.click(screen.getByTestId('submit-filters'));

    expect(applyFilters).not.toHaveBeenCalled();
    expect(screen.getByTestId('filter-values')).toHaveTextContent(
      'fiscalCode_error'
    );
  });

  it('clears and sets fiscal code errors through filter changes', () => {
    window.history.replaceState(
      {},
      '',
      '#fiscalCode=invalid&fiscalCode_error=existing'
    );
    renderPage(SearchType.DEBT_POSITION);
    expect(screen.getByTestId('filter-values')).toHaveTextContent(
      'fiscalCode_error'
    );

    fireEvent.click(screen.getByTestId('change-fiscal-code'));
    expect(screen.getByTestId('filter-values')).toHaveTextContent(
      '"fiscalCode_error":""'
    );

    fireEvent.click(screen.getByTestId('change-error'));
    expect(screen.getByTestId('filter-values')).toHaveTextContent(
      'fiscalCode_error'
    );
  });

  it('resets filters from the drawer', () => {
    renderPage();
    openDrawer();
    fireEvent.click(screen.getByTestId('change-iuv'));
    expect(screen.getByTestId('drawer-values')).toHaveTextContent(
      '"iuv":" 123 "'
    );

    fireEvent.click(screen.getByTestId('drawer-button-1'));
    expect(screen.getByTestId('drawer-values')).toHaveTextContent('{}');
  });

  it('counts active filters including date ranges and ignores empty values', () => {
    window.history.replaceState({}, '', '#iuv=123');
    renderPage();
    expect(
      screen.getByRole('button', { name: /filtersField/ })
    ).toHaveTextContent('(1)');
    openDrawer();

    fireEvent.click(screen.getByTestId('change-empty-iuv'));
    fireEvent.click(screen.getByTestId('change-null'));
    fireEvent.click(screen.getByTestId('change-undefined'));
    expect(
      screen.getByRole('button', { name: /filtersField/ })
    ).toHaveTextContent('commons.filters.filtersField');

    fireEvent.click(screen.getByTestId('change-date-empty'));
    fireEvent.click(screen.getByTestId('change-object'));
    expect(
      screen.getByRole('button', { name: /filtersField/ })
    ).toHaveTextContent('(1)');

    fireEvent.click(screen.getByTestId('change-date-from'));
    expect(
      screen.getByRole('button', { name: /filtersField/ })
    ).toHaveTextContent('(2)');

    fireEvent.click(screen.getByTestId('change-date-to'));
    expect(
      screen.getByRole('button', { name: /filtersField/ })
    ).toHaveTextContent('(2)');
  });

  it('handles inline empty filter submission and reset with error state', () => {
    renderPage(SearchType.DEBT_POSITION);
    fireEvent.click(screen.getByTestId('submit-filters'));
    expect(applyFilters).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('change-iuv'));
    fireEvent.click(screen.getByTestId('submit-filters'));
    expect(applyFilters).toHaveBeenCalledWith(
      expect.objectContaining({ iuv: '123' })
    );
  });

  it('closes the drawer without applying', () => {
    renderPage();
    openDrawer();
    fireEvent.click(screen.getByTestId('drawer-close'));
    expect(
      screen.queryByTestId('filter-container-drawer')
    ).not.toBeInTheDocument();
  });
});
