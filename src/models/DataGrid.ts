/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ReactNode } from 'react';
import type { SxProps, Theme } from '@mui/material/styles';

export type GridRowId = string | number;

export type GridValidRowModel = Record<string, any>;

export type GridSortItem = {
  field: string;
  sort?: 'asc' | 'desc' | null;
};

export type GridSortModel = Array<GridSortItem>;

export type GridRowSelectionModel = Array<GridRowId>;

export type GridColDef<T extends GridValidRowModel = any> = {
  field: string;
  headerName?: string;
  type?: string;
  flex?: number;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  align?: 'left' | 'right' | 'center' | 'justify' | 'inherit';
  headerAlign?: 'left' | 'right' | 'center' | 'justify' | 'inherit';
  sortable?: boolean;
  hide?: boolean;
  display?: string;
  disableColumnMenu?: boolean;
  valueGetter?: (
    value: any,
    row: T,
    column?: GridColDef<T>,
    apiRef?: unknown
  ) => any;
  valueFormatter?: (params: {
    value: any;
    row?: T;
    field?: string;
    api?: unknown;
    id?: GridRowId;
  }) => any;
  renderCell?: (params: GridRenderCellParams<T>) => ReactNode;
  renderHeader?: () => ReactNode;
  getActions?: (params: GridRowParams<T>) => Array<ReactNode>;
};

export type GridRenderCellParams<T extends GridValidRowModel = any, V = any> = {
  id: GridRowId;
  field: string;
  value: V;
  row: T;
  column: GridColDef<T>;
  api?: unknown;
};

export type GridRowParams<T extends GridValidRowModel = any> = {
  id: GridRowId;
  row: T;
  columns?: Array<GridColDef<T>>;
};

export type DataGridProps<T extends GridValidRowModel = any> = {
  rows: Array<T>;
  columns: Array<GridColDef<T>>;
  loading?: boolean;
  sx?: SxProps<Theme>;
  hideFooter?: boolean;
  checkboxSelection?: boolean;
  rowSelectionModel?: GridRowSelectionModel;
  onRowSelectionModelChange?: (
    newSelection: GridRowSelectionModel,
    details: unknown
  ) => void;
  isRowSelectable?: (params: GridRowParams<T>) => boolean;
  localeText?: { noRowsLabel?: string };
  getRowId?: (row: T) => GridRowId;
  keepNonExistentRowsSelected?: boolean;
  disableColumnMenu?: boolean;
  disableColumnResize?: boolean;
  disableVirtualization?: boolean;
  hideFooterSelectedRowCount?: boolean;
};
