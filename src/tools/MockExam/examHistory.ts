import { supabase } from '../../lib/supabaseClient';
import type { ExamState } from './examSession';
import type { MockSummary } from './mockExamEngine';

// Reuse the server-claimed attempt UUID as the history primary key. A lost
// acknowledgement can be retried without creating another leaderboard entry.
export async function recordResult(userId: string, exam: ExamState, score: MockSummary) {
  if (!supabase || exam.finishedAt === null || exam.status !== 'finished') return false;
  const row = {
    id: exam.attemptId,
    user_id: userId,
    quiz_name: 'Mock Exam',
    category: 'Mock exam (' + score.total + ' questions)',
    difficulty: 'Adaptive',
    question_count: score.total,
    correct_count: score.correct,
    missed_count: score.total - score.correct,
    score_percent: score.percent,
    weak_areas: score.weakAreas,
    completed_at: new Date(exam.finishedAt).toISOString()
  };
  const { data, error } = await supabase.from('quiz_attempts').insert(row).select('id').single();
  if (!error) return data?.id === row.id;
  if (error.code !== '23505') return false;

  const existing = await supabase.from('quiz_attempts')
    .select('id, quiz_name, question_count, correct_count, missed_count, score_percent, completed_at')
    .eq('user_id', userId).eq('id', row.id).single();
  const saved = existing.data;
  return !existing.error && saved?.id === row.id && saved.quiz_name === row.quiz_name &&
    saved.correct_count === row.correct_count && saved.missed_count === row.missed_count &&
    saved.question_count === row.question_count && saved.score_percent === row.score_percent &&
    Date.parse(saved.completed_at) === exam.finishedAt;
}
