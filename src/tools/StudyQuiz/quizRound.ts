type Item = { id: string; choices: string[]; answer: string };

// Keep an ordered snapshot even as correct retries leave the future miss list.
export type ReviewRound = {
  attemptId?: string;
  ids: string[];
  answers: Record<string, string>;
  returnIndex: number;
  saved?: boolean;
};

export function beginReview(items: Item[], returnIndex: number): ReviewRound {
  return {
    attemptId: globalThis.crypto?.randomUUID?.(),
    ids: items.map(item => item.id),
    answers: {},
    returnIndex
  };
}

export function restoreReview(round: ReviewRound | undefined, items: Map<string, Item>): ReviewRound | null {
  if (!round || !Array.isArray(round.ids) || !round.ids.length ||
      new Set(round.ids).size !== round.ids.length || !round.answers ||
      !Number.isInteger(round.returnIndex) || round.returnIndex < 0) return null;
  const answers: Record<string, string> = {};
  for (const id of round.ids) {
    const item = items.get(id);
    if (!item) return null;
    const value = round.answers[id];
    if (value !== undefined) {
      if (!item.choices.includes(value)) return null;
      answers[id] = value;
    }
  }
  return { ...round, answers, saved: round.saved === true && Object.keys(answers).length === round.ids.length };
}

// Published questions take priority. Never assign a key by choosing the first
// of several incompatible generated answers for an identical prompt.
export function selectDrills<T extends { prompt: string; answer: string }>(
  authored: { prompt: string }[], generated: T[]
): T[] {
  const normalize = (text: string) => text.trim().replace(/\s+/g, ' ').toLowerCase();
  const published = new Set(authored.map(q => normalize(q.prompt)));
  const unique = new Map<string, T | null>();
  for (const item of generated) {
    const key = normalize(item.prompt);
    if (published.has(key)) continue;
    const previous = unique.get(key);
    if (previous === undefined) unique.set(key, item);
    else if (previous && previous.answer !== item.answer) unique.set(key, null);
  }
  return Array.from(unique.values()).filter((item): item is T => item !== null);
}
