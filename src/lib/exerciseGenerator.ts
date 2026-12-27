import type { ExerciseKind, KnowledgePoint } from '../types';

/**
 * A drill derived from one knowledge point.
 * `rule` records which branch produced it, so the preview can explain itself.
 */
export interface GeneratedExercise {
  kind: ExerciseKind;
  question: string;
  answer: string;
  difficulty: number;
  rule: 'recall' | 'cloze' | 'choice';
}

export interface GenerateOptions {
  /**
   * Tags belonging to the user's other notes. Used as the wrong options of a
   * choice item, so one note's drills still look like drills from a set.
   */
  otherTags?: string[];
  /** Upper bound on how many items come back. */
  limit?: number;
}

/** Words too common to make a useful blank. Lowercase comparison. */
const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'then', 'than', 'into',
  'when', 'what', 'which', 'while', 'have', 'has', 'had', 'are', 'was', 'were',
  'will', 'would', 'can', 'could', 'should', 'must', 'not', 'but', 'you', 'your',
  'its', 'their', 'them', 'they', 'there', 'here', 'also', 'only', 'very', 'all',
  'any', 'each', 'every', 'some', 'more', 'most', 'such', 'because', 'before',
  'after', 'about', 'between', 'over', 'under', 'once', 'used', 'use', 'using',
  '的', '了', '和', '是', '在', '也', '就', '都', '而', '与', '一个', '我们',
  '这个', '那个', '可以', '所以', '因为', '但是', '如果', '例如',
]);

const MAX_ITEMS = 5;
const MIN_LATIN_LENGTH = 3;
/** 中文词两个字就是词，不能用拼音语言的最短长度去卡。 */
const MIN_CJK_LENGTH = 2;

/** A term worth blanking, plus how strongly it reads as the taught concept. */
interface Candidate {
  term: string;
  weight: number;
}

function hasCjk(text: string): boolean {
  return /[\u4e00-\u9fff]/.test(text);
}

