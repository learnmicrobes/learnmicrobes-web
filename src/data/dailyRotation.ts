/**
 * The calendar half of the question of the day: which date it is, and which
 * subject that date belongs to.
 *
 * Split out from dailyQuestion.ts so the app shell can name today's subject
 * without importing the question bank. The bank is 530KB of source and lives in
 * a lazy chunk; pulling it into the shell to print one word on the home page
 * would hand back the code split (see [[bundle-size]] in the project notes).
 *
 * Nothing here is scheduled or stored. Everything is derived from the date, so
 * the site is right whether or not anyone posts that day.
 */

export const getLocalDateStamp = (date: Date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getDateDayNumber = (dateStamp: string) => {
  const [year, month, day] = dateStamp.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
};

/** True only for a real calendar date: "2026-02-31" round-trips to March and fails. */
export const isValidDateStamp = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

export const shiftDateStamp = (dateStamp: string, days: number) => {
  const ms = (getDateDayNumber(dateStamp) + days) * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
};

/** Today first, then back. Used for the short archive strip. */
export const getRecentDateStamps = (dateStamp: string, count: number) =>
  Array.from({ length: count }, (_, index) => shiftDateStamp(dateStamp, -index));

export const formatDateStamp = (dateStamp: string) => {
  const [year, month, day] = dateStamp.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
};

export const formatShortDateStamp = (dateStamp: string) => {
  const [year, month, day] = dateStamp.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric'
  });
};

export type PoolKey =
  | 'bacteriology'
  | 'parasitology'
  | 'mycology'
  | 'virology'
  | 'mycobacteriology'
  | 'procedures';

export const poolLabels: Record<PoolKey, string> = {
  bacteriology: 'Bacteriology',
  parasitology: 'Parasitology',
  mycology: 'Mycology',
  virology: 'Virology',
  mycobacteriology: 'Mycobacteriology',
  procedures: 'Bench procedures'
};

/**
 * Twenty-day rotation, so a week of posts does not read as all enterics.
 *
 * Slots are shared out in proportion to how many published questions each pool
 * actually holds (bacteriology 202, parasitology 87, mycology 72,
 * mycobacteriology 38, virology 37, procedures 24). That matters: a pool given
 * more slots than it can fill is the one that wraps first, and the whole feature
 * rests on not repeating. Proportional slots put every pool past a year —
 * virology is the tightest at roughly 370 days.
 *
 * A shorter, tidier cycle was tried first and wrapped at 241 days, because
 * procedures is the smallest pool and had the same one-in-ten slot as pools
 * eight times its size. If the bank grows unevenly, re-check the weighting here.
 *
 * No pool sits next to itself, so two days running never share a subject.
 */
export const AREA_CYCLE: PoolKey[] = [
  'bacteriology', 'parasitology', 'bacteriology', 'mycology', 'virology',
  'bacteriology', 'mycobacteriology', 'parasitology', 'bacteriology', 'mycology',
  'bacteriology', 'parasitology', 'bacteriology', 'virology', 'mycology',
  'bacteriology', 'mycobacteriology', 'parasitology', 'bacteriology', 'procedures'
];

/**
 * Which subject a date belongs to, and how many times that subject has come up
 * since the epoch — the second number is what walks each pool through its own
 * shuffled order one question at a time.
 */
export const getDailyRotation = (dateStamp: string) => {
  const dayNumber = getDateDayNumber(dateStamp);
  const cycleLength = AREA_CYCLE.length;
  const position = ((dayNumber % cycleLength) + cycleLength) % cycleLength;
  const pool = AREA_CYCLE[position];

  const completedCycles = Math.floor(dayNumber / cycleLength);
  const perCycle = AREA_CYCLE.filter((key) => key === pool).length;
  const withinCycle = AREA_CYCLE.slice(0, position).filter((key) => key === pool).length;

  return {
    pool,
    poolLabel: poolLabels[pool],
    occurrence: completedCycles * perCycle + withinCycle
  };
};
