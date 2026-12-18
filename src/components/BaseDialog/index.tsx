import type { ReactNode } from 'react';

import type { DialogProps } from '@mui/material/Dialog';
import { MIDialog } from '@pagopa/mui-italia';
import { useTranslation } from 'react-i18next';

import { DialogFooter, MIDIALOG_SX } from '@core/components/DialogLayout';

type BaseDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
  maxWidth?: DialogProps['maxWidth'];
};

export const BaseDialog = ({
  open,
  onClose,
  title,
  description,
  children,
  actions,
  maxWidth = 'sm'
}: BaseDialogProps) => {
  const { t } = useTranslation();

  return (
    <MIDialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={maxWidth}
      title={title}
      description={description}
      closeButtonAriaLabel={t('commons.closeDialog')}
      onCloseButtonClick={onClose}
      renderFooter={
        actions ? <DialogFooter>{actions}</DialogFooter> : undefined
      }
      sx={MIDIALOG_SX}
    >
      {children ? children : undefined}
    </MIDialog>
  );
};
