import type { Subject } from '../../types';

/**
 * Editor state for one subject.
 *
 * `id === null` means the form is creating a new row; anything else is editing
 * that row. The form never writes on its own: nothing leaves the page until
 * the user presses save.
 */
export interface SubjectDraft {
  id: string | null;
  name: string;
  nameZh: string;
  summary: string;
  accent: string;
  /** `YYYY-MM-DD` from the date input; an empty string means "not decided". */
  examDate: string;
}

/**
 * The five accents a subject can carry. Kept to a fixed set so every card on
 * the overview draws its accent bar from the same palette.
 */
export const ACCENT_OPTIONS: { value: string; label: string }[] = [
  { value: '#0473ea', label: '银行蓝' },
  { value: '#00263e', label: '深海军蓝' },
  { value: '#12b76a', label: '绿色' },
  { value: '#b4530a', label: '赭石' },
  { value: '#6941c6', label: '紫色' },
];

export const EMPTY_SUBJECT_DRAFT: SubjectDraft = {
  id: null,
  name: '',
  nameZh: '',
  summary: '',
  accent: ACCENT_OPTIONS[0].value,
  examDate: '',
};

export function draftFromSubject(subject: Subject): SubjectDraft {
  return {
    id: subject.id,
    name: subject.name,
    nameZh: subject.nameZh,
    summary: subject.summary,
    accent: subject.accent,
    examDate: subject.examDate ?? '',
  };
}

/** The reason the draft cannot be saved, or null when it can. */
export function validateSubjectDraft(draft: SubjectDraft): string | null {
  if (draft.name.trim() === '') {
    return '英文名不能为空，它显示在学科卡片的标题上。';
  }

  if (draft.name.trim().length > 40) {
    return '英文名最多 40 个字符。';
  }

  if (draft.nameZh.trim().length > 40) {
    return '中文名最多 40 个字符。';
  }

  return null;
}
