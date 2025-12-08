import { usePlannerContext } from "@/contexts/PlannerContext";
import { useRef } from "react";
import { eachDayOfInterval, endOfWeek } from "date-fns";
import { monthNames } from "@/translations/hu";
import { calculateWeekNumber } from "@/utils/week";
import WeeklyVerticalView from "./WeeklyVerticalView";
import WeeklyHorizontalView from "./WeeklyHorizontalView";
import { ImageCropping } from "./ImageCropping";
import { getImageAspectRatio } from "@/utils/image";
import { Templates } from "@/contexts/PlannerContext.types";

type WeekPageProps = {
  year: number;
  weekStart: Date;
};

export const WeekPage: React.FC<WeekPageProps> = ({ year, weekStart }) => {
  const { fontColor, size, customFont, template } = usePlannerContext();

  const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
  const weekNumber = calculateWeekNumber(weekStart);

  // Use the month that belongs to the target year, so week 1 of the year
  // shows JANUÁR even if the week starts in December of the previous year.
  const representativeDayForYear =
    days.find((d) => d.getFullYear() === year) ?? weekStart;
  const labelMonthIndex = representativeDayForYear.getMonth();

  const weekLabel = `${monthNames[labelMonthIndex]} ${year} – ${weekNumber}. hét`;

  return (
    <div className="mb-8">
      {/* per-page header + add image button */}
      <div className="flex items-center justify-between px-4 pt-4 print:hidden">
        <span
          className={`text-lg font-semibold ${
            customFont ? "planner-font" : ""
          }`}
          style={{ color: fontColor }}
        >
          {weekLabel}
        </span>
      </div>

      <ImageCropping
        aspect={getImageAspectRatio(size, template)}
        index={weekNumber - 1}
      />

      {/* reuse existing weekly components, hiding their own header */}
      {(template === Templates.WeeklyVertical ||
        template === Templates.WeeklyVertical2Pages) && (
        <WeeklyVerticalView
          daysOverride={days}
          weekNumberOverride={weekNumber}
          monthIndexOverride={labelMonthIndex}
          yearOverride={year}
          hideHeader
        />
      )}

      {template === Templates.WeeklyHorizontal && (
        <WeeklyHorizontalView
          daysOverride={days}
          weekNumberOverride={weekNumber}
          monthIndexOverride={labelMonthIndex}
          yearOverride={year}
          hideHeader
        />
      )}
    </div>
  );
};
