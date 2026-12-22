import type { ReactNode } from 'react';

import DialogActions from '@mui/material/DialogActions';

/**
 * Shared `MIDialog` overrides.
 * - Applies the 16px dialog radius from the design foundations.
 * - `MIDialog` positions its close button absolutely in the top-right corner,
 *   so the title needs extra right padding to avoid overlapping it.
 */
export const MIDIALOG_SX = {
  '& .MuiDialog-paper': { borderRadius: '16px' },
  '& .MuiDialogTitle-root': { pr: 8 },
  // `MIDialog` renders `DialogContent` whenever `description` is set, even
  // without children; hide it when empty so it does not take up space.
  '& .MuiDialogContent-root:empty': { display: 'none' }
};

type DialogFooterProps = {
  children: ReactNode;
};

/**
 * Custom footer container for `MIDialog`.
 * `renderFooter` replaces the built-in action area, so it must provide its
 * own row layout; otherwise the dialog's column flex stretches the buttons.
 */
export const DialogFooter = ({ children }: DialogFooterProps) => (
  <DialogActions
    sx={{
      px: 3,
      py: 2,
      gap: 2.5,
      flexWrap: 'wrap'
    }}
  >
    {children}
  </DialogActions>
);
