import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '../../__tests__/renderers';
import { i18nTestSetup } from '../../__tests__/i18nTestSetup';
import utils from '../../utils';
import CustomDataGrid, { DataGridContainer, EmptyData } from './CustomDataGrid';

type MockSortItem = { field: string; sort?: 'asc' | 'desc' };
type MockSortModel = Array<MockSortItem>;

type MockDataGridProps = {
  rows: Array<Record<string, unknown>>;
  columns: Array<{ field: string }>;
  sortModel?: MockSortModel;
  onSortModelChange?: (model: MockSortModel) => void;
  slots?: { pagination?: () => React.ReactNode };
  localeText?: { noRowsLabel?: string };
  'aria-label'?: string;
};

vi.mock('@mui/x-data-grid', async (importOriginal) => {
  const actual = (await importOriginal()) as Record<string, unknown>;

  const MockDataGrid = React.forwardRef<HTMLDivElement, MockDataGridProps>(
    (
      {
        rows,
        columns,
        sortModel,
        onSortModelChange,
        slots,
        localeText,
        ...rest
      },
      ref
    ) => (
      <div
        ref={ref}
        data-testid="data-grid"
        aria-label={rest['aria-label']}
        tabIndex={-1}
      >
        <span data-testid="rows-count">{rows.length}</span>
        <span data-testid="columns-count">{columns.length}</span>
        <span data-testid="sort-model">{JSON.stringify(sortModel)}</span>
        <span data-testid="no-rows-label">{localeText?.noRowsLabel}</span>
        <button
          type="button"
          onClick={() => onSortModelChange?.([{ field: 'name', sort: 'asc' }])}
        >
          sort-by-name
        </button>
        <button
          type="button"
          onClick={() =>
            onSortModelChange?.([{ field: 'unknown', sort: 'desc' }])
          }
        >
          sort-by-unknown
        </button>
        <button type="button" onClick={() => onSortModelChange?.([])}>
          clear-sort
        </button>
        {slots?.pagination?.()}
      </div>
    )
  );
  MockDataGrid.displayName = 'MockDataGrid';

  return {
    ...actual,
    DataGrid: MockDataGrid
  };
});

i18nTestSetup({
  'commons.noRows': 'Nessun risultato trovato',
  'commons.tableResults': 'Risultati della ricerca in forma tabellare',
  'a11y.grid.filtersApplied_one':
    'Tabella aggiornata con {{count}} pagina {{totalResults}}',
  'a11y.grid.filtersApplied_other':
    'Tabella aggiornata con {{count}} pagine {{totalResults}}',
  'a11y.grid.pageChanged': 'Pagina {{newPage}} di {{totalPages}}',
  'a11y.grid.pageSizeChanged': 'Risultati per pagina: {{pageSize}}',
  'a11y.grid.sortedBy': 'Tabella ordinata per {{column}} in ordine {{order}}',
  'a11y.grid.sortCleared': 'Ordinamento rimosso',
  'a11y.grid.asc': 'crescente',
  'a11y.grid.desc': 'decrescente',
  'a11y.grid.pageSize': 'Risultati per pagina',
  'a11y.grid.paginationPage': 'vai a risultati di pagina {{page}}',
  'a11y.grid.pagination.first': 'vai alla prima pagina',
  'a11y.grid.pagination.last': 'vai all’ultima pagina',
  'a11y.grid.pagination.next': 'vai alla pagina successiva',
  'a11y.grid.pagination.previous': 'vai alla pagina precedente'
});

const columns = [{ field: 'name', headerName: 'Nome' }];
const rows = [{ id: 1, name: 'Mario' }];

const renderGrid = (
  props: Partial<React.ComponentProps<typeof CustomDataGrid>> = {}
) =>
  render(
    <CustomDataGrid
      rows={rows}
      columns={columns}
      totalPages={3}
      totalElements={42}
      {...props}
    />
  );

const flushAnnouncement = () => {
  act(() => {
    vi.runAllTimers();
  });
};

