import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useId, useRef } from 'react';
import { CloseButton } from './CloseButton';
import styles from './ToolView.module.css';

export interface ToolViewProps {
  /** Accessible name of the dialog. */
  readonly title: string;
  readonly onClose: () => void;
  /** True while the view fades out. */
  readonly leaving?: boolean;
  readonly leaveMs?: number;
  readonly className?: string | undefined;
  readonly children: ReactNode;
}

type CssVars = CSSProperties & Record<`--${string}`, string>;

/** Full-screen dialog shell that hosts a tool (MA-FE-03.5, MA-FE-05.2). */
export function ToolView({ title, onClose, leaving = false, leaveMs = 260, className, children }: ToolViewProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Move focus into the dialog; give it back to the element that opened it.
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus({ preventScroll: true });
    return () => previous?.focus({ preventScroll: true });
  }, []);

  const style: CssVars = { '--leave-ms': `${leaveMs}ms` };

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-leaving={leaving}
      className={className ? `${styles.view} ${className}` : styles.view}
      style={style}
    >
      <h1 id={titleId} className="visually-hidden">
        {title}
      </h1>
      <CloseButton ref={closeRef} onClick={onClose} className={styles.close} />
      <div className={styles.body}>{children}</div>
    </section>
  );
}
