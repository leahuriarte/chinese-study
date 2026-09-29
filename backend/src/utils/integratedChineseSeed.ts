import type { VocabItem } from '../data/integratedChineseVocab.js';

const IC_LESSON_TAG_PATTERN = /^IC\d+-L\d+$/;
const IC_SEED_KEY_PATTERN = /^(.+)\|(IC\d+-L\d+)$/;

export interface TextbookCardIdentity {
  hanzi: string;
  tags: string[];
  textbookPart?: number | null;
  lessonNumber?: number | null;
}

export function getIntegratedChineseLessonTag(
  tags: string[],
  textbookPart?: number | null,
  lessonNumber?: number | null,
): string | null {
  const tag = tags.find(candidate => IC_LESSON_TAG_PATTERN.test(candidate));
  if (tag) return tag;

  if (textbookPart && lessonNumber) {
    return `IC${textbookPart}-L${lessonNumber}`;
  }

  return null;
}

export function getIntegratedChineseSeedKey(card: TextbookCardIdentity): string | null {
  const lessonTag = getIntegratedChineseLessonTag(
    card.tags,
    card.textbookPart,
    card.lessonNumber,
  );

  return lessonTag ? `${card.hanzi}|${lessonTag}` : null;
}

/**
 * Converts old deletion markers (which stored only Hanzi) to lesson-specific keys.
 *
 * The old format could hide every occurrence of a word in later textbooks. When a
 * Hanzi appears in more than one lesson, the absent occurrence is the best match
 * for the card the user deleted. If several occurrences are absent (for example,
 * because a later volume had not been seeded yet), the earliest one is the only
 * occurrence that could have produced the legacy marker.
 */
export function resolveDeletedVocabKeys(
  deletedVocab: string[],
  existingSeedKeys: ReadonlySet<string>,
  vocabulary: readonly VocabItem[],
): string[] {
  const seedKeysByHanzi = new Map<string, string[]>();

  for (const item of vocabulary) {
    const seedKey = getIntegratedChineseSeedKey(item);
    if (!seedKey) continue;

    const keys = seedKeysByHanzi.get(item.hanzi) ?? [];
    if (!keys.includes(seedKey)) keys.push(seedKey);
    seedKeysByHanzi.set(item.hanzi, keys);
  }

  const resolved = new Set<string>();

  for (const marker of deletedVocab) {
    if (IC_SEED_KEY_PATTERN.test(marker)) {
      resolved.add(marker);
      continue;
    }

    const candidates = seedKeysByHanzi.get(marker);
    if (!candidates?.length) {
      // Preserve unknown legacy values instead of silently discarding user data.
      resolved.add(marker);
      continue;
    }

    const missingCandidate = candidates.find(key => !existingSeedKeys.has(key));
    resolved.add(missingCandidate ?? candidates[0]);
  }

  return [...resolved];
}
