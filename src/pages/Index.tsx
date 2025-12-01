import { usePlannerContext, PlannerProvider } from "@/contexts/PlannerContext";
import MonthHeader from "@/components/MonthHeader";
import WeeklyPlanner from "@/components/WeeklyPlannerLandscape";
import WeeklyPlannerPortrait from "@/components/WeeklyPlannerPortrait";
import MonthlyPlanner from "@/components/MonthlyPlanner";
import { useEffect, useRef, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Image, Printer, CalendarDays, CalendarMinus } from "lucide-react";
import { extractDominantColor, getContrastingTextColor } from "@/lib/utils";

const PlannerApp = () => {
  const {
    backgroundColor,
    setBackgroundColor,
    fontColor,
    setFontColor,
    dayBoxFontColor,
    setDayBoxFontColor,
    containerColor,
    setContainerColor,
    headerImage,
    setHeaderImage,
    isMonthlyView,
    setIsMonthlyView,
    printedA3,
    setPrintedA3,
    useImageBasedColor,
    setUseImageBasedColor,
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
          transform: rotate(180deg) !important; /* Rotate the body to print upside down, bigger space over the image */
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
        /* Hide MonthHeader in print */
        .month-header {
          display: none !important;
        }
        /* Prevent page breaks in monthly planner */
        .monthly-planner-wrapper {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
        }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Automatically extract color when image changes and toggle is enabled
  useEffect(() => {
    if (useImageBasedColor && headerImage) {
      extractDominantColor(headerImage)
        .then((dominantColor) => {
          setBackgroundColor(dominantColor);
          // Automatically adjust title text color based on background brightness
          const titleTextColor = getContrastingTextColor(dominantColor);
          setFontColor(titleTextColor);
          // Automatically adjust day box text color based on container color brightness
          const dayBoxTextColor = getContrastingTextColor(containerColor);
          setDayBoxFontColor(dayBoxTextColor);
        })
        .catch((error) => {
          console.error("Failed to extract color from image:", error);
        });
    }
  }, [
    headerImage,
    useImageBasedColor,
    setBackgroundColor,
    setFontColor,
    setDayBoxFontColor,
    containerColor,
  ]);

  // Automatically adjust title text color when background color changes manually
  useEffect(() => {
    if (!useImageBasedColor) {
      // Only auto-adjust if not using image-based color (to allow manual override)
      const titleTextColor = getContrastingTextColor(backgroundColor);
      setFontColor(titleTextColor);
    }
  }, [backgroundColor, useImageBasedColor, setFontColor]);

  // Automatically adjust day box text color when container color changes
  useEffect(() => {
    const dayBoxTextColor = getContrastingTextColor(containerColor);
    setDayBoxFontColor(dayBoxTextColor);
  }, [containerColor, setDayBoxFontColor]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const imageSrc = reader.result as string;
        setHeaderImage(imageSrc);
        // Color extraction will happen automatically via useEffect
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle toggle change for image-based color
  const handleImageBasedColorToggle = async (checked: boolean) => {
    setUseImageBasedColor(checked);

    // If enabling and there's an image, extract color
    if (checked && headerImage) {
      try {
        const dominantColor = await extractDominantColor(headerImage);
        setBackgroundColor(dominantColor);
        // Automatically adjust title text color based on background brightness
        const titleTextColor = getContrastingTextColor(dominantColor);
        setFontColor(titleTextColor);
        // Automatically adjust day box text color based on container color brightness
        const dayBoxTextColor = getContrastingTextColor(containerColor);
        setDayBoxFontColor(dayBoxTextColor);
      } catch (error) {
        console.error("Failed to extract color from image:", error);
      }
    } else if (!checked) {
      // When disabling, also adjust text colors for the current backgrounds
      const titleTextColor = getContrastingTextColor(backgroundColor);
      setFontColor(titleTextColor);
      const dayBoxTextColor = getContrastingTextColor(containerColor);
      setDayBoxFontColor(dayBoxTextColor);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const renderColorPicker = (
    title: string,
    color: string,
    setColor: (color: string) => void,
    disabled?: boolean
  ) => {
    return (
      <div className="flex items-center">
        <input
          type="color"
          className="h-8 w-8 border-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          disabled={disabled}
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

  const renderSwitch = (
    title: string,
    checked: boolean,
    onCheckedChange: (checked: boolean) => void
  ) => {
    return (
      <div className="flex items-center">
        <Switch
          className="print:hidden"
          style={{ color: fontColor }}
          checked={checked}
          onCheckedChange={onCheckedChange}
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
    <div className={`min-h-screen `} style={{ backgroundColor }}>
      <div className="flex items-center gap-4 print:hidden flex-wrap">
        <div className="flex items-center gap-6 p-4">
          {renderSwitch(
            isMonthlyView ? "Monthly View" : "Weekly View",
            isMonthlyView,
            setIsMonthlyView
          )}

          {!isMonthlyView &&
            renderSwitch(
              isPortrait ? "Portrait" : "Landscape",
              isPortrait,
              setIsPortrait
            )}
          {renderSwitch("A3 Print", printedA3, setPrintedA3)}
        </div>

        {renderSwitch(
          "Use Image Color",
          useImageBasedColor || false,
          handleImageBasedColorToggle
        )}

        {renderColorPicker(
          "Background Color",
          backgroundColor,
          setBackgroundColor,
          useImageBasedColor
        )}

        {renderColorPicker("Font Color", fontColor, setFontColor)}

        {renderColorPicker(
          "Day Box Font Color",
          dayBoxFontColor,
          setDayBoxFontColor
        )}

        {renderColorPicker(
          "Container Color",
          containerColor,
          setContainerColor
        )}

        <div className="flex items-center pl-4">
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
            onClick={() => fileInputRef.current?.click()}
          >
            <Image className="h-4 w-4" />
            Add Header Image
          </Button>
        </div>

        <Button variant="outline" className="gap-2" onClick={handlePrint}>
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
