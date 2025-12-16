import React from "react";
import { usePlannerContext } from "@/contexts/PlannerContext";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfWeek,
  endOfWeek,
  isSameMonth,
} from "date-fns";
import { monthNames, weekdays } from "@/translations/hu";
import { ImagePrinting, Sizes } from "@/contexts/PlannerContext.types";
import { getEmojiImageUrl } from "@/utils/emoji";

type MonthlyPlannerProps = {
  monthIndexOverride?: number;
  yearOverride?: number;
  hideHeader?: boolean;
};

const MonthlyPlanner: React.FC<MonthlyPlannerProps> = ({
  monthIndexOverride,
  yearOverride,
  hideHeader,
}) => {
  const {
    currentMonth,
    currentYear,
    backgroundColor,
    fontColor,
    dayBoxFontColor,
    dayBoxBorderColor,
    containerColor,
    size,
    customFont,
    imagePrinting,
    holidays,
    holidayColor,
  } = usePlannerContext();

  const monthIndex = monthIndexOverride ?? currentMonth;
  const year = yearOverride ?? currentYear;

  // Get the current month's start and end dates
  const monthStart = startOfMonth(new Date(year, monthIndex));

  // Get the start of the first week (including days from previous month if needed)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  // Get the end of the last week (including days from next month if needed)
  const calendarEnd = endOfWeek(endOfMonth(monthStart), { weekStartsOn: 1 });

  // Get all days to display in the calendar
  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  // Create array of weeks
  const weeks: Date[][] = [];
  let week: Date[] = [];

  calendarDays.forEach((day) => {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  });

  const getHolidayForDay = (day: Date) => {
    if (!holidays) return undefined;
    const key = format(day, "yyyy-MM-dd");
    return holidays.find((h) => h.date === key);
  };

  const getGridHeight = () => {
    if (size === Sizes.A3) {
      if (imagePrinting === ImagePrinting.PlaceholderFor10x15) {
        return 650;
      } else if (imagePrinting === ImagePrinting.PlaceholderFor11x17) {
        return 610;
      } else {
        return 610;
      }
    } else {
      if (imagePrinting === ImagePrinting.PlaceholderFor10x15) {
        return 555;
      } else if (imagePrinting === ImagePrinting.PlaceholderFor11x17) {
        return 517;
      } else {
        return 402;
      }
    }
  };

  const renderNotes = () => {
    if (imagePrinting === ImagePrinting.PrintWithImages || size === Sizes.A4) {
      return null;
    } else {
      return (
        <div
          className="flex flex-col rounded-lg border border-gray-200 overflow-hidden h-[350px] mt-2"
          style={{
            backgroundColor: containerColor,
            borderColor: dayBoxBorderColor,
          }}
        >
          <div className="p-2">
            <span
              className={`text-m font-bold ${customFont ? "planner-font" : ""}`}
              style={{ color: dayBoxFontColor }}
            >
              JEGYZETEK:
            </span>
          </div>
        </div>
      );
    }
  };

  return (
    <div
      className={`flex flex-col ${customFont ? "planner-font" : ""}`}
      style={{ backgroundColor }}
    >
      <div className="p-4">
        {!hideHeader && (
          <div
            className={`text-center text-xl font-bold mb-4 ${
              customFont ? "planner-font" : ""
            }`}
            style={{ color: fontColor }}
          >
            {monthNames[monthIndex]} {year}
          </div>
        )}

        {/* Monthly calendar grid */}
        <div
          className="rounded-lg overflow-hidden border border-gray-200"
          style={{
            backgroundColor: containerColor,
            borderColor: dayBoxBorderColor,
          }}
        >
          {/* Weekday headers */}
          <div className="grid grid-cols-7 ">
            {weekdays.map((day, index) => (
              <div
                key={index}
                className={`p-2 text-center ${
                  customFont ? "planner-font" : ""
                }`}
                style={{ color: dayBoxFontColor, fontSize: "0.9rem" }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7">
            {weeks.map((week, weekIndex) =>
              week.map((day, dayIndex) => {
                const holiday = getHolidayForDay(day);
                const emojiUrl =
                  holiday?.emoji && getEmojiImageUrl(holiday.emoji);

                return (
                  <div
                    key={`${weekIndex}-${dayIndex}`}
                    className={`border border-gray-200 p-1 pl-2 ${
                      !isSameMonth(day, monthStart) ? "opacity-50" : ""
                    }`}
                    style={{
                      height: getGridHeight() / weeks.length,
                      borderColor: dayBoxBorderColor,
                      backgroundColor: holiday ? holidayColor : containerColor,
                    }}
                  >
                    <div className="flex justify-between items-center">
                      <span
                        className={customFont ? "planner-font" : ""}
                        style={{
                          color: dayBoxFontColor,
                          fontSize: size === Sizes.A3 ? "1rem" : "0.8rem",
                        }}
                      >
                        {format(day, "d")}
                      </span>
                      {emojiUrl && (
                        <img
                          src={emojiUrl}
                          alt={holiday?.emoji}
                          className="ml-1 h-4 w-4 inline-block align-middle"
                        />
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {renderNotes()}
      </div>
    </div>
  );
};

export default MonthlyPlanner;
