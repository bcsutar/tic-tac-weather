/* Custom: a small label, for things like the weather condition or a difficulty tag. */
import type { ReactNode } from 'react';
import styles from './Badge.module.css';

export interface BadgeProps {
  children: ReactNode;
}

export function Badge({ children }: BadgeProps) {
  return <span className={styles.badge}>{children}</span>;
}
