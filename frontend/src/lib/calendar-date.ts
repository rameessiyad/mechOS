// Calendar arithmetic is done on YYYY-MM-DD strings in UTC, so no time zone can shift a day.
const parse = (date: string) => new Date(`${date}T00:00:00Z`);
const format = (date: Date) => date.toISOString().slice(0, 10);

export const addDays = (date: string, days: number) => {
  const next = parse(date);
  next.setUTCDate(next.getUTCDate() + days);
  return format(next);
};

/** Returns the first day of the resulting month. */
export const addMonths = (date: string, months: number) => {
  const next = parse(`${date.slice(0, 7)}-01`);
  next.setUTCMonth(next.getUTCMonth() + months);
  return format(next);
};

/** Weeks start on Monday. */
export const startOfWeek = (date: string) => addDays(date, -((parse(date).getUTCDay() + 6) % 7));

/** The six weeks that show the whole month containing `date`. */
export const monthGrid = (date: string) => {
  const from = startOfWeek(`${date.slice(0, 7)}-01`);
  return Array.from({ length: 42 }, (_, index) => addDays(from, index));
};

export const localToday = () => new Intl.DateTimeFormat('en-CA').format(new Date());
