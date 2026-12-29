import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  DataGridProps,
  GridColDef,
  GridValidRowModel,
  GridSortModel
} from '@core/models/DataGrid';
import type { MITableColumn } from '@pagopa/mui-italia';
import { MITable } from '@pagopa/mui-italia';
import utils from '../../utils';
import { useHashParamsListener } from '../../hooks/useHashParamsListener';
import { useTranslation } from 'react-i18next';
import { HiddenDiv } from '../HiddenDiv';
import Grid from '@mui/material/Grid';
import { useTheme } from '@mui/material/styles';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Checkbox from '@mui/material/Checkbox';

export type CustomDataGridProps<T extends GridValidRowModel> = {
  rows: Array<T>;
  columns: Array<GridColDef>;
  initialPage?: number; // 1-based indexing as fallback
  initialPageSize?: number;
  pageSizeOptions?: Array<number>;
  initialSortModel?: GridSortModel;
  totalPages: number;
  totalElements?: number;
  tabIndex?: number;
  id?: string;
} & Omit<
  DataGridProps,
  | 'pagination'
  | 'paginationModel'
  | 'onPaginationModelChange'
  | 'sortModel'
  | 'onSortModelChange'
>;

const CustomDataGrid = <T extends GridValidRowModel>({
  rows,
  columns,
  initialPage = 1,
  initialPageSize = 10,
  pageSizeOptions = [5, 10, 20],
  initialSortModel = [],
  totalPages = 1,
  totalElements,
  tabIndex = -1,
  id = '',
  ...restProps
}: CustomDataGridProps<T>) => {
  // Read from URL hash params directly
  const {
    page: hashPage,
    size: hashSize,
    sortField: hashSort,
    sortDirection: hashSortDirection,
    ...hashParams
  } = useHashParamsListener<Record<string, unknown>>(id);
  const [announcement, setAnnouncement] = useState('');
  const resultsTableRef = useRef<HTMLElement | null>(null);
  const shouldFocusResultsRef = useRef(false);

  const { t } = useTranslation();

  const announce = (message: string) => {
    setAnnouncement('');
    // Force reflow to trigger screen reader message
    setTimeout(() => {
      setAnnouncement(message);
    }, 1000);
  };

  const getPageFromHash = () => {
    const page = hashPage ? Number(hashPage) : initialPage;
    return isNaN(page) || page < 1 ? initialPage : page;
  };

  useEffect(() => {
    if (totalPages && rows.length > 0) {
      announce(
        t('a11y.grid.filtersApplied', {
          count: totalPages,
          totalResults: totalElements
            ? `, ${totalElements} risultati totali`
            : ''
        })
      );
    }
  }, [totalPages]);

  const getSizeFromHash = () => {
    const size = hashSize ? Number(hashSize) : initialPageSize;
    return isNaN(size) || size < 1 ? initialPageSize : size;
  };

  const getSortModelFromHash = (): GridSortModel => {
    const sortField = typeof hashSort === 'string' ? hashSort : undefined;
    const sortDirection =
      typeof hashSortDirection === 'string' &&
      (hashSortDirection === 'asc' || hashSortDirection === 'desc')
        ? (hashSortDirection as 'asc' | 'desc')
        : undefined;
    return sortField && sortDirection
      ? [{ field: sortField, sort: sortDirection }]
      : initialSortModel;
  };

  const page = getPageFromHash();
  const pageSize = getSizeFromHash();
  const sortModel = getSortModelFromHash();
  const previousPaginationRef = useRef({ page, pageSize });

  /* Focus the results table when the page or page size changes, so that screen readers can read the new results. */
  useEffect(() => {
    const previousPagination = previousPaginationRef.current;
    const hasPaginationChanged =
      previousPagination.page !== page ||
      previousPagination.pageSize !== pageSize;

    if (hasPaginationChanged) {
      shouldFocusResultsRef.current = true;
      previousPaginationRef.current = { page, pageSize };
    }
  }, [page, pageSize]);

  useEffect(() => {
    if (shouldFocusResultsRef.current) {
      resultsTableRef.current = document.getElementById(
        `${id}data-results-table`
      );
      resultsTableRef.current?.focus();
      shouldFocusResultsRef.current = false;
    }
  }, [rows]);

  // Write updated params into URL hash
  const updateHashParams = useCallback(
    (newPage: number, newSize: number, newSortModel: GridSortModel) => {
      const sort =
        newSortModel.length > 0
          ? {
              [`${id}sortField`]: newSortModel[0].field,
              [`${id}sortDirection`]: newSortModel[0].sort
            }
          : {};

      const paramsObj = {
        ...hashParams,
        [`${id}page`]: newPage,
        [`${id}size`]: newSize,
        ...sort
      };

      const encoded = utils.URI.encode(paramsObj);
      utils.URI.set(encoded);
    },
    [hashParams]
  );

  const handlePageChange = (newPage: number) => {
    announce(
      t('a11y.grid.pageChanged', {
        newPage,
        totalPages
      })
    );
    updateHashParams(newPage, pageSize, sortModel);
  };

  const handlePageSizeChange = (pageSize: number) => {
    announce(t('a11y.grid.pageSizeChanged', { pageSize }));
    updateHashParams(page, pageSize, sortModel);
  };

  const handleSortModelChange = (newSortModel: GridSortModel) => {
    if (newSortModel.length > 0) {
      const column =
        columns.find((col) => col.field === newSortModel[0].field)
          ?.headerName || newSortModel[0].field;
      announce(
        t('a11y.grid.sortedBy', {
          column,
          order: t(`a11y.grid.${newSortModel[0].sort}`)
        })
      );
    } else {
      announce(t('a11y.grid.sortCleared'));
    }
    updateHashParams(page, pageSize, newSortModel);
  };

  const {
    getRowId,
    loading,
    sx,
    hideFooter,
    checkboxSelection,
    rowSelectionModel,
    onRowSelectionModelChange,
    isRowSelectable,
    localeText
  } = restProps;

  const miColumns: Array<MITableColumn<T>> = (
    checkboxSelection
      ? [
          {
            id: '__selection__',
            header: '',
            isAction: true,
            renderCell: (row: T) => {
              const rowId =
                getRowId?.(row) ??
                ((row as Record<string, unknown>).id as
                  | string
                  | number
                  | undefined);
              const selectedIds = new Set(
                rowSelectionModel as unknown as Array<string | number>
              );
              const checked =
                rowId !== undefined && selectedIds instanceof Set
                  ? selectedIds.has(rowId)
                  : false;

              return (
                <Checkbox
                  checked={checked}
                  disabled={
                    isRowSelectable
                      ? !isRowSelectable({
                          id: rowId,
                          row,
                          columns
                        } as never)
                      : false
                  }
                  inputProps={{ 'aria-label': t('commons.tableResults') }}
                  onChange={() => {
                    if (rowId === undefined) return;
                    const nextIds = new Set(
                      selectedIds instanceof Set ? selectedIds : []
                    );
                    if (nextIds.has(rowId)) nextIds.delete(rowId);
                    else nextIds.add(rowId);
                    onRowSelectionModelChange?.(
                      Array.from(nextIds),
                      {} as never
                    );
                  }}
                />
              );
            }
          } as MITableColumn<T>
        ]
      : []
  ).concat(
    columns.map((column) => {
      const currentSort = sortModel.find((sort) => sort.field === column.field);

      return {
        id: column.field,
        header: column.headerName ?? column.field,
        isAction: column.type === 'actions',
        align: column.align,
        minWidth: column.minWidth,
        maxWidth: column.maxWidth,
        sortable: column.sortable !== false,
        sortDirection:
          currentSort?.sort === 'asc' || currentSort?.sort === 'desc'
            ? currentSort.sort
            : undefined,
        onSort: () => {
          const nextDirection = currentSort?.sort === 'asc' ? 'desc' : 'asc';
          handleSortModelChange([{ field: column.field, sort: nextDirection }]);
        },
        // DataGrid renderers can validly return different ReactNode variants.
        renderCell: (row) => {
          const rowId =
            restProps.getRowId?.(row) ??
            (row as Record<string, unknown>).id ??
            '';
          let value = (row as Record<string, unknown>)[column.field];
          if (column.valueGetter) {
            value = column.valueGetter(value, row, column);
          }
          if (column.renderCell) {
            return column.renderCell({
              id: rowId,
              field: column.field,
              row,
              value,
              column,
              api: undefined
            } as never);
          }
          if (column.valueFormatter) {
            return column.valueFormatter({
              value,
              row,
              field: column.field,
              id: rowId as string | number
            });
          }
          return value as React.ReactNode;
        }
      };
    })
  );

  return (
    <>
      <HiddenDiv message={announcement} />
      <MITable
        rows={rows}
        columns={miColumns}
        isLoading={loading}
        getRowId={(row, index) =>
          getRowId?.(row) ??
          ((row as Record<string, unknown>).id as
            | string
            | number
            | undefined) ??
          index
        }
        sx={{ ...sx, '.MuiInputBase-root': { width: 100 } }}
        containerProps={{
          id: `${id}data-results-table`,
          tabIndex,
          'aria-label': t('commons.tableResults')
        }}
        desktopTableProps={{
          'aria-label': t('commons.tableResults')
        }}
        pagination={
          hideFooter
            ? undefined
            : {
                count: totalPages,
                page,
                onChange: (_event, newPage) => handlePageChange(newPage),
                itemsPerPageOptions: {
                  options: pageSizeOptions,
                  limit: pageSize,
                  onLimitChange: handlePageSizeChange,
                  label: t('a11y.grid.pageSize'),
                  locale: 'it'
                }
              }
        }
      />
      {!loading && rows.length === 0 && (
        <Typography textAlign="center" py={2}>
          {localeText?.noRowsLabel ?? t('commons.noRows')}
        </Typography>
      )}
    </>
  );
};

export default CustomDataGrid;

export const DataGridContainer = (props: { children: React.ReactNode }) => {
  const theme = useTheme();
  return (
    <Grid
      container
      height="100%"
      sx={{
        bgcolor: theme.palette.grey[200],
        overflow: 'auto'
      }}
      role="region"
    >
      {props.children}
    </Grid>
  );
};

export const EmptyData = (props: {
  title: string;
  description: string;
  icon?: React.ReactNode;
}) => {
  const theme = useTheme();

  return (
    <Stack bgcolor={theme.palette.grey[200]} padding={2}>
      <Stack
        bgcolor={theme.palette.background.paper}
        border={`1px solid ${theme.palette.grey[200]}`}
        padding={2}
        alignItems="center"
        gap={1}
        role="region"
      >
        {props.icon && <>{props.icon}</>}
        <Typography
          variant="body2"
          component="h2"
          fontWeight="600"
          color="text.secondary"
        >
          {props.title}
        </Typography>
        <Typography variant="caption" component="p" color="text.secondary">
          {' '}
          {props.description}
        </Typography>
      </Stack>
    </Stack>
  );
};
