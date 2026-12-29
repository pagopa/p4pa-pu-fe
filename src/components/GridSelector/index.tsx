import { theme } from '@pagopa/mui-italia';
import type {
  GridColDef,
  GridRowId,
  GridRowParams,
  GridRowSelectionModel,
  GridValidRowModel
} from '@core/models/DataGrid';
import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import CustomDataGrid from '../DataGrid/CustomDataGrid';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CopyAll from '@mui/icons-material/CopyAll';

export type GridSelectorProps<
  T extends GridValidRowModel,
  K extends GridRowId
> = {
  // Data and display
  data: Array<T>;
  columns: Array<GridColDef>;
  getRowId: (row: T) => K;
  getDisplayName?: (row: T) => string;

  // Selection state
  selectedIds: Array<K>;
  onSelectionChange: (selectedIds: Array<K>) => void;

  // Initial selection and filtering
  isRowSelectable?: (params: GridRowParams<T>) => boolean;
  defaultSelection?: Array<K>;

  // Visibility and behavior
  show: boolean;
  showClearButton?: boolean;
  showSelectedAlert?: boolean;

  // Custom labels
  clearButtonLabel?: string;
  selectedCountLabel?: string;

  // Data grid props
  totalPages?: number;
  loading?: boolean;

  // Lifecycle hooks
  onDataLoaded?: (data: Array<T>) => void;
};

export const GridSelector = <T extends GridValidRowModel, K extends GridRowId>({
  data,
  columns,
  getRowId,
  onSelectionChange,
  isRowSelectable,
  defaultSelection,
  show,
  selectedIds,
  showClearButton = true,
  showSelectedAlert = true,
  clearButtonLabel,
  selectedCountLabel,
  totalPages = 1,
  loading = false
}: GridSelectorProps<T, K>) => {
  const { t } = useTranslation();

  // Process data to ensure consistent row structure
  const processedData = useMemo(() => {
    if (!data) return [];
    return data.map((row) => ({
      ...row,
      id: getRowId(row)
    }));
  }, [data, getRowId]);

  const handleSelectionChange = (newSelection: GridRowSelectionModel) => {
    onSelectionChange(newSelection as Array<K>);
  };

  const handleClearSelection = () => {
    if (defaultSelection) {
      onSelectionChange(defaultSelection);
    } else {
      onSelectionChange([]);
    }
  };

  // Default labels
  const defaultClearButtonLabel =
    clearButtonLabel || t('commons.deleteSelection');

  if (!show) {
    return null;
  }

  return (
    <Box sx={{ mt: 2 }}>
      {showSelectedAlert && (
        <Alert
          severity="info"
          variant="outlined"
          sx={{ mb: 2 }}
          action={
            showClearButton ? (
              <Button size="large" onClick={handleClearSelection}>
                <CopyAll />
                {defaultClearButtonLabel}
              </Button>
            ) : undefined
          }
        >
          {selectedCountLabel}
        </Alert>
      )}

      <Box sx={{ bgcolor: theme.palette.grey[200], padding: 2 }}>
        <CustomDataGrid
          isRowSelectable={isRowSelectable}
          rows={processedData}
          columns={columns}
          getRowId={(row: T) => getRowId(row)}
          rowSelectionModel={selectedIds}
          disableColumnMenu
          disableColumnResize
          checkboxSelection
          hideFooterSelectedRowCount
          onRowSelectionModelChange={handleSelectionChange}
          totalPages={totalPages}
          loading={loading}
          keepNonExistentRowsSelected
        />
      </Box>
    </Box>
  );
};
