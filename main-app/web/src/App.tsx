import { ToolView } from '@/components/common/ToolView';
import { CalendarFlyout } from '@/components/desk/CalendarFlyout';
import { DeskScene } from '@/components/desk/DeskScene';
import { centredRect, computeSceneLayout } from '@/scene/geometry';
import { CALENDAR_CARD, SCENE_IMAGE_SIZE } from '@/scene/hotspots';
import { useViewportSize } from '@/state/useViewportSize';
import { useZoomController } from '@/state/useZoomController';
import { TOOL_VIEWS } from '@/tools/registry';

const CALENDAR_ASPECT = CALENDAR_CARD.width / CALENDAR_CARD.height;

export function App() {
  const viewport = useViewportSize();
  const { state, phaseMs, open, close } = useZoomController();
  const layout = computeSceneLayout(viewport, SCENE_IMAGE_SIZE);
  const calendarRect = centredRect(viewport, CALENDAR_ASPECT, 0.86);

  const active = state.status === 'active' ? state : undefined;
  const showTool = active !== undefined && (active.phase === 'open' || active.phase === 'leave');
  const tool = active ? TOOL_VIEWS[active.target] : undefined;

  return (
    <main data-zoom-target={active?.target ?? 'none'} data-zoom-phase={active?.phase ?? 'idle'}>
      <DeskScene layout={layout} viewport={viewport} state={state} phaseMs={phaseMs} onSelect={open} />
      {active?.target === 'calendar' ? (
        <CalendarFlyout layout={layout} target={calendarRect} phase={active.phase} phaseMs={phaseMs} />
      ) : null}
      {showTool && tool ? (
        <ToolView
          title={tool.title}
          onClose={close}
          leaving={active.phase === 'leave'}
          leaveMs={phaseMs}
          className={tool.className}
        >
          {tool.render({ calendarRect, close })}
        </ToolView>
      ) : null}
    </main>
  );
}
