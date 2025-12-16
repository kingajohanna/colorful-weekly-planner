import React, { useRef, useEffect } from "react";
import { usePlannerContext } from "@/contexts/PlannerContext";
import { format, isSameMonth, startOfMonth } from "date-fns";
import { monthNames, weekdays } from "@/translations/hu";
import {
  ImagePrinting,
  Sizes,
  Templates,
} from "@/contexts/PlannerContext.types";
import { getEmojiImageUrl } from "@/utils/emoji";

type WeeklyVerticalViewProps = {
  daysOverride?: Date[];
  weekNumberOverride?: number;
  monthIndexOverride?: number;
  yearOverride?: number;
  hideHeader?: boolean;
};

const WeeklyVerticalView: React.FC<WeeklyVerticalViewProps> = ({
  daysOverride,
  weekNumberOverride,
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
    weekNumber,
    daysInSelectedWeek,
    imagePrinting,
    template,
    holidays,
    holidayColor,
    extraWorkDayColor,
  } = usePlannerContext();
  const textareaRefs = useRef<(HTMLTextAreaElement | null)[]>([]);

  const monthIndex = monthIndexOverride ?? currentMonth;
  const year = yearOverride ?? currentYear;
  const effectiveWeekNumber = weekNumberOverride ?? weekNumber;
  const days = (daysOverride ?? daysInSelectedWeek) || [];

  // Get the current month's start date for isSameMonth check
  const monthStart = startOfMonth(new Date(year, monthIndex));

  console.log(year);
  console.log(monthIndex);
  console.log(monthStart);

  // Initialize textarea refs for the current week
  useEffect(() => {
    textareaRefs.current = textareaRefs.current.slice(0, monthNames.length);
  }, [daysInSelectedWeek]);

  const getGridHeight = () => {
    if (template === Templates.WeeklyVertical2Pages) {
      if (size === Sizes.A3) {
        return 330;
      } else {
        return 225;
      }
    } else if (size === Sizes.A3) {
      return 145;
    } else if (imagePrinting === ImagePrinting.PlaceholderFor10x15) {
      return 132;
    } else if (imagePrinting === ImagePrinting.PlaceholderFor11x17) {
      return 122;
    } else {
      return 95;
    }
  };

  return (
    <div
      className={`flex flex-col ${customFont ? "planner-font" : ""} `}
      style={{ backgroundColor }}
    >
      {/* Weekly planner grid */}
      <div className="rounded-lgflex flex-col pt-4">
        {!hideHeader && (
          <div
            className={`flex flex-col items-center justify-between mt-2 rounded-lg `}
            style={{ backgroundColor, color: fontColor }}
          >
            <div
              className={`${
                size === Sizes.A3 ? "text-2xl" : "text-3xl"
              } font-bold tracking-tighter ${customFont ? "planner-font" : ""}`}
            >
              {!isSameMonth(days[0], monthStart) &&
                `${monthNames[monthIndex === 0 ? 11 : monthIndex - 1]} / `}
              {monthNames[monthIndex]}

              {!isSameMonth(days[6], monthStart) &&
                ` / ${monthNames[monthIndex === 11 ? 0 : monthIndex + 1]}`}
            </div>
            <div
              className={`${size === Sizes.A3 ? "text-xl" : "text-2xl"}mt-2 ${
                customFont ? "planner-font" : ""
              }`}
            >
              {effectiveWeekNumber || 0}. HÉT
            </div>
          </div>
        )}

        <div className="grid grid-rows-4 gap-2 p-4 grid-flow-col">
          {/* Days of the week */}
          {days.map((day, index) => {
            const dayNumber = format(day, "d");
            const key = format(day, "yyyy-MM-dd");
            const holiday = holidays?.find((h) => h.date === key);
            const emojiUrl = holiday?.emoji && getEmojiImageUrl(holiday.emoji);

            return (
              <div
                key={index}
                className={`flex flex-col  rounded-lg border border-gray-200 overflow-hidden `}
                style={{
                  height: getGridHeight(),
                  backgroundColor: containerColor,
                  borderColor: dayBoxBorderColor,
                }}
              >
                <div
                  className="flex justify-between items-center p-2 "
                  style={{
                    backgroundColor: holiday
                      ? holiday.isExtraWorkDay
                        ? extraWorkDayColor
                        : holidayColor
                      : containerColor,
                  }}
                >
                  <span
                    className={`text-m font-bold flex items-center ${
                      customFont ? "planner-font" : ""
                    }`}
                    style={{ color: dayBoxFontColor }}
                  >
                    {weekdays[index]}
                    {emojiUrl && (
                      <img
                        src={emojiUrl}
                        alt={holiday?.emoji}
                        className="ml-1 h-4 w-4 inline-block align-middle"
                      />
                    )}
                  </span>

                  <div
                    className="border w-6 h-6 flex items-center justify-center rounded"
                    style={{ borderColor: dayBoxFontColor }}
                  >
                    <span
                      className={`text-sm ${customFont ? "planner-font" : ""}`}
                      style={{ color: dayBoxFontColor }}
                    >
                      {dayNumber}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
          <div
            className="flex flex-col rounded-lg border border-gray-200 overflow-hidden"
            style={{
              backgroundColor: containerColor,
              borderColor: dayBoxBorderColor,
            }}
          >
            <div className="p-2 ">
              <span
                className={`text-m font-bold ${
                  customFont ? "planner-font" : ""
                }`}
                style={{ color: dayBoxFontColor }}
              >
                JEGYZETEK:
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyVerticalView;
