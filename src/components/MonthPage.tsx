import { usePlannerContext } from "@/contexts/PlannerContext";
import { useRef } from "react";
import { monthNames } from "@/translations/hu";
import MonthlyPlanner from "./MonthlyPlanner";

type MonthPageProps = {
  year: number;
  monthIndex: number;
};

export const MonthPage: React.FC<MonthPageProps> = ({ year, monthIndex }) => {
  const {
    backgroundColor,
    fontColor,
    printedA3,
    customFont,
    monthlyHeaderImages,
    monthlyCroppedHeaderImages,
    setMonthlyHeaderImage,
    clearMonthlyCroppedHeaderImage,
  } = usePlannerContext();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const headerImg =
    monthlyCroppedHeaderImages?.[monthIndex] ??
    monthlyHeaderImages?.[monthIndex] ??
    null;
  const coloredBackground = backgroundColor !== "#FFFFFF";

  const handleImageUploadForMonth = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const imageSrc = reader.result as string;
      setMonthlyHeaderImage?.(monthIndex, imageSrc);
      clearMonthlyCroppedHeaderImage?.(monthIndex);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mb-8 monthly-planner-wrapper">
      <div className="flex items-center justify-between px-4 pt-4 print:hidden">
        <span
          className={`text-lg font-semibold ${
            customFont ? "planner-font" : ""
          }`}
          style={{ color: fontColor }}
        >
          {monthNames[monthIndex]} {year}
        </span>
        <div>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleImageUploadForMonth}
          />
          <button
            type="button"
            className="text-sm px-3 py-1 border rounded-md hover:bg-gray-100"
            style={{ color: fontColor }}
            onClick={() => fileInputRef.current?.click()}
          >
            Add image
          </button>
        </div>
      </div>

      {headerImg && (
        <div className={`mr-4 ml-4 ${coloredBackground ? "pt-8" : ""}`}>
          <div
            style={{
              position: "relative",
              width: "100%",
              paddingTop: `${(1 / (printedA3 ? 4 / 3 : 4 / 3)) * 100}%`,
            }}
            className="relative rounded-lg overflow-hidden"
          >
            <img
              src={headerImg}
              alt="Monthly calendar header"
              className="absolute top-0 left-0 w-full h-full object-cover"
            />
          </div>
        </div>
      )}

      <MonthlyPlanner
        monthIndexOverride={monthIndex}
        yearOverride={year}
        hideHeader
      />
    </div>
  );
};
