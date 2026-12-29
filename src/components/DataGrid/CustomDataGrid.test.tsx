import type React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '../../__tests__/renderers';
import { i18nTestSetup } from '../../__tests__/i18nTestSetup';
import utils from '../../utils';
import CustomDataGrid, { DataGridContainer, EmptyData } from './CustomDataGrid';

type MockColumn = {
  id: string;
  header: string;
  isAction?: boolean;
  sortDirection?: 'asc' | 'desc';
  sortable?: boolean;
  onSort?: () => void;
  renderCell: (row: Record<string, unknown>) => React.ReactNode;
};

type MockMITableProps = {
  rows: Array<Record<string, unknown>>;
  columns: Array<MockColumn>;
  isLoading?: boolean;
  getRowId?: (row: Record<string, unknown>, index: number) => string | number;
  containerProps?: React.HTMLAttributes<HTMLDivElement>;
  pagination?: {
    page: number;
    onChange: (event: React.MouseEvent, page: number) => void;
    itemsPerPageOptions: {
      options: Array<number>;
      limit: number;
      onLimitChange: (limit: number) => void;
    };
  };
};

vi.mock('@pagopa/mui-italia', async (importOriginal) => {
  const actual = (await importOriginal()) as Record<string, unknown>;

  const MockMITable = ({
    rows,
    columns,
    isLoading,
    getRowId,
    containerProps,
    pagination
  }: MockMITableProps) => (
    <div
      {...containerProps}
      data-testid="data-grid"
      data-loading={String(isLoading)}
    >
      <span data-testid="rows-count">{rows.length}</span>
      <span data-testid="columns-count">{columns.length}</span>
      <span data-testid="sort-model">
        {JSON.stringify(
          columns
            .filter((column) => column.sortDirection)
            .map((column) => ({
              field: column.id,
              sort: column.sortDirection
            }))
        )}
      </span>
      <button type="button" onClick={columns[0]?.onSort}>
        sort-by-name
      </button>
      {columns.map((column) => (
        <button
          key={`${column.id}-sort`}
          type="button"
          disabled={!column.sortable}
          aria-label={`sort-${column.id}`}
          onClick={column.onSort}
        >
          {column.header}
        </button>
      ))}
      {rows.map((row, index) => (
        <div
          key={getRowId?.(row, index) ?? index}
          data-testid={`row-${getRowId?.(row, index) ?? index}`}
        >
          {columns.map((column) => (
            <div
              key={column.id}
              data-column={column.id}
              data-action={String(Boolean(column.isAction))}
            >
              {column.renderCell(row)}
            </div>
          ))}
        </div>
      ))}
      {pagination && (
        <>
          <button
            type="button"
            aria-label={`vai a risultati di pagina ${pagination.page}`}
          >
            {pagination.page}
          </button>
          <button
            type="button"
            aria-label="vai alla pagina successiva"
            onClick={(event) => pagination.onChange(event, pagination.page + 1)}
          >
            next
          </button>
          <select
            aria-label="risultati per pagina"
            value={pagination.itemsPerPageOptions.limit}
            onChange={(event) =>
              pagination.itemsPerPageOptions.onLimitChange(
                Number(event.target.value)
              )
            }
          >
            {pagination.itemsPerPageOptions.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </>
      )}
    </div>
  );
  MockMITable.displayName = 'MockMITable';

  return {
    ...actual,
    MITable: MockMITable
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

  it('renders primitive and custom-rendered cell values', () => {
    const renderCell = vi.fn(({ value, id }) => (
      <span>{`${String(value)}-${String(id)}`}</span>
    ));

    renderGrid({
      columns: [
        { field: 'name', headerName: 'Nome' },
        {
          field: 'details',
          headerName: 'Dettagli',
          renderCell
        },
        {
          field: 'action',
          type: 'actions',
          sortable: false,
          renderCell: () => <button type="button">apri</button>
        }
      ],
      rows: [{ id: 7, name: 'Mario', details: 'completo' }]
    });

    expect(screen.getByText('Mario')).toBeInTheDocument();
    expect(screen.getByText('completo-7')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'apri' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'sort-details' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'sort-action' })).toBeDisabled();
    expect(renderCell).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 7,
        field: 'details',
        value: 'completo'
      })
    );
  });

  it('renders long cell content directly so cells can wrap it', () => {
    const longText =
      'averyveryveryveryveryveryveryveryveryveryveryverylongunbrokentext';
    renderGrid({ rows: [{ id: 1, name: longText }] });

    const cell = screen.getByText(longText);
    expect(cell).toBeInTheDocument();

    fireEvent.mouseOver(cell);
    act(() => {
      vi.runAllTimers();
    });

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('uses the field name when no column header is provided', () => {
    renderGrid({ columns: [{ field: 'name' }] });

    expect(screen.getByRole('button', { name: 'sort-name' })).toHaveTextContent(
      'name'
    );
  });

  it('keeps an explicit empty column header empty', () => {
    renderGrid({
      columns: [{ field: 'action', headerName: '', sortable: false }]
    });

    expect(
      screen.getByRole('button', { name: 'sort-action' }).textContent
    ).toBe('');
  });

  it('supports adding and removing checkbox selections', () => {
    const onSelectionChange = vi.fn();
    const { rerender } = renderGrid({
      rows: [
        { id: 1, name: 'Mario' },
        { id: 2, name: 'Luigi' }
      ],
      checkboxSelection: true,
      rowSelectionModel: [1],
      onRowSelectionModelChange: onSelectionChange,
      getRowId: (row) => Number(row.id)
    });

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();

    fireEvent.click(checkboxes[1]);
    expect(onSelectionChange).toHaveBeenCalledWith([1, 2], {});

    onSelectionChange.mockClear();
    rerender(
      <CustomDataGrid
        rows={[
          { id: 1, name: 'Mario' },
          { id: 2, name: 'Luigi' }
        ]}
        columns={columns}
        totalPages={1}
        checkboxSelection
        rowSelectionModel={[1, 2]}
        onRowSelectionModelChange={onSelectionChange}
      />
    );
    fireEvent.click(screen.getAllByRole('checkbox')[0]);
    expect(onSelectionChange).toHaveBeenCalledWith([2], {});
  });

  it('disables unselectable rows and ignores rows without an id', () => {
    const onSelectionChange = vi.fn();
    renderGrid({
      rows: [
        { id: 1, name: 'Mario' },
        { id: 2, name: 'Luigi' },
        { name: 'Senza id' }
      ],
      checkboxSelection: true,
      onRowSelectionModelChange: onSelectionChange,
      isRowSelectable: ({ id }) => id !== 2
    });

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(onSelectionChange).toHaveBeenCalledWith([1], {});

    onSelectionChange.mockClear();
    fireEvent.click(checkboxes[1]);
    expect(onSelectionChange).not.toHaveBeenCalled();

    fireEvent.click(checkboxes[2]);
    expect(onSelectionChange).not.toHaveBeenCalled();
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

  it('uses custom defaults when hash pagination is absent', () => {
    renderGrid({
      initialPage: 2,
      initialPageSize: 25,
      pageSizeOptions: [25, 50]
    });

    expect(
      screen.getByRole('button', { name: 'vai a risultati di pagina 2' })
    ).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveValue('25');
    expect(screen.getByRole('option', { name: '50' })).toBeInTheDocument();
  });

  it('hides pagination and forwards loading, id and tab index props', () => {
    renderGrid({
      hideFooter: true,
      loading: true,
      id: 'payments',
      tabIndex: 0
    });

    const grid = screen.getByTestId('data-grid');
    expect(grid).toHaveAttribute('id', 'paymentsdata-results-table');
    expect(grid).toHaveAttribute('tabindex', '0');
    expect(grid).toHaveAttribute('data-loading', 'true');
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('keeps unrelated hash params and prefixes grid params', () => {
    const setSpy = vi
      .spyOn(utils.URI, 'set')
      .mockImplementation(() => undefined);
    window.history.replaceState({}, '', '#filter=all');

    renderGrid({ id: 'payments' });
    fireEvent.click(screen.getByRole('button', { name: /pagina successiva/i }));

    expect(setSpy).toHaveBeenCalledWith(
      'filter=all&paymentspage=2&paymentssize=10'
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

    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: '20' }
    });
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

  it('toggles an existing ascending sort to descending', () => {
    const setSpy = vi
      .spyOn(utils.URI, 'set')
      .mockImplementation(() => undefined);
    window.history.replaceState({}, '', '#sortField=name&sortDirection=asc');

    renderGrid();
    fireEvent.click(screen.getByRole('button', { name: 'sort-name' }));
    flushAnnouncement();

    expect(setSpy).toHaveBeenCalledWith(
      'page=1&size=10&sortDirection=desc&sortField=name'
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Tabella ordinata per Nome in ordine decrescente'
    );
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

  it('supports value getters and formatters', () => {
    renderGrid({
      columns: [
        {
          field: 'computed',
          headerName: 'Computed',
          valueGetter: (_value, row) => `computed-${row.name}`,
          valueFormatter: ({ value }) => `formatted-${value}`
        }
      ]
    });

    expect(screen.getByText('formatted-computed-Mario')).toBeInTheDocument();
  });

  it('handles numeric and string max widths and fixed-width layouts', () => {
    renderGrid({
      columns: [
        { field: 'name', maxWidth: 120 },
        {
          field: 'code',
          maxWidth: '140px' as never,
          flex: 1
        },
        { field: 'fixed', width: 80 },
        { field: 'minimum', minWidth: 60 }
      ]
    });

    expect(screen.getByText('Mario')).toBeInTheDocument();
  });

  it('computes flex columns alongside fixed widths and action flex', () => {
    renderGrid({
      columns: [
        { field: 'name', flex: 1 },
        { field: 'code', flex: 0.5, width: 90 },
        { field: 'action', type: 'actions', flex: 0.2, renderCell: () => 'a' }
      ]
    });

    expect(screen.getByText('Mario')).toBeInTheDocument();
  });

  it('computes flex columns without fixed widths', () => {
    renderGrid({ columns: [{ field: 'name', flex: 1 }] });

    expect(screen.getByText('Mario')).toBeInTheDocument();
  });

  it('handles fixed-width actions and checkbox selection layouts', () => {
    renderGrid({
      columns: [
        { field: 'name', width: 120 },
        { field: 'action', type: 'actions', width: 48, renderCell: () => 'a' }
      ],
      checkboxSelection: true,
      rows: [{ id: 1, name: 'Mario' }]
    });

    expect(screen.getByText('Mario')).toBeInTheDocument();
  });

  it('uses the field name when sorting a column without a header', () => {
    const setSpy = vi
      .spyOn(utils.URI, 'set')
      .mockImplementation(() => undefined);

    renderGrid({ columns: [{ field: 'name', headerName: '' }] });
    fireEvent.click(screen.getByRole('button', { name: 'sort-name' }));
    flushAnnouncement();

    expect(setSpy).toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Tabella ordinata per name in ordine crescente'
    );
  });

  it('does not announce applied filters when there are no pages', () => {
    renderGrid({ totalPages: 0 });

    flushAnnouncement();

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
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
