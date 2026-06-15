/**
 * ConfirmDialog Utility
 * Wrapper around Alert.alert for confirmation dialogs
 */

import { Alert, AlertButton } from 'react-native';

export interface ConfirmDialogOptions {
  title: string;
  message: string;
  cancelLabel?: string;
  confirmLabel?: string;
  destructive?: boolean;
}

/**
 * Show a confirmation dialog
 * Returns true if confirmed, false if canceled
 */
export const ConfirmDialog = (
  options: ConfirmDialogOptions,
  onConfirm: () => void,
  onCancel?: () => void
): void => {
  const {
    title,
    message,
    cancelLabel = 'Cancel',
    confirmLabel = 'Confirm',
    destructive = false,
  } = options;

  const buttons: AlertButton[] = [
    {
      text: cancelLabel,
      onPress: onCancel,
      style: 'cancel',
    },
    {
      text: confirmLabel,
      onPress: onConfirm,
      style: destructive ? 'destructive' : 'default',
    },
  ];

  Alert.alert(title, message, buttons);
};
