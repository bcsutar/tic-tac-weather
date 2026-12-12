/* Base UI: Dialog. It handles focus trapping, Escape to close and the backdrop. */
import type { ReactNode } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import styles from './Modal.module.css';

export interface ModalProps {
  open: boolean;
  title: string;
  description?: string;
  /** Shown above the title, for example an icon. */
  lead?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({ open, title, description, lead, onClose, children }: ModalProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Popup className={styles.popup}>
          {lead}
          <Dialog.Title className={styles.title}>{title}</Dialog.Title>
          {description && (
            <Dialog.Description className={styles.description}>{description}</Dialog.Description>
          )}
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
