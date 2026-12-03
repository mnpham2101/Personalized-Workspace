import type { ReactNode } from 'react';

export type MonitorAppId = 'study-tracker' | 'task-board' | 'memory-notes' | 'notifications' | 'settings';

export interface MonitorApp {
  readonly id: MonitorAppId;
  readonly label: string;
  readonly icon: ReactNode;
  /** CSS colour used for the tile's tint and indicator. */
  readonly accent: string;
}

const iconProps = {
  width: 28,
  height: 28,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
} as const;

export const MONITOR_APPS = [
  {
    id: 'study-tracker',
    label: 'Study Tracker',
    accent: 'var(--color-sunset-500)',
    icon: (
      <svg {...iconProps}>
        <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z" />
        <path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z" />
        <path d="M11 19.5h2" />
      </svg>
    ),
  },
  {
    id: 'task-board',
    label: 'Task Board',
    accent: 'var(--color-cypress-600)',
    icon: (
      <svg {...iconProps}>
        <rect x="3.5" y="4" width="17" height="16" rx="2" />
        <path d="M7 9l1.5 1.5L11 8" />
        <path d="M13.5 9.5H17" />
        <path d="M7 15l1.5 1.5L11 14" />
        <path d="M13.5 15.5H17" />
      </svg>
    ),
  },
  {
    id: 'memory-notes',
    label: 'Memory Notes',
    accent: 'var(--color-brass-500)',
    icon: (
      <svg {...iconProps}>
        <path d="M6 3.5h9l3.5 3.5v13.5H6z" />
        <path d="M15 3.5V7h3.5" />
        <path d="M9 11h6M9 14.5h6M9 18h3.5" />
      </svg>
    ),
  },
  {
    id: 'notifications',
    label: 'Notifications',
    accent: 'var(--color-leather-500)',
    icon: (
      <svg {...iconProps}>
        <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" />
        <path d="M10 20.5a2 2 0 0 0 4 0" />
      </svg>
    ),
  },
  {
    id: 'settings',
    label: 'Settings',
    accent: 'var(--color-olive-700)',
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" />
      </svg>
    ),
  },
] as const satisfies readonly MonitorApp[];
