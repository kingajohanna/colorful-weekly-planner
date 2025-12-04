import { usePlannerContext } from "@/contexts/PlannerContext";
import { eachWeekOfInterval, endOfYear, startOfYear } from "date-fns";
import { MonthPage } from "./MonthPage";
import { WeekPage } from "./WeekPage";

type FullYearMonthlyPrintViewProps = {
  year: number;
};

export const FullYearMonthlyPrintView: React.FC<
  FullYearMonthlyPrintViewProps
> = ({ year }) => {
  const { backgroundColor, customFont } = usePlannerContext();

  return (
    <div
      className={`flex flex-col ${customFont ? "planner-font" : ""}`}
      style={{ backgroundColor }}
    >
      {Array.from({ length: 12 }).map((_, monthIndex) => (
        <MonthPage key={monthIndex} year={year} monthIndex={monthIndex} />
      ))}
    </div>
  );
};

type FullYearWeeklyPrintViewProps = {
  year: number;
};

export const FullYearWeeklyPrintView: React.FC<
  FullYearWeeklyPrintViewProps
> = ({ year }) => {
  const { backgroundColor, customFont } = usePlannerContext();

  const yearStart = startOfYear(new Date(year, 0, 1));
  const yearEnd = endOfYear(yearStart);
  const weeks = eachWeekOfInterval(
    { start: yearStart, end: yearEnd },
    { weekStartsOn: 1 }
  );

  return (
    <div
      className={`flex flex-col ${customFont ? "planner-font" : ""}`}
      style={{ backgroundColor }}
    >
      {weeks.map((weekStart) => (
        <WeekPage
          key={weekStart.toISOString()}
          year={year}
          weekStart={weekStart}
        />
      ))}
    </div>
  );
};
