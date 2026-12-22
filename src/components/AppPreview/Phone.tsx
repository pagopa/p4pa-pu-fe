import type React from 'react';
import { useTranslation } from 'react-i18next';
import { LazyBackground } from '../LazyBackground';
import {
  GRADIENT_BACKGROUND,
  GRADIENT_PLACEHOLDER,
  styles
} from './Phone.styles';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { MIDialog } from '@pagopa/mui-italia';

import { MIDIALOG_SX } from '@core/components/DialogLayout';

type PhoneProps = {
  open: boolean;
  onClose?: () => void;
  children?: React.ReactNode;
};

export const Phone = ({ children, open, onClose }: PhoneProps) => {
  const { t } = useTranslation();

  return (
    <MIDialog
      open={open}
      onClose={onClose}
      fullWidth
      title={t('appPreview.title')}
      description={t('appPreview.messageInfo')}
      closeButtonAriaLabel={t('commons.closeDialog')}
      onCloseButtonClick={onClose ?? (() => undefined)}
      data-testid="phone-dialog"
      sx={MIDIALOG_SX}
    >
      <Box sx={styles.dialogContent}>
        <LazyBackground
          src={GRADIENT_BACKGROUND}
          placeholder={GRADIENT_PLACEHOLDER}
          style={styles.background}
        >
          <Stack sx={styles.border}>
            <Stack sx={styles.phone}>{children}</Stack>
          </Stack>
        </LazyBackground>
      </Box>
    </MIDialog>
  );
};
