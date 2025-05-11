import { usePlannerContext, PlannerProvider } from "@/contexts/PlannerContext";
import MonthHeader from "@/components/MonthHeader";
import WeeklyPlanner from "@/components/WeeklyPlannerLandscape";
import WeeklyPlannerPortrait from "@/components/WeeklyPlannerPortrait";
import { format } from "date-fns";
import { useEffect } from "react";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";

const PlannerApp = () => {
  const { currentMonth } = usePlannerContext();
  const [isPortrait, setIsPortrait] = useState(false);

  // Determine the background color class based on the current month
  const bgColorClass = `bg-planner-${format(
    new Date(2023, currentMonth),
    "MMM"
  ).toLowerCase()}`;

  // Add print styles when component mounts
  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      @media print {
        body {
          background-color: white !important;
        }
        .max-w-6xl {
          max-width: 100% !important;
          margin: 0 !important;
        }
        .print\\:hidden {
          display: none !important;
        }
        .print\\:pb-6 {
          padding-bottom: 1.5rem !important;
        }
        .print\\:gap-1 {
          gap: 0.25rem !important;
        }
        .print\\:min-h-\\[100px\\] {
          min-height: 100px !important;
        }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className={`min-h-screen ${bgColorClass} p-4 print:bg-white`}>
      <div className="max-w-6xl mx-auto overflow-hidden">
        <div className="flex items-center print:hidden">
          <Switch
            className="text-planner-navy print:hidden m-4"
            onClick={() => setIsPortrait(!isPortrait)}
          />

          <span className="text-lg font-semibold text-planner-navy print:hidden">
            {isPortrait ? "Portrait" : "Landscape"}
          </span>
        </div>
        <MonthHeader />
        {isPortrait ? <WeeklyPlannerPortrait /> : <WeeklyPlanner />}
      </div>
    </div>
  );
};

const Index = () => {
  return (
    <PlannerProvider>
      <PlannerApp />
    </PlannerProvider>
  );
};

export default Index;
