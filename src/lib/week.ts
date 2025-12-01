export const calculateWeekNumber = (date: Date): number => {
  const startDate = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor(
    (date.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000)
  );
  const weekNumber = Math.ceil((days + startDate.getDay() + 1) / 7);
  return weekNumber === 53 ? 1 : weekNumber;
};
