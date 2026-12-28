/**
 * Editor state for one knowledge point.
 *
 * Tags stay a single comma-separated string so the input keeps the text the
 * user typed; parsing happens once, on save.
 */
export interface KnowledgeDraft {
  subjectId: string;
  title: string;
  content: string;
  /** Where the note came from; kept as typed, empty is fine. */
  source: string;
  tagsText: string;
}

export const EMPTY_DRAFT: KnowledgeDraft = {
  subjectId: '',
  title: '',
  content: '',
  source: '',
  tagsText: '',
};

/** Turns "python, 基础，测试" into trimmed tags, dropping empty parts. */
export function parseTags(text: string): string[] {
  return text
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
}