describe('CustomDataGrid', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.history.replaceState({}, '', '#');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders rows, columns, translations and total pages', () => {
    renderGrid();

    expect(screen.getByTestId('rows-count')).toHaveTextContent('1');
    expect(screen.getByTestId('columns-count')).toHaveTextContent('1');
    expect(screen.getByTestId('no-rows-label')).toHaveTextContent(
      'Nessun risultato trovato'
    );
    expect(
      screen.getByLabelText('Risultati della ricerca in forma tabellare')
    ).toBeInTheDocument();
  });

  it('falls back to the total elements for the row count', () => {
    renderGrid({ totalElements: 7 });

    expect(screen.getByTestId('rows-count')).toHaveTextContent('1');
    expect(
      screen.getByLabelText('Risultati della ricerca in forma tabellare')
    ).toBeInTheDocument();
  });

  it('announces the applied filters with the total number of results', () => {
    renderGrid();

    flushAnnouncement();

    expect(screen.getByRole('status')).toHaveTextContent(
      'Tabella aggiornata con 3 pagine , 42 risultati totali'
    );
  });

  it('announces the applied filters without the total number of results', () => {
    renderGrid({ totalElements: undefined });

    flushAnnouncement();

    expect(screen.getByRole('status')).toHaveTextContent(
      'Tabella aggiornata con 3 pagine'
    );
  });

  it('does not announce when there are no rows', () => {
    renderGrid({ rows: [] });

    flushAnnouncement();

    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('reads page, size and sort from the hash params', () => {
    window.history.replaceState(
      {},
      '',
      '#page=2&size=20&sortField=name&sortDirection=desc'
    );

    renderGrid();

    expect(
      screen.getByRole('button', { name: 'vai a risultati di pagina 2' })
    ).toBeInTheDocument();
    expect(screen.getByTestId('sort-model')).toHaveTextContent(
      '[{"field":"name","sort":"desc"}]'
    );
  });

  it('ignores invalid page and size hash params', () => {
    window.history.replaceState({}, '', '#page=abc&size=-2');

    renderGrid();

    expect(
      screen.getByRole('button', { name: 'vai a risultati di pagina 1' })
    ).toBeInTheDocument();
    expect(screen.getByTestId('sort-model')).toHaveTextContent('[]');
  });

  it('falls back to the initial sort model when the hash sort is invalid', () => {
    window.history.replaceState({}, '', '#sortField=name&sortDirection=wrong');

    renderGrid({ initialSortModel: [{ field: 'name', sort: 'asc' }] });

    expect(screen.getByTestId('sort-model')).toHaveTextContent(
      '[{"field":"name","sort":"asc"}]'
    );
  });

  it('writes the new page into the url hash and announces it', () => {
    const setSpy = vi
      .spyOn(utils.URI, 'set')
      .mockImplementation(() => undefined);

    renderGrid({ totalElements: undefined });

    fireEvent.click(screen.getByRole('button', { name: /pagina successiva/i }));
    flushAnnouncement();

    expect(setSpy).toHaveBeenCalledWith('page=2&size=10');
    expect(screen.getByRole('status')).toHaveTextContent('Pagina 2 di 3');
  });

  it('writes the new page size into the url hash and announces it', () => {
    const setSpy = vi
      .spyOn(utils.URI, 'set')
      .mockImplementation(() => undefined);

    renderGrid();

    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name: '20' }));
    flushAnnouncement();

    expect(setSpy).toHaveBeenCalledWith('page=1&size=20');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Risultati per pagina: 20'
    );
  });

  it('writes the sort into the url hash and announces the sorted column', () => {
    const setSpy = vi
      .spyOn(utils.URI, 'set')
      .mockImplementation(() => undefined);

    renderGrid();

    fireEvent.click(screen.getByRole('button', { name: 'sort-by-name' }));
    flushAnnouncement();

    expect(setSpy).toHaveBeenCalledWith(
      'page=1&size=10&sortDirection=asc&sortField=name'
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Tabella ordinata per Nome in ordine crescente'
    );
  });

  it('falls back to the field name when the sorted column is unknown', () => {
    vi.spyOn(utils.URI, 'set').mockImplementation(() => undefined);

    renderGrid();

    fireEvent.click(screen.getByRole('button', { name: 'sort-by-unknown' }));
    flushAnnouncement();

    expect(screen.getByRole('status')).toHaveTextContent(
      'Tabella ordinata per unknown in ordine decrescente'
    );
  });

  it('announces when the sort is cleared', () => {
    vi.spyOn(utils.URI, 'set').mockImplementation(() => undefined);

    renderGrid();

    fireEvent.click(screen.getByRole('button', { name: 'clear-sort' }));
    flushAnnouncement();

    expect(screen.getByRole('status')).toHaveTextContent('Ordinamento rimosso');
  });

  it('focuses the results table when the page changes and rows update', () => {
    const focusSpy = vi.spyOn(HTMLElement.prototype, 'focus');

    const { rerender } = renderGrid();

    fireEvent.click(screen.getByRole('button', { name: /pagina successiva/i }));

    rerender(
      <CustomDataGrid
        rows={[{ id: 2, name: 'Luigi' }]}
        columns={columns}
        totalPages={3}
        totalElements={42}
      />
    );

    expect(focusSpy).toHaveBeenCalled();
    expect(screen.getByTestId('data-grid')).toHaveFocus();
  });
});

describe('DataGridContainer', () => {
  it('renders its children inside a region', () => {
    render(
      <DataGridContainer>
        <span>contenuto</span>
      </DataGridContainer>
    );

    expect(screen.getByRole('region')).toHaveTextContent('contenuto');
  });
});

describe('EmptyData', () => {
  it('renders the title, the description and the icon', () => {
    render(
      <EmptyData
        title="Nessun elemento"
        description="Aggiungi un elemento per iniziare"
        icon={<span data-testid="empty-icon">icona</span>}
      />
    );

    expect(
      screen.getByRole('heading', { name: 'Nessun elemento' })
    ).toBeInTheDocument();
    expect(
      screen.getByText('Aggiungi un elemento per iniziare')
    ).toBeInTheDocument();
    expect(screen.getByTestId('empty-icon')).toBeInTheDocument();
  });

  it('renders without the icon', () => {
    render(<EmptyData title="Nessun elemento" description="Descrizione" />);

    expect(screen.queryByTestId('empty-icon')).not.toBeInTheDocument();
    expect(screen.getByRole('region')).toBeInTheDocument();
  });
});
