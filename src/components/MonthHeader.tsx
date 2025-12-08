import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { usePlannerContext } from "@/contexts/PlannerContext";
import { Templates } from "@/contexts/PlannerContext.types";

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

const MonthHeader: React.FC = () => {
  const {
    currentMonth,
    currentYear,
    setMonth,
    backgroundColor,
    fontColor,
    selectedWeekIndex,
    setSelectedWeekIndex,
    weeksInMonth,
    weekNumber,
    template,
  } = usePlannerContext();

  return (
    <div className="border-b border-gray-200 pb-4 month-header print:hidden">
      <div
        className={`flex items-center justify-between px-4 py-2 print:justify-center`}
        style={{ backgroundColor }}
      >
        <Button variant="outline" onClick={() => setMonth(currentMonth - 1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div
          className="text-3xl font-bold print:hidden"
          style={{ color: fontColor }}
        >
          {monthTranslations[currentMonth]} {currentYear}
        </div>

        <Button variant="outline" onClick={() => setMonth(currentMonth + 1)}>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      {template !== Templates.Monthly && (
        <div className="flex justify-between p-4 print:hidden">
          <Button
            variant="outline"
            className="print:hidden"
            onClick={() =>
              setSelectedWeekIndex?.(Math.max(0, selectedWeekIndex - 1))
            }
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
            onClick={() =>
              setSelectedWeekIndex?.(
                Math.min(weeksInMonth?.length - 1, selectedWeekIndex + 1)
              )
            }
            disabled={selectedWeekIndex === weeksInMonth?.length - 1}
          >
            Next Week
          </Button>
        </div>
      )}
    </div>
  );
};

export default MonthHeader;
