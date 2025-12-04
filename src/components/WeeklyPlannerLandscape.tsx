import React, { useState, useRef, useEffect } from "react";
import { usePlannerContext } from "@/contexts/PlannerContext";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachWeekOfInterval,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  getWeek,
  isSameMonth,
} from "date-fns";
import { Button } from "@/components/ui/button";
import { ImageCropping } from "./ImageCropping";
import { calculateWeekNumber } from "@/lib/week";
import { getImageAspectRatio } from "@/lib/imageUtils";

const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const weekdayTranslations: Record<string, string> = {
  Monday: "HÉTFŐ",
  Tuesday: "KEDD",
  Wednesday: "SZERDA",
  Thursday: "CSÜTÖRTÖK",
  Friday: "PÉNTEK",
  Saturday: "SZOMBAT",
  Sunday: "VASÁRNAP",
};

const monthTranslations = [
  "JANUÁR",
  "FEBRUÁR",
  "MÁRCIUS",
  "ÁPRILIS",
  "MÁJUS",
  "JÚNIUS",
  "JÚLIUS",
  "AUGUSZTUS",
  "SZEPTEMBER",
  "OKTÓBER",
  "NOVEMBER",
  "DECEMBER",
];

const WeeklyPlanner: React.FC = () => {
  const {
    currentMonth,
    currentYear,
    backgroundColor,
    fontColor,
    dayBoxFontColor,
    containerColor,
    printedA3,
    customFont,
    twoPagePrint,
  } = usePlannerContext();
  const [selectedWeekIndex, setSelectedWeekIndex] = useState(0);
  const textareaRefs = useRef<(HTMLTextAreaElement | null)[]>([]);

  // Get the current month's start and end dates
  const monthStart = startOfMonth(new Date(currentYear, currentMonth));
  const monthEnd = endOfMonth(monthStart);

  // Get all weeks in the current month
  const weeksInMonth = eachWeekOfInterval(
    { start: monthStart, end: monthEnd },
    { weekStartsOn: 1 } // Week starts on Monday
  );

  // Get the days for the selected week
  const selectedWeekStart = weeksInMonth[selectedWeekIndex];
  const selectedWeekEnd = endOfWeek(selectedWeekStart, { weekStartsOn: 1 });

  const weekNumber = calculateWeekNumber(selectedWeekStart);

  const daysInSelectedWeek = eachDayOfInterval({
    start: selectedWeekStart,
    end: selectedWeekEnd,
  });

  // Initialize textarea refs for the current week
  useEffect(() => {
    textareaRefs.current = textareaRefs.current.slice(0, weekdays.length);
  }, [selectedWeekIndex]);

  return (
    <div
      className={`flex flex-col ${customFont ? "planner-font" : ""}`}
      style={{ backgroundColor }}
    >
      {/* Week selector */}
      <div className="flex justify-between p-4 print:hidden">
        <Button
          variant="outline"
          className="print:hidden"
          onClick={() => setSelectedWeekIndex((prev) => Math.max(0, prev - 1))}
          disabled={selectedWeekIndex === 0}
        >
          Previous Week
        </Button>
        <span
          className="text-lg font-semibold print:hidden"
          style={{ color: fontColor }}
        >
          {weekNumber}. HÉT
        </span>
        <Button
          variant="outline"
          className="print:hidden"
          onClick={() =>
            setSelectedWeekIndex((prev) =>
              Math.min(weeksInMonth.length - 1, prev + 1)
            )
          }
          disabled={selectedWeekIndex === weeksInMonth.length - 1}
        >
          Next Week
        </Button>
      </div>

      {/* Header image display */}
      <ImageCropping aspect={getImageAspectRatio(printedA3, twoPagePrint)} />

      {/* Weekly planner grid */}
      <div className=" rounded-lg pt-2 flex flex-col">
        {/* Month sidebar */}
        <div
          className={`flex flex-col items-center justify-between mt-2 rounded-lg `}
          style={{ backgroundColor, color: fontColor }}
        >
          <div
            className={`text-2xl font-bold tracking-tighter ${
              customFont ? "planner-font" : ""
            }`}
          >
            {monthTranslations[currentMonth]} {currentYear}
          </div>
          <div className={`text-xl mt-2 ${customFont ? "planner-font" : ""}`}>
            {weekNumber}. HÉT
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 p-4">
          {/* Days of the week */}
          {daysInSelectedWeek.map((day, index) => {
            const dayName = format(day, "EEEE");
            const dayNumber = format(day, "d");

            return (
              <div
                key={index}
                className="flex flex-col  rounded-lg border border-gray-200 overflow-hidden "
                style={{
                  height: printedA3 ? 270 : 165,
                  backgroundColor: containerColor,
                }}
              >
                <div
                  className={`flex justify-between items-center p-2 border-b border-gray-200  ${
                    !isSameMonth(day, monthStart) ? "opacity-50" : ""
                  }`}
                >
                  <span
                    className={`text-m font-bold ${
                      customFont ? "planner-font" : ""
                    }`}
                    style={{ color: dayBoxFontColor }}
                  >
                    {weekdayTranslations[dayName]}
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
            style={{ backgroundColor: containerColor }}
          >
            <div className="p-2 border-b border-gray-200">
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

export default WeeklyPlanner;
