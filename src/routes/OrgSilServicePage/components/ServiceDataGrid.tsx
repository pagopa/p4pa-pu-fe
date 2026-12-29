import type React from 'react';
import type { GridColDef, GridRenderCellParams } from '@core/models/DataGrid';
import { useTranslation } from 'react-i18next';
import type {
  OrgSilServiceView,
  PagedOrgSilServiceView
} from '../../../../generated/core/client';
import { OrgSilServiceType } from '../../../../generated/core/client';
import CustomDataGrid from '../../../components/DataGrid/CustomDataGrid';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import ChevronRight from '@mui/icons-material/ChevronRight';

type ServiceDataGridProps = {
  data?: PagedOrgSilServiceView;
  onRowClick: (row: OrgSilServiceView) => void;
};

export const ServiceDataGrid: React.FC<ServiceDataGridProps> = ({
  data,
  onRowClick
}) => {
  const { t } = useTranslation();

  const columns: Array<GridColDef> = [
    {
      field: 'applicationName',
      headerName: t('orgSilService.api'),
      flex: 1,
      minWidth: 200
    },
    {
      field: 'serviceType',
      headerName: t('orgSilService.serviceType'),
      flex: 1,
      minWidth: 200,
      sortable: false,
      valueGetter: (value) => {
        switch (value) {
          case OrgSilServiceType.PAID_NOTIFICATION_OUTCOME:
            return t('orgSilService.paymentNotice');
          case OrgSilServiceType.ACTUALIZATION:
            return t('orgSilService.amountActualization');
          default:
            return value;
        }
      }
    },
    {
      field: 'actions',
      headerName: '',
      flex: 0.5,
      width: 50,
      sortable: false,
      align: 'right',
      headerAlign: 'right',
      renderCell: (params: GridRenderCellParams<OrgSilServiceView>) => (
        <IconButton
          size="small"
          aria-label={t('commons.detail')}
          onClick={() => onRowClick(params.row)}
        >
          <ChevronRight />
        </IconButton>
      )
    }
  ];

  return (
    <Box>
      <CustomDataGrid
        rows={data?.content || []}
        columns={columns}
        getRowId={(row: OrgSilServiceView) =>
          row.orgSilServiceId?.toString() || ''
        }
        disableColumnMenu
        disableColumnResize
        totalPages={data?.totalPages || 1}
      />
    </Box>
  );
};
