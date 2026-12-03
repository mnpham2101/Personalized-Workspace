import { useId, useState } from 'react';
import { listSharedSvgs, runToolAction, toolEntryUrl, ToolHostError } from '@/tools/host/toolHostClient';
import styles from './TabletContent.module.css';
import { TuscanSketch } from './TuscanSketch';

export const STUDY_TRACKER_ID = 'study-tracking-tools';

type Status =
  | { readonly kind: 'idle' }
  | { readonly kind: 'busy'; readonly message: string }
  | { readonly kind: 'done'; readonly message: string; readonly entry: string }
  | { readonly kind: 'error'; readonly message: string };

type SvgList = { readonly kind: 'closed' } | { readonly kind: 'loading' } | { readonly kind: 'ready'; readonly names: readonly string[] };

function errorMessage(error: unknown): string {
  if (error instanceof ToolHostError) return error.message;
  return error instanceof Error ? error.message : String(error);
}

/** Summarises `svg_parser.py --all` output ("  X.svg -> X.md" / "  X.svg FAILED: …"). */
export function summariseParseAll(output: string): string {
  const lines = output.split('\n');
  const parsed = lines.filter((l) => l.includes(' -> ')).length;
  const failed = lines.filter((l) => l.includes('FAILED')).length;
  const plans = `${parsed} study plan${parsed === 1 ? '' : 's'}`;
  return failed > 0 ? `Parsed ${plans}, ${failed} failed.` : `Parsed ${plans}.`;
}

/** Tablet "Apps" pane (MA-FE-07, ST-05): launches the Study Tracker through the tool host. */
export function AppsPane() {
  const titleId = useId();
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [svgs, setSvgs] = useState<SvgList>({ kind: 'closed' });
  const busy = status.kind === 'busy';
  const entry = toolEntryUrl(STUDY_TRACKER_ID);

  const toggleSvgList = async () => {
    if (svgs.kind !== 'closed') {
      setSvgs({ kind: 'closed' });
      return;
    }
    setSvgs({ kind: 'loading' });
    try {
      setSvgs({ kind: 'ready', names: await listSharedSvgs() });
    } catch (error) {
      setSvgs({ kind: 'closed' });
      setStatus({ kind: 'error', message: errorMessage(error) });
    }
  };

  const run = async (busyMessage: string, action: () => Promise<{ readonly message: string; readonly entry: string }>) => {
    setStatus({ kind: 'busy', message: busyMessage });
    try {
      const result = await action();
      setStatus({ kind: 'done', ...result });
    } catch (error) {
      setStatus({ kind: 'error', message: errorMessage(error) });
    }
  };

  const parseOne = (svg: string) =>
    run(`Parsing ${svg} and starting the Study Tracker…`, async () => {
      const result = await runToolAction(STUDY_TRACKER_ID, 'parse-one', { svg });
      return { message: `${svg} → ${svg.replace(/\.svg$/i, '')}.md. Study Tracker is ready.`, entry: result.entry };
    });

  const parseAll = () =>
    run('Parsing all study plans and starting the Study Tracker…', async () => {
      const result = await runToolAction(STUDY_TRACKER_ID, 'parse-all');
      return { message: `${summariseParseAll(result.output)} Study Tracker is ready.`, entry: result.entry };
    });

  return (
    <div className={styles.notes}>
      <section className={styles.today} aria-labelledby={titleId}>
        <h2 id={titleId} className={styles.todayTitle}>
          Study Plans
          <svg className={styles.underline} viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M2 8c18-4 38-5 58-3s40 1 58-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </h2>

        <h3 className={styles.appName}>Study Tracker</h3>
        <ul className={styles.actionList}>
          <li>
            <button
              type="button"
              className={styles.actionLink}
              aria-expanded={svgs.kind !== 'closed'}
              disabled={busy}
              onClick={() => void toggleSvgList()}
            >
              Parse one study plan (SVG)…
            </button>
            {svgs.kind !== 'closed' && (
              <ul className={styles.svgList} aria-label="SVG study plans">
                {svgs.kind === 'loading' && <li className={styles.svgNote}>Loading…</li>}
                {svgs.kind === 'ready' && svgs.names.length === 0 && (
                  <li className={styles.svgNote}>No SVG files in tools/shared-assets</li>
                )}
                {svgs.kind === 'ready' &&
                  svgs.names.map((name) => (
                    <li key={name}>
                      <button type="button" className={styles.svgLink} disabled={busy} onClick={() => void parseOne(name)}>
                        {name}
                      </button>
                    </li>
                  ))}
              </ul>
            )}
          </li>
          <li>
            <button type="button" className={styles.actionLink} disabled={busy} onClick={() => void parseAll()}>
              Parse all study plans
            </button>
          </li>
          <li>
            <a className={styles.actionLink} href={entry} target="_blank" rel="noopener noreferrer">
              Open Study Tracker in a new tab ↗
            </a>
          </li>
        </ul>

        <p className={status.kind === 'error' ? `${styles.appStatus} ${styles.appStatusError}` : styles.appStatus} role="status">
          {status.kind !== 'idle' && status.message}
          {status.kind === 'done' && (
            <>
              {' '}
              <a href={status.entry} target="_blank" rel="noopener noreferrer">
                Open it ↗
              </a>
            </>
          )}
        </p>
      </section>
      <section className={styles.sketch} aria-hidden="true">
        <TuscanSketch />
      </section>
    </div>
  );
}
