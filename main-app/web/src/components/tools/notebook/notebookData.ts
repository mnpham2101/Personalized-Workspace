/** Static sample content for the notebook tool (front end only, no file I/O). */

export interface DiaryPage {
  readonly kind: 'diary';
  readonly date: string;
  readonly title: string;
  readonly lines: readonly string[];
  /** Optional little pencil drawing at the foot of the page. */
  readonly sketch?: 'cypress';
}

export interface VocabularyEntry {
  readonly term: string;
  readonly reading?: string;
  readonly meaning: string;
}

export interface VocabularyPage {
  readonly kind: 'vocabulary';
  readonly title: string;
  readonly entries: readonly VocabularyEntry[];
}

export interface ConceptItem {
  readonly name: string;
  readonly explanation: string;
}

export interface ConceptsPage {
  readonly kind: 'concepts';
  readonly title: string;
  readonly items: readonly ConceptItem[];
}

export interface TodoItem {
  readonly text: string;
  readonly done: boolean;
}

export interface TodoPage {
  readonly kind: 'todo';
  readonly title: string;
  readonly items: readonly TodoItem[];
}

export type NotebookPage = DiaryPage | VocabularyPage | ConceptsPage | TodoPage;

/** Two facing pages; the right one is missing when the page count is odd. */
export type Spread<T = NotebookPage> = readonly [left: T, right: T | undefined];

export const NOTEBOOK_PAGES: readonly NotebookPage[] = [
  {
    kind: 'diary',
    date: '3 December',
    title: 'A walk at sunset',
    lines: [
      'Left the desk early and walked up the hill road.',
      'The light turned the whole valley orange, then pink.',
      'Counted seven cypress trees along the ridge —',
      'they look like brush strokes against the sky.',
      'Note to self: bring the pencil next time.',
    ],
    sketch: 'cypress',
  },
  {
    kind: 'vocabulary',
    title: 'Japanese — words from today',
    entries: [
      { term: '散歩', reading: 'さんぽ', meaning: 'a walk, a stroll' },
      { term: '夕焼け', reading: 'ゆうやけ', meaning: 'sunset glow' },
      { term: '図書館', reading: 'としょかん', meaning: 'library' },
      { term: '鉛筆', reading: 'えんぴつ', meaning: 'pencil' },
      { term: '丘', reading: 'おか', meaning: 'hill' },
      { term: '静か', reading: 'しずか', meaning: 'quiet, calm' },
      { term: '思い出', reading: 'おもいで', meaning: 'a memory' },
    ],
  },
  {
    kind: 'concepts',
    title: 'Memory notes — how to study',
    items: [
      { name: 'Spaced repetition', explanation: 'review just before you would forget; stretch the gaps each time.' },
      { name: 'Active recall', explanation: 'close the book and pull the answer out of your head.' },
      { name: 'Interleaving', explanation: 'mix topics in one session instead of drilling one.' },
      { name: 'Chunking', explanation: 'group small facts into one bigger, meaningful piece.' },
    ],
  },
  {
    kind: 'todo',
    title: 'This week',
    items: [
      { text: 'Review vocabulary cards (15 min a day)', done: true },
      { text: 'Return the books to the library', done: true },
      { text: 'Write one diary page in Japanese', done: false },
      { text: 'Sharpen the pencils', done: true },
      { text: 'Plan the Sunday walk', done: false },
      { text: 'Call grandma', done: false },
    ],
  },
  {
    kind: 'vocabulary',
    title: 'Around the desk',
    entries: [
      { term: '机', reading: 'つくえ', meaning: 'desk' },
      { term: '窓', reading: 'まど', meaning: 'window' },
      { term: '本棚', reading: 'ほんだな', meaning: 'bookshelf' },
      { term: '手帳', reading: 'てちょう', meaning: 'pocket planner' },
      { term: '灯り', reading: 'あかり', meaning: 'lamp light' },
      { term: 'ノート', meaning: 'notebook' },
    ],
  },
  {
    kind: 'diary',
    date: '7 December',
    title: 'Sunday daydream',
    lines: [
      'Rain all morning, so I travelled on paper instead.',
      'Drew the villa from the postcard: ochre walls,',
      'a row of cypresses, the road curling up the hill.',
      'Someday I will sit on that terrace with a notebook',
      'and write nothing but the colour of the sky.',
    ],
  },
];

/** Pairs pages into facing spreads: [p1, p2], [p3, p4], … */
export function toSpreads<T>(pages: readonly T[]): readonly Spread<T>[] {
  const spreads: Spread<T>[] = [];
  for (let i = 0; i < pages.length; i += 2) {
    const left = pages[i];
    if (left === undefined) break;
    spreads.push([left, pages[i + 1]]);
  }
  return spreads;
}
