import type { ReactNode } from 'react';
import { CalendarContent } from '@/components/tools/calendar';
import { MonitorContent } from '@/components/tools/monitor';
import { NotebookContent } from '@/components/tools/notebook';
import { TabletContent } from '@/components/tools/tablet';
import type { ZoomTargetId } from '@/scene/hotspots';
import type { Rect } from '@/scene/types';
import styles from './registry.module.css';

export interface ToolRenderContext {
  /** Where the calendar card lands (viewport px). */
  readonly calendarRect: Rect;
  readonly close: () => void;
}

export interface ToolViewDefinition {
  readonly title: string;
  readonly className?: string | undefined;
  readonly render: (ctx: ToolRenderContext) => ReactNode;
}

/**
 * Maps each desk object to the tool view it opens (MA-FE-04.1).
 * Real tools plug in here later without touching the scene.
 */
export const TOOL_VIEWS: Readonly<Record<ZoomTargetId, ToolViewDefinition>> = {
  calendar: {
    title: 'Calendar',
    className: styles.calendarView,
    render: ({ calendarRect, close }) => (
      <div
        className={styles.calendarBackdrop}
        data-testid="calendar-backdrop"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div
          className={styles.calendarCard}
          style={{ left: calendarRect.x, top: calendarRect.y, width: calendarRect.width, height: calendarRect.height }}
        >
          <CalendarContent />
        </div>
      </div>
    ),
  },
  notebook: { title: 'Notebook', render: () => <NotebookContent /> },
  tablet: { title: 'Tablet', render: () => <TabletContent /> },
  monitor: { title: 'Monitor', render: () => <MonitorContent /> },
};
