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
  const {
    backgroundColor,
    fontColor,
    printedA3,
    customFont,
    monthlyHeaderImages,
    monthlyCroppedHeaderImages,
    setMonthlyHeaderImage,
    clearMonthlyCroppedHeaderImage,
    setMonthlyCroppedHeaderImage,
  } = usePlannerContext();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const originalHeaderImg = monthlyHeaderImages?.[monthIndex] ?? null;
  const croppedHeaderImg = monthlyCroppedHeaderImages?.[monthIndex] ?? null;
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

      {originalHeaderImg && (
        <ImageCropping
          aspect={4 / 3}
          image={originalHeaderImg}
          croppedImageOverride={croppedHeaderImg ?? null}
          onCropped={(cropped) =>
            setMonthlyCroppedHeaderImage?.(monthIndex, cropped)
          }
        />
      )}

      <MonthlyPlanner
        monthIndexOverride={monthIndex}
        yearOverride={year}
        hideHeader
      />
    </div>
  );
};
