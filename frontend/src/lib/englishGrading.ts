function normalize(value: string): string {
  return value.toLowerCase().trim().replace(/\s+/g, ' ');
}

function matchesMeaning(user: string, meaning: string): boolean {
  const parts = meaning.split(/[;,/]/).map((part) => part.trim()).filter(Boolean);
  if (parts.includes(user)) return true;

  return parts.some((part) => {
    const partWords = part.split(/\s+/).filter((word) => word.length > 2);
    const userWords = user.split(/\s+/);
    return partWords.length > 0 && partWords.every((word) => userWords.some((answerWord) => answerWord === word || answerWord.includes(word)));
  });
}

export function isEnglishAnswerAcceptable(userAnswer: string, correctAnswer: string): boolean {
  const user = normalize(userAnswer);
  const correct = normalize(correctAnswer);
  if (!user) return false;
  if (user === correct || matchesMeaning(user, correct)) return true;

  // A parenthetical note gives extra context; the main meaning is sufficient.
  const withoutNotes = normalize(correctAnswer.replace(/\([^()]*\)/g, ' '));
  if (withoutNotes !== correct && !!withoutNotes && (user === withoutNotes || matchesMeaning(user, withoutNotes))) return true;

  // Parentheses can also contain the entire definition. Accept that meaning
  // without requiring the punctuation around it.
  const withNotesUnwrapped = normalize(correctAnswer.replace(/\(([^()]*)\)/g, '$1'));
  return withNotesUnwrapped !== correct && !!withNotesUnwrapped
    && (user === withNotesUnwrapped || matchesMeaning(user, withNotesUnwrapped));
}
