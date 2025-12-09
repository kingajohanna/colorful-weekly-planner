import { usePlannerContext } from "@/contexts/PlannerContext";
import { useRef } from "react";
import { monthNames } from "@/translations/hu";
import MonthlyPlanner from "./MonthlyPlanner";
import { ImageCropping } from "./ImageCropping";

type MonthPageProps = {
  year: number;
  monthIndex: number;
};

export const MonthPage: React.FC<MonthPageProps> = ({ year, monthIndex }) => {
  const { fontColor, customFont } = usePlannerContext();

  return (
    <div className="mb-8 monthly-planner-wrapper print:mb-0">
      <div className="flex items-center justify-between px-4 pt-4 print:hidden">
        <span
          className={`text-lg font-semibold ${
            customFont ? "planner-font" : ""
          }`}
          style={{ color: fontColor }}
        >
          {monthNames[monthIndex]} {year}
        </span>
      </div>

      <ImageCropping aspect={4 / 3} index={monthIndex} />

      <MonthlyPlanner
        monthIndexOverride={monthIndex}
        yearOverride={year}
        hideHeader
      />
    </div>
  );
};
