import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  DataGridProps,
  GridColDef,
  GridValidRowModel,
  GridSortModel
} from '@mui/x-data-grid';
import { DataGrid } from '@mui/x-data-grid';
import { theme } from '@pagopa/mui-italia';
import CustomPagination from './CustomPagination';
import utils from '../../utils';
import { useHashParamsListener } from '../../hooks/useHashParamsListener';
import { useTranslation } from 'react-i18next';
import { HiddenDiv } from '../HiddenDiv';
import { itIT } from '@mui/x-data-grid/locales';
import Grid from '@mui/material/Grid';
import { styled, useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
const StyledDataGrid = styled(DataGrid)({
  border: 'none !important',
  '& .MuiDataGrid-columnHeader': {
    backgroundColor: theme.palette.grey[200]
  },
  '& .MuiDataGrid-columnSeparator': {
    color: theme.palette.grey[200]
  },
  backgroundColor: theme.palette.background.paper
});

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
  const resultsTableRef = useRef<HTMLDivElement | null>(null);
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

  return (
    <>
      <HiddenDiv message={announcement} />
      <StyledDataGrid
        paginationMode="server"
        sortingMode="server"
        ref={resultsTableRef}
        rows={rows}
        columns={columns}
        pagination
        sortModel={sortModel}
        onSortModelChange={handleSortModelChange}
        hideFooterSelectedRowCount
        aria-label={t('commons.tableResults')}
        slotProps={{
          root: {
            id: `${id}data-results-table`,
            tabIndex: tabIndex
          }
        }}
        slots={{
          pagination: () => (
            <CustomPagination
              sizePageOptions={pageSizeOptions}
              defaultPageOption={pageSize}
              totalPages={totalPages}
              currentPage={page}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
            />
          )
        }}
        localeText={{
          ...itIT.components.MuiDataGrid.defaultProps.localeText,
          noRowsLabel: t('commons.noRows')
        }}
        {...restProps}
        rowCount={restProps.rowCount ?? totalElements ?? 0}
      />
    </>
  );
};

export default CustomDataGrid;

export const DataGridContainer = (props: { children: React.ReactNode }) => {
  const theme = useTheme();
  return (
    <Grid
      container
      p={2}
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
