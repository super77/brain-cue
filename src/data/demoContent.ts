import type {
  Exercise,
  KnowledgePoint,
  Subject,
  WorkspaceStat,
} from '../types';

/**
 * All sample content lives here so the UI never hard-codes copy.
 * It doubles as the offline seed while the Supabase tables are empty.
 */

const TODAY = new Date();

/** ISO date `offset` days from today, used to keep the demo queue fresh. */
function daysFromToday(offset: number): string {
  const date = new Date(TODAY);
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

export const SUBJECTS: Subject[] = [
  {
    id: 'sub-python',
    userId: 'demo-user',
    name: 'Python',
    nameZh: '编程基础',
    summary:
      'Language fundamentals, data structures and the small scripts that keep coming back in interviews.',
    accent: 'var(--bc-blue)',
    createdAt: '2026-12-01T09:00:00.000Z',
    updatedAt: '2026-12-20T09:00:00.000Z',
  },
  {
    id: 'sub-ielts',
    userId: 'demo-user',
    name: 'IELTS',
    nameZh: '雅思长难句',
    summary:
      'Sentence patterns collected from reading passages, drilled until the structure is automatic.',
    accent: 'var(--bc-green)',
    createdAt: '2026-12-02T09:00:00.000Z',
    updatedAt: '2026-12-18T09:00:00.000Z',
  },
  {
    id: 'sub-putonghua',
    userId: 'demo-user',
    name: 'Putonghua',
    nameZh: '普通话水平测试',
    summary:
      'Pronunciation traps, tone pairs and the free-speech topics that decide the final score.',
    accent: 'var(--bc-navy)',
    createdAt: '2026-12-03T09:00:00.000Z',
    updatedAt: '2026-12-19T09:00:00.000Z',
  },
  {
    id: 'sub-civil',
    userId: 'demo-user',
    name: 'Civil Service',
    nameZh: '公务员考试',
    summary:
      'Quantitative reasoning rules and essay material for the written stage of the exam.',
    accent: 'var(--bc-blue-dark)',
    createdAt: '2026-12-04T09:00:00.000Z',
    updatedAt: '2026-12-21T09:00:00.000Z',
  },
];

export const KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'kp-python-mutability',
    userId: 'demo-user',
    subjectId: 'sub-python',
    title: 'Mutable vs immutable defaults',
    content:
      'A list used as a default argument is created once at definition time, so every call shares it. Use None as the sentinel and build the container inside the function.',
    tags: ['functions', 'gotchas'],
    createdAt: '2026-12-05T09:00:00.000Z',
    updatedAt: '2026-12-05T09:00:00.000Z',
  },
  {
    id: 'kp-ielts-noun-clause',
    userId: 'demo-user',
    subjectId: 'sub-ielts',
    title: 'That-clause as subject',
    content:
      '“That the government subsidises public transport has reduced congestion” — the clause occupies the subject slot, so the main verb stays singular.',
    tags: ['grammar', 'writing'],
    createdAt: '2026-12-06T09:00:00.000Z',
    updatedAt: '2026-12-06T09:00:00.000Z',
  },
  {
    id: 'kp-putonghua-tone-pairs',
    userId: 'demo-user',
    subjectId: 'sub-putonghua',
    title: 'Tone pairs: 2nd + 3rd',
    content:
      '阳平接上声时前字保持 35 调，后字只读到 21 调的一半，例如「还是」「茶水」。录音回放对照是最快的纠偏方式。',
    tags: ['tones', 'reading'],
    createdAt: '2026-12-07T09:00:00.000Z',
    updatedAt: '2026-12-07T09:00:00.000Z',
  },
];

export const EXERCISES: Exercise[] = [
  {
    id: 'ex-python-default',
    userId: 'demo-user',
    subjectId: 'sub-python',
    knowledgePointId: 'kp-python-mutability',
    kind: 'code',
    question:
      'What does `def add(item, bucket=[]): bucket.append(item); return bucket` print on the second call?',
    answer:
      'It returns the same shared list, so the first call’s item is still inside — [1, 1] style bug.',
    status: 'review',
    dueAt: daysFromToday(0),
    reviewedCount: 3,
    source: 'manual',
    difficulty: 2,
    createdAt: '2026-12-08T09:00:00.000Z',
    updatedAt: '2026-12-22T09:00:00.000Z',
  },
  {
    id: 'ex-ielts-clause',
    userId: 'demo-user',
    subjectId: 'sub-ielts',
    knowledgePointId: 'kp-ielts-noun-clause',
    kind: 'recite',
    question: 'Paraphrase: “That the council funded night buses cut late-shift absence.”',
    answer:
      'Funding night buses by the council reduced absence on late shifts.',
    status: 'learning',
    dueAt: daysFromToday(1),
    reviewedCount: 1,
    source: 'manual',
    difficulty: 2,
    createdAt: '2026-12-09T09:00:00.000Z',
    updatedAt: '2026-12-23T09:00:00.000Z',
  },
  {
    id: 'ex-putonghua-tone',
    userId: 'demo-user',
    subjectId: 'sub-putonghua',
    knowledgePointId: 'kp-putonghua-tone-pairs',
    kind: 'recite',
    question: '读准「还是」「茶水」「了解」，并指出前字的调值。',
    answer: '前字均为阳平 35 调，后字上声读半上 21 调。',
    status: 'new',
    dueAt: daysFromToday(0),
    reviewedCount: 0,
    source: 'manual',
    difficulty: 2,
    createdAt: '2026-12-10T09:00:00.000Z',
    updatedAt: '2026-12-10T09:00:00.000Z',
  },
  {
    id: 'ex-civil-ratio',
    userId: 'demo-user',
    subjectId: 'sub-civil',
    knowledgePointId: null,
    kind: 'single-choice',
    question:
      '甲、乙两地相距 240 公里，两车相向而行，速度比 3:5，2 小时后相遇，慢车时速是多少？',
    answer: '45 公里/小时。',
    status: 'review',
    dueAt: daysFromToday(2),
    reviewedCount: 2,
    source: 'manual',
    difficulty: 2,
    createdAt: '2026-12-11T09:00:00.000Z',
    updatedAt: '2026-12-21T09:00:00.000Z',
  },
  {
    id: 'ex-python-comprehension',
    userId: 'demo-user',
    subjectId: 'sub-python',
    knowledgePointId: null,
    kind: 'cloze',
    question: 'Fill in: `[x * 2 for x in range(3) if x ____ 0]` keeps only even results.',
    answer: '!=',
    status: 'mastered',
    dueAt: daysFromToday(-4),
    reviewedCount: 6,
    source: 'manual',
    difficulty: 2,
    createdAt: '2026-12-12T09:00:00.000Z',
    updatedAt: '2026-12-24T09:00:00.000Z',
  },
];

/** Headline figures for the statistics band. */
export const WORKSPACE_STATS: WorkspaceStat[] = [
  { value: '04', label: 'Subjects in progress' },
  { value: '128', label: 'Knowledge points filed' },
  { value: '316', label: 'Exercises in the bank' },
  { value: '82%', label: 'Recall rate this month' },
];
