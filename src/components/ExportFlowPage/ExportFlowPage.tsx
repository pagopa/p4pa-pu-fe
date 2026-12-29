import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import TitleComponent from '../TitleComponent/TitleComponent';
import ExportFlowContainer from '../ExportFlowContainer/ExportFlowContainer';
import { useState } from 'react';
import { PageRoutes } from '../../routes';
import { useDebtPositionsTypeOrg } from '../../hooks/useDebtPositionsTypeOrg';
import { useStore } from '../../store/GlobalStore';
import { useDateRange } from '../../hooks/useDateRange';
import { FormComponent } from '../FormComponent';
import type {
  PaidExportFileRequest,
  ReceiptsArchivingExportFileRequest
} from '../../../generated/core/client';
import { ExportFileTypeEnum } from '../../../generated/core/client';
import {
  createPaidExportFile,
  createReceiptsArchivingExportFile
} from '../../api/createExportFile';
import utils from '../../utils';

import Button from '@mui/material/Button';
import type { GridDirection } from '@mui/material/Grid';
import Grid from '@mui/material/Grid';
import ArrowBack from '@mui/icons-material/ArrowBack';
import Dashboard from '@mui/icons-material/Dashboard';
import InsertDriveFile from '@mui/icons-material/InsertDriveFile';

