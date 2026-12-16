import { questionBank } from '../../data/questionBank';
import { findRelatedLink } from '../../data/dailyQuestion';
import { benchAreaKey } from '../../data/benchAreas';

const words = (text: string) => ' ' + text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';

export function selectCheck(slug: string, title: string, subject: string) {
  const pool = questionBank.filter(q => q.status === 'published' && benchAreaKey[q.area] === subject);
  const direct = pool.filter(q => findRelatedLink(q)?.path === '/visuals/' + slug);
  const matching = direct.length ? direct : pool.filter(q =>
    [q.topic, ...q.tags].some(tag => tag.trim().length >= 3 && words(title).includes(words(tag))));
  const candidates = matching.length ? matching : pool;
  const seed = Array.from(slug).reduce((v,c) => (v * 31 + c.charCodeAt(0)) >>> 0, 0);
  const question = candidates[seed % candidates.length];
  if (!question) return null;
  const offset = (seed >>> 8) % question.choices.length;
  return { ...question, choices: [...question.choices.slice(offset), ...question.choices.slice(0, offset)] };
}
