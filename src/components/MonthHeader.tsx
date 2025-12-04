import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { usePlannerContext } from "@/contexts/PlannerContext";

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
    isMonthlyView,
  } = usePlannerContext();

  return (
    <>
      <div
        className={`flex items-center justify-between px-4 py-2 print:justify-center month-header print:hidden`}
        style={{ backgroundColor }}
      >
        <Button
          variant="outline"
          className=" print:hidden"
          onClick={() => setMonth(currentMonth - 1)}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div
          className="text-3xl font-bold print:hidden"
          style={{ color: fontColor }}
        >
          {monthTranslations[currentMonth]} {currentYear}
        </div>

        <Button
          variant="outline"
          className=" print:hidden"
          onClick={() => setMonth(currentMonth + 1)}
        >
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      {!isMonthlyView && (
        <div className="flex justify-between p-4 print:hidden">
          <Button
            variant="outline"
            className="print:hidden"
            style={{ color: fontColor }}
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
            className="print:hidden"
            style={{ color: fontColor }}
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
    </>
  );
};

export default MonthHeader;
