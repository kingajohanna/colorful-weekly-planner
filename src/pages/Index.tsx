import { usePlannerContext, PlannerProvider } from "@/contexts/PlannerContext";
import MonthHeader from "@/components/MonthHeader";
import WeeklyPlanner from "@/components/WeeklyPlannerLandscape";
import WeeklyPlannerPortrait from "@/components/WeeklyPlannerPortrait";
import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { setSeconds } from "date-fns";

const PlannerApp = () => {
  const {
    backgroundColor,
    setBackgroundColor,
    fontColor,
    setFontColor,
    containerColor,
    setContainerColor,
  } = usePlannerContext();
  const [isPortrait, setIsPortrait] = useState(false);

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

  const renderColorPicker = (
    title: string,
    color: string,
    setColor: (color: string) => void
  ) => {
    return (
      <>
        <input
          type="color"
          className="ml-4 h-8 w-8 border-none cursor-pointer"
          value={color}
          onChange={(e) => setColor(e.target.value)}
        />
        <span
          className="ml-2 text-lg font-semibold print:hidden"
          style={{ color: fontColor }}
        >
          {title}
        </span>
      </>
    );
  };

  return (
    <div className={`min-h-screen  p-4`} style={{ backgroundColor }}>
      <div className="max-w-6xl mx-auto overflow-hidden">
        <div className="flex items-center print:hidden">
          <Switch
            className="print:hidden m-4"
            style={{ color: fontColor }}
            onClick={() => setIsPortrait(!isPortrait)}
          />

          <span
            className="text-lg font-semibold print:hidden"
            style={{ color: fontColor }}
          >
            {isPortrait ? "Portrait" : "Landscape"}
          </span>

          {renderColorPicker(
            "Background Color",
            backgroundColor,
            setBackgroundColor
          )}

          {renderColorPicker("Font Color", fontColor, setFontColor)}

          {renderColorPicker(
            "Container Color",
            containerColor,
            setContainerColor
          )}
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
