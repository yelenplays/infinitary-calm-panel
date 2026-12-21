// Calendar counts for the week's finished focus blocks.

/** Blocks per day, Monday to Sunday, of the local week that holds `now`. */
export function weekCounts(blocks: number[], now: number): { days: number[]; today: number } {
  const date = new Date(now);
  const today = (date.getDay() + 6) % 7;
  // Calendar days, not 24 hour steps, so a clock change keeps each block on its own day.
  const midnight = (day: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() - today + day).getTime();
  const days = Array.from({ length: 7 }, (_, day) => blocks.filter((end) => end >= midnight(day) && end < midnight(day + 1)).length);
  return { days, today };
}