/** Collapses whitespace so generated questions do not inherit stray indents. */
function normalize(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** Splits on sentence ends, keeping Chinese and English punctuation. */
function splitSentences(text: string): string[] {
  return normalize(text)
    .split(/(?<=[.!?。！？；;])\s*/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

/** The sentence that contains `term`, so a blank stays readable. */
function sentenceWith(text: string, term: string): string {
  const sentences = splitSentences(text);
  const hit = sentences.find((sentence) => sentence.includes(term));
  return hit ?? normalize(text);
}

/** Replaces every occurrence of `term` with a blank of the same width. */
function blankOut(sentence: string, term: string): string {
  return sentence.split(term).join('____');
}

/**
 * Terms worth testing, each with a weight.
 *
 * Quoted phrases score highest because quotes almost always wrap the concept a
 * note was written to teach; a tag that appears in the body comes next; bare
 * identifiers and numbers are the fallback when a note has neither.
 */
function collectTerms(text: string, tags: string[]): Candidate[] {
  const found = new Map<string, number>();

  const add = (term: string, weight: number) => {
    if (term.trim() === '') {
      return;
    }
    found.set(term, Math.max(found.get(term) ?? 0, weight));
  };

  // 「还是」 / “sentinel” — quotes wrap the exact term being taught.
  for (const match of text.matchAll(/[「“"]([^」”"]{2,14})[」”"]/g)) {
    add(match[1], 4);
  }

  for (const match of text.matchAll(/[A-Za-z_][A-Za-z0-9_.]{2,}/g)) {
    if (!STOPWORDS.has(match[0].toLowerCase())) {
      add(match[0], 0.6);
    }
  }

  for (const match of text.matchAll(/\d+(?:\.\d+)?%?/g)) {
    add(match[0], 0.2);
  }

  for (const tag of tags) {
    if (text.toLowerCase().includes(tag.toLowerCase())) {
      add(tag, 3);
    }
  }

  return [...found.entries()]
    .map(([term, weight]) => ({ term, weight }))
    .filter(({ term }) => {
      const minimum = hasCjk(term) ? MIN_CJK_LENGTH : MIN_LATIN_LENGTH;
      return term.length >= minimum;
    });
}

/** Terms that also appear in the title or the tags are the taught ones. */
function scoreTerm(
  term: string,
  point: KnowledgePoint,
  weight: number,
): number {
  const lower = term.toLowerCase();
  let score = weight;
  if (point.title.toLowerCase().includes(lower)) {
    score += 3;
  }
  if (point.tags.some((tag) => tag.toLowerCase().includes(lower))) {
    score += 2;
  }
  score += Math.min(term.length, 10) / 10;
  return score;
}

/** Puts the right answer somewhere other than always-first. */
function placeCorrect(options: string[], correct: string): string[] {
  const slot = correct.length % options.length;
  const rest = options.filter((option) => option !== correct);
  return [...rest.slice(0, slot), correct, ...rest.slice(slot)];
}

function buildRecall(point: KnowledgePoint): GeneratedExercise | null {
  const title = normalize(point.title);
  const content = normalize(point.content);

  if (title === '' || content === '') {
    return null;
  }

  return {
    kind: 'recite',
    question: `不看笔记，复述「${title}」的要点。`,
    answer: content,
    difficulty: 1,
    rule: 'recall',
  };
}

function buildClozes(
  point: KnowledgePoint,
  wanted: number,
): GeneratedExercise[] {
  const content = normalize(point.content);
  if (content === '') {
    return [];
  }

  const ranked = collectTerms(content, point.tags)
    .map(({ term, weight }) => ({ term, score: scoreTerm(term, point, weight) }))
    .sort((a, b) => b.score - a.score);

  const used = new Set<string>();
  const items: GeneratedExercise[] = [];

  for (const { term } of ranked) {
    if (items.length >= wanted) {
      break;
    }
    if (used.has(term)) {
      continue;
    }

    const sentence = sentenceWith(content, term);
    if (!sentence.includes(term)) {
      continue;
    }

    used.add(term);
    items.push({
      kind: 'cloze',
      question: `补全空白：${blankOut(sentence, term)}`,
      answer: term,
      difficulty: 2,
      rule: 'cloze',
    });
  }

  return items;
}

function buildChoice(
  point: KnowledgePoint,
  otherTags: string[],
): GeneratedExercise | null {
  const correct = point.tags.find((tag) => tag.trim().length > 0);
  if (!correct) {
    return null;
  }

  const distractors = otherTags
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0 && tag !== correct);

  const unique = [...new Set(distractors)].slice(0, 2);
  if (unique.length < 2) {
    return null;
  }

  const options = placeCorrect([correct, ...unique], correct);
  const letters = ['A', 'B', 'C', 'D'];
  const lines = options.map(
    (option, index) => `${letters[index]}. ${option}`,
  );
  const answerIndex = options.indexOf(correct);

  return {
    kind: 'single-choice',
    question: `「${normalize(point.title)}」最该归入下面哪个标签？\n${lines.join('\n')}`,
    answer: `${letters[answerIndex]}. ${correct}`,
    difficulty: 1,
    rule: 'choice',
  };
}

/**
 * Derives a small drill set from one note, without any model call.
 *
 * The rules are deliberately boring: recall the note, fill the blanks, and pick
 * the tag. They run instantly, cost nothing, and fail loudly in review if the
 * note itself is thin — which is exactly the feedback a note wants.
 */
export function generateExercises(
  point: KnowledgePoint,
  options: GenerateOptions = {},
): GeneratedExercise[] {
  const limit = options.limit ?? MAX_ITEMS;
  const recall = buildRecall(point);
  const clozes = buildClozes(point, 2);
  const choice = buildChoice(point, options.otherTags ?? []);

  const items = [recall, ...clozes, choice].filter(
    (item): item is GeneratedExercise => item !== null,
  );

  return items.slice(0, limit);
}