export const ExportFlowPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { category } = useParams<{ category: string }>();

  const {
    state: { organizationId }
  } = useStore();

  const [formData, setFormData] = useState<{
    fileVersion: string;
    dueType?: string;
  }>({
    fileVersion: ''
  });
  const [submitted, setSubmitted] = useState(false);

  // conservation has no fileVersion select: version is fixed to v1.0
  const isFileVersionMissing =
    category !== 'conservation' && !formData.fileVersion;

  const {
    fromDate,
    toDate,
    setFromDateToday,
    setToDateToday,
    setFromError,
    setToError,
    isButtonDisabled
  } = useDateRange(0, false);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const types = useDebtPositionsTypeOrg({ organizationId });

  const selectOptionsFileVersion = [
    { label: '1.0', value: 'v1.0' },
    { label: '1.1', value: 'v1.1' },
    { label: '1.2', value: 'v1.2' },
    { label: '1.3', value: 'v1.3' },
    { label: '1.4', value: 'v1.4' }
  ];

  const createPaidExport = createPaidExportFile();
  const createReceiptsArchivingExport = createReceiptsArchivingExportFile();

  const handleExportClick = () => {
    // the button is never disabled: an incomplete form must report itself inline
    // and move focus to the first offending field, so screen readers announce it
    if (isButtonDisabled || isFileVersionMissing || !fromDate || !toDate) {
      setSubmitted(true);
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
      return;
    }

    const formattedFrom = new Date(fromDate).toISOString().split('T')[0];
    const formattedTo = new Date(toDate).toISOString().split('T')[0];

    const handleError = (error: unknown) => {
      console.error(error);

      const isAxiosError = (
        err: unknown
      ): err is { response?: { status?: number } } => {
        return typeof err === 'object' && err !== null && 'response' in err;
      };

      const statusCode = isAxiosError(error)
        ? error.response?.status
        : undefined;

      if (statusCode && statusCode >= 400 && statusCode < 500) {
        navigate(PageRoutes.RESPONSES_ERROR, {
          state: {
            category:
              category === 'receipt'
                ? 'telematic-receipt-export'
                : 'conservation-export',
            statusCode
          }
        });
      } else {
        utils.notify.emit(t('exportFlow.errorMessage'));
      }
    };

    if (category === 'receipt') {
      const exportRequest: PaidExportFileRequest = {
        organizationId,
        exportFileType: ExportFileTypeEnum.PAID,
        fileVersion: formData.fileVersion,
        filterFields: {
          paymentDate: {
            from: formattedFrom,
            to: formattedTo
          },
          ...(formData.dueType && {
            debtPositionTypeOrgId: Number(formData.dueType)
          })
        }
      };

      createPaidExport.mutate(
        { data: exportRequest },
        {
          onSuccess: () => {
            navigate(PageRoutes.RESPONSES_SUCCESS, {
              state: {
                category: 'telematic-receipt-export'
              }
            });
          },
          onError: handleError
        }
      );
    } else if (category === 'conservation') {
      const exportRequest: ReceiptsArchivingExportFileRequest = {
        organizationId,
        exportFileType: ExportFileTypeEnum.RECEIPTS_ARCHIVING,
        fileVersion: 'v1.0',
        filterFields: {
          paymentDate: {
            from: formattedFrom,
            to: formattedTo
          }
        }
      };

      createReceiptsArchivingExport.mutate(
        { data: exportRequest },
        {
          onSuccess: () => {
            navigate(PageRoutes.RESPONSES_SUCCESS, {
              state: {
                category: 'conservation-export'
              }
            });
          },
          onError: handleError
        }
      );
    }
  };

  const handleExitButton = () => {
    if (category === 'receipt') {
      navigate(PageRoutes.TELEMATIC_RECEIPT_EXPORT_OVERVIEW);
    } else if (category === 'conservation') {
      navigate(PageRoutes.CONSERVATION);
    } else if (category === 'classification') {
      navigate(PageRoutes.CLASSIFICATION_EXPORT_OVERVIEW);
    } else {
      window.history.back();
    }
  };

  const categoryTranslation = t(`commons.exportFlowCategories.${category}`);

  return (
    <>
      <TitleComponent
        title={t('exportFlow.title')}
        description={t('exportFlow.description')}
        accessibleTitle={t('commons.exportFlowPageTitleWithCategory', {
          category: categoryTranslation
        })}
      />
      <ExportFlowContainer
        section={[
          {
            direction: 'row',
            title: {
              icon: <InsertDriveFile sx={{ marginRight: 1 }} />,
              label: t('commons.paymentDate')
            },
            inputFields: [{ fieldKey: 'dateRange', label: '' }],
            dateRange: (
              <FormComponent.DateRange
                required
                from={{
                  value: fromDate,
                  todayValue: new Date(),
                  onChange: setFromDateToday,
                  errorMessage: t('dates.validations.from')
                }}
                to={{
                  value: toDate,
                  todayValue: new Date(),
                  onChange: setToDateToday,
                  errorMessage: t('dates.validations.to')
                }}
                onFromErrorChange={setFromError}
                onToErrorChange={setToError}
                shouldValidate={submitted}
                validationErrorMessage={t('commons.required')}
              />
            )
          },
          ...(category !== 'conservation'
            ? [
                {
                  direction: 'column' as GridDirection,
                  title: {
                    icon: <InsertDriveFile sx={{ marginRight: 1 }} />,
                    label: t('exportFlow.fileVersion')
                  },
                  inputFields: [
                    {
                      required: true,
                      label: t('exportFlow.fileVersion'),
                      gridWidth: 12,
                      fieldKey: 'fileVersion'
                    }
                  ],
                  selectOptions: selectOptionsFileVersion
                },
                {
                  direction: 'column' as GridDirection,
                  title: {
                    icon: <Dashboard sx={{ marginRight: 1 }} />,
                    label: t('exportFlow.dueType')
                  },
                  inputFields: [
                    {
                      label: t('exportFlow.dueTypePlaceHolder'),
                      gridWidth: 12,
                      fieldKey: 'dueType'
                    }
                  ],
                  selectOptions: types.optionsMap
                }
              ]
            : [])
        ]}
        formData={formData}
        onSelectChange={handleChange}
        submitted={submitted}
      />

      <Grid container direction={'row'} justifyContent={'space-between'}>
        <Grid item>
          <Button
            data-testid="exit-button"
            size="large"
            variant="outlined"
            fullWidth
            startIcon={<ArrowBack />}
            onClick={handleExitButton}
          >
            {t('commons.exit')}
          </Button>
        </Grid>
        <Grid item>
          <Button
            data-testid="success-button"
            size="large"
            variant="contained"
            fullWidth
            onClick={handleExportClick}
          >
            {t('exportFlow.buttonConfirmReservation')}
          </Button>
        </Grid>
      </Grid>
    </>
  );
};

export default ExportFlowPage;
