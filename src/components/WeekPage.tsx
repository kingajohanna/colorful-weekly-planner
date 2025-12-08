import { usePlannerContext } from "@/contexts/PlannerContext";
import { useRef } from "react";
import { eachDayOfInterval, endOfWeek } from "date-fns";
import { monthNames } from "@/translations/hu";
import { calculateWeekNumber } from "@/utils/week";
import WeeklyVerticalView from "./WeeklyVerticalView";
import WeeklyHorizontalView from "./WeeklyHorizontalView";
import { ImageCropping } from "./ImageCropping";
import { getImageAspectRatio } from "@/utils/image";
import { Templates } from "@/contexts/PlannerContext.types";

type WeekPageProps = {
  year: number;
  weekStart: Date;
};

export const WeekPage: React.FC<WeekPageProps> = ({ year, weekStart }) => {
  const {
    fontColor,
    size,
    customFont,
    template,
    weeklyHeaderImages,
    weeklyCroppedHeaderImages,
    setWeeklyHeaderImage,
    clearWeeklyCroppedHeaderImage,
    setWeeklyCroppedHeaderImage,
  } = usePlannerContext();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
  const weekNumber = calculateWeekNumber(weekStart);

  const originalHeaderImg = weeklyHeaderImages?.[weekNumber] ?? null;
  const croppedHeaderImg = weeklyCroppedHeaderImages?.[weekNumber] ?? null;

  const handleImageUploadForWeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const imageSrc = reader.result as string;
      setWeeklyHeaderImage?.(weekNumber, imageSrc);
      clearWeeklyCroppedHeaderImage?.(weekNumber);
    };
    reader.readAsDataURL(file);
  };

  // Use the month that belongs to the target year, so week 1 of the year
  // shows JANUÁR even if the week starts in December of the previous year.
  const representativeDayForYear =
    days.find((d) => d.getFullYear() === year) ?? weekStart;
  const labelMonthIndex = representativeDayForYear.getMonth();

  const weekLabel = `${monthNames[labelMonthIndex]} ${year} – ${weekNumber}. hét`;

  return (
    <div className="mb-8">
      {/* per-page header + add image button */}
      <div className="flex items-center justify-between px-4 pt-4 print:hidden">
        <span
          className={`text-lg font-semibold ${
            customFont ? "planner-font" : ""
          }`}
          style={{ color: fontColor }}
        >
          {weekLabel}
        </span>
        <div>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleImageUploadForWeek}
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

      {/* per-week header image with cropping */}
      {originalHeaderImg && (
        <ImageCropping
          aspect={getImageAspectRatio(size, template)}
          image={originalHeaderImg}
          croppedImageOverride={croppedHeaderImg ?? null}
          onCropped={(cropped) =>
            setWeeklyCroppedHeaderImage?.(weekNumber, cropped)
          }
        />
      )}

      {/* reuse existing weekly components, hiding their own header */}
      {template === Templates.WeeklyVertical && (
        <WeeklyVerticalView
          daysOverride={days}
          weekNumberOverride={weekNumber}
          monthIndexOverride={labelMonthIndex}
          yearOverride={year}
          hideHeader
        />
      )}
      {template === Templates.WeeklyHorizontal && (
        <WeeklyHorizontalView
          daysOverride={days}
          weekNumberOverride={weekNumber}
          monthIndexOverride={labelMonthIndex}
          yearOverride={year}
          hideHeader
        />
      )}
    </div>
  );
};
