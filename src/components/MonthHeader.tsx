import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { usePlannerContext } from "@/contexts/PlannerContext";
import { format } from "date-fns";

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
  const { currentMonth, currentYear, setMonth } = usePlannerContext();

  const bgColorClass = `bg-planner-${format(
    new Date(currentYear, currentMonth),
    "MMM"
  ).toLowerCase()}`;

  return (
    <div
      className={`flex items-center justify-between px-4 py-2 print:justify-center ${bgColorClass}`}
    >
      <Button
        variant="outline"
        className="text-planner-navy print:hidden"
        onClick={() => setMonth(currentMonth - 1)}
      >
        <ArrowLeft className="h-4 w-4" />
      </Button>

      <div className="text-3xl font-bold text-planner-navy print:hidden">
        {monthTranslations[currentMonth]} {currentYear}
      </div>

      <Button
        variant="outline"
        className="text-planner-navy print:hidden"
        onClick={() => setMonth(currentMonth + 1)}
      >
        <ArrowRight className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default MonthHeader;
