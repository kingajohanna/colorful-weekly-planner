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
  const { currentMonth, currentYear, setMonth, backgroundColor, fontColor } =
    usePlannerContext();

  return (
    <div
      className={`flex items-center justify-between px-4 py-2 print:justify-center`}
      style={{ backgroundColor }}
    >
      <Button
        variant="outline"
        className=" print:hidden"
        style={{ color: fontColor }}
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
        style={{ color: fontColor }}
        onClick={() => setMonth(currentMonth + 1)}
      >
        <ArrowRight className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default MonthHeader;
