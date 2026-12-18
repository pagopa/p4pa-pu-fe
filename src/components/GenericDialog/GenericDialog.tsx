import type { ReactNode } from 'react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import DialogContentText from '@mui/material/DialogContentText';
import { MIDialog } from '@pagopa/mui-italia';

import { DialogFooter, MIDIALOG_SX } from '@core/components/DialogLayout';

export type GenericDialogProps = {
  open: boolean;
  title: string;
  message?: string | React.ReactElement;
  confirmLabel?: string;
  cancelLabel?: string;
  children?: ReactNode;
  fullWidth?: boolean;
  confirmLoading?: boolean;
  onConfirm?: () => void;
  onClose: () => void;
  'data-testid'?: string;
  ariaDescribedby?: string;
  ariaLabelledby?: string;
};

const GenericDialog = ({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  children,
  fullWidth = false,
  confirmLoading = false,
  ariaDescribedby,
  ariaLabelledby,
  onConfirm,
  onClose,
  'data-testid': testId
}: GenericDialogProps) => {
  const { t } = useTranslation();
  const descriptionId = useId();
  confirmLabel = confirmLabel ?? t('commons.confirm');

  const isStringMessage = typeof message === 'string';
  const hasElementMessage = !isStringMessage && Boolean(message);

  const content =
    hasElementMessage || children ? (
      <>
        {hasElementMessage && (
          <DialogContentText id={descriptionId}>{message}</DialogContentText>
        )}
        {children}
      </>
    ) : undefined;

  const footer =
    cancelLabel || confirmLabel ? (
      <>
        {cancelLabel && (
          <Button
            onClick={onClose}
            variant="outlined"
            disabled={confirmLoading}
            data-testid={testId ? `${testId}-cancel-button` : undefined}
          >
            {cancelLabel}
          </Button>
        )}
        {confirmLabel && (
          <Button
            onClick={onConfirm}
            color="primary"
            variant="contained"
            disabled={confirmLoading}
            startIcon={
              confirmLoading ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
            data-testid={testId ? `${testId}-confirm-button` : undefined}
          >
            {confirmLabel}
          </Button>
        )}
      </>
    ) : undefined;

  return (
    <MIDialog
      open={open}
      onClose={onClose}
      fullWidth={fullWidth}
      title={title}
      description={isStringMessage ? message : undefined}
      closeButtonAriaLabel={t('commons.closeDialog')}
      onCloseButtonClick={onClose}
      renderFooter={footer ? <DialogFooter>{footer}</DialogFooter> : undefined}
      sx={MIDIALOG_SX}
      data-testid={testId}
      aria-describedby={
        ariaDescribedby ??
        (!isStringMessage && message ? descriptionId : undefined)
      }
      aria-labelledby={ariaLabelledby}
    >
      {content}
    </MIDialog>
  );
};

export default GenericDialog;
