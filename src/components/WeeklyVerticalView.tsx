import React, { useRef, useEffect } from "react";
import { usePlannerContext } from "@/contexts/PlannerContext";
import { format } from "date-fns";
import { monthNames, weekdays } from "@/translations/hu";

const WeeklyVerticalView: React.FC = () => {
  const {
    currentMonth,
    backgroundColor,
    fontColor,
    dayBoxFontColor,
    containerColor,
    printedA3,
    customFont,
    weekNumber,
    daysInSelectedWeek,
  } = usePlannerContext();
  const textareaRefs = useRef<(HTMLTextAreaElement | null)[]>([]);

  // Initialize textarea refs for the current week
  useEffect(() => {
    textareaRefs.current = textareaRefs.current.slice(0, monthNames.length);
  }, [daysInSelectedWeek]);

  return (
    <div
      className={`flex flex-col ${customFont ? "planner-font" : ""}`}
      style={{ backgroundColor }}
    >
      {/* Weekly planner grid */}
      <div className=" rounded-lg pt-2 flex flex-col">
        {/* Month sidebar */}
        <div
          className={`flex flex-col items-center justify-between mt-2 rounded-lg `}
          style={{ backgroundColor, color: fontColor }}
        >
          <div
            className={`${
              printedA3 ? "text-2xl" : "text-3xl"
            } font-bold tracking-tighter ${customFont ? "planner-font" : ""}`}
          >
            {monthNames[currentMonth]}
          </div>
          <div
            className={`${printedA3 ? "text-xl" : "text-2xl"}mt-2 ${
              customFont ? "planner-font" : ""
            }`}
          >
            {weekNumber || 0}. HÉT
          </div>
        </div>

        <div className="grid grid-rows-4 gap-2 p-4 grid-flow-col">
          {/* Days of the week */}
          {(daysInSelectedWeek || []).map((day, index) => {
            const dayNumber = format(day, "d");

            return (
              <div
                key={index}
                className="flex flex-col  rounded-lg border border-gray-200 overflow-hidden"
                style={{
                  height: printedA3 ? 145 : 220,
                  backgroundColor: containerColor,
                }}
              >
                <div className="flex justify-between items-center p-2 ">
                  <span
                    className={`text-m font-bold ${
                      customFont ? "planner-font" : ""
                    }`}
                    style={{ color: dayBoxFontColor }}
                  >
                    {weekdays[index]}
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
