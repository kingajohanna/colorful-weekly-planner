
import { usePlannerContext, PlannerProvider } from "@/contexts/PlannerContext";
import MonthHeader from "@/components/MonthHeader";
import WeeklyPlanner from "@/components/WeeklyPlannerLandscape";
import WeeklyPlannerPortrait from "@/components/WeeklyPlannerPortrait";
import MonthlyPlanner from "@/components/MonthlyPlanner";
import { useEffect, useRef, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Image, Printer, CalendarDays, CalendarMinus } from "lucide-react";

const PlannerApp = () => {
  const {
    backgroundColor,
    setBackgroundColor,
    fontColor,
    setFontColor,
    containerColor,
    setContainerColor,
    headerImage,
    setHeaderImage,
    isMonthlyView,
    setIsMonthlyView,
  } = usePlannerContext();
  const [isPortrait, setIsPortrait] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setHeaderImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const renderColorPicker = (
    title: string,
    color: string,
    setColor: (color: string) => void
  ) => {
    return (
      <div className="flex items-center">
        <input
          type="color"
          className="h-8 w-8 border-none cursor-pointer"
          value={color}
          onChange={(e) => setColor(e.target.value)}
        />
        <span
          className="ml-2 text-lg font-semibold print:hidden"
          style={{ color: fontColor }}
        >
          {title}
        </span>
      </div>
    );
  };

  return (
    <div className={`min-h-screen p-4`} style={{ backgroundColor }}>
      <div className="flex items-center gap-4 print:hidden flex-wrap">
        <div className="flex items-center gap-6 p-4">
          <div className="flex items-center gap-2">
            <Switch
              className="print:hidden"
              style={{ color: fontColor }}
              checked={isMonthlyView}
              onCheckedChange={() => setIsMonthlyView(!isMonthlyView)}
            />
            <span
              className="text-lg font-semibold print:hidden"
              style={{ color: fontColor }}
            >
              {isMonthlyView ? (
                <div className="flex items-center gap-1">
                  <CalendarDays className="h-4 w-4" />
                  Monthly View
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <CalendarMinus className="h-4 w-4" />
                  Weekly View
                </div>
              )}
            </span>
          </div>

          {!isMonthlyView && (
            <div className="flex items-center gap-2">
              <Switch
                className="print:hidden"
                style={{ color: fontColor }}
                checked={isPortrait}
                onCheckedChange={() => setIsPortrait(!isPortrait)}
              />
              <span
                className="text-lg font-semibold print:hidden"
                style={{ color: fontColor }}
              >
                {isPortrait ? "Portrait" : "Landscape"}
              </span>
            </div>
          )}
        </div>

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

        <div className="flex items-center ">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleImageUpload}
          />
          <Button
            variant="outline"
            className="gap-2"
            style={{ color: fontColor }}
            onClick={() => fileInputRef.current?.click()}
          >
            <Image className="h-4 w-4" />
            Add Header Image
          </Button>
        </div>

        <Button
          variant="outline"
          className="gap-2"
          style={{ color: fontColor }}
          onClick={handlePrint}
        >
          <Printer className="h-4 w-4" />
          Print {isMonthlyView ? "Month" : "Week"}
        </Button>
      </div>
      <MonthHeader />
      {isMonthlyView ? (
        <MonthlyPlanner />
      ) : isPortrait ? (
        <WeeklyPlannerPortrait />
      ) : (
        <WeeklyPlanner />
      )}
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
