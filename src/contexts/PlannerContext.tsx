import React, { createContext, useContext, useEffect, useState } from "react";
import {
  startOfMonth,
  endOfMonth,
  eachWeekOfInterval,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
} from "date-fns";
import { calculateWeekNumber } from "@/utils/week";
import { ImagePrinting, Sizes, Templates } from "./PlannerContext.types";

interface PlannerContextType {
  currentMonth: number;
  currentYear: number;
  setMonth: (month: number) => void;
  setYear: (year: number) => void;
  selectedWeekIndex?: number;
  setSelectedWeekIndex?: (index: number) => void;
  weeksInMonth?: Date[];
  setWeeksInMonth?: (weeks: Date[]) => void;
  weekNumber?: number;
  setWeekNumber?: (number: number) => void;
  daysInSelectedWeek?: Date[];
  setDaysInSelectedWeek?: (days: Date[]) => void;

  template?: Templates;
  setTemplate?: (template: Templates) => void;
  size?: Sizes;
  setSize?: (size: Sizes) => void;
  imagePrinting?: ImagePrinting;
  setImagePrinting?: (imagePrinting: ImagePrinting) => void;

  showAllPages?: boolean;
  setShowAllPages?: (show: boolean) => void;

  headerImage?: string | null;
  setHeaderImage?: (image: string | null) => void;
  croppedHeaderImage?: string | null;
  setCroppedHeaderImage?: (image: string | null) => void;

  headerImageMode?: "single" | "monthly" | "weekly";
  setHeaderImageMode?: (mode: "single" | "monthly" | "weekly") => void;

  monthlyHeaderImages?: (string | null)[];
  monthlyCroppedHeaderImages?: (string | null)[];
  weeklyHeaderImages?: Record<number, string | null>;
  weeklyCroppedHeaderImages?: Record<number, string | null>;

  setMonthlyHeaderImage?: (monthIndex: number, image: string | null) => void;
  clearMonthlyCroppedHeaderImage?: (monthIndex: number) => void;
  setWeeklyHeaderImage?: (weekNumber: number, image: string | null) => void;
  clearWeeklyCroppedHeaderImage?: (weekNumber: number) => void;
  setMonthlyCroppedHeaderImage?: (
    monthIndex: number,
    image: string | null
  ) => void;
  setWeeklyCroppedHeaderImage?: (
    weekNumber: number,
    image: string | null
  ) => void;

  setBackgroundColor: (color: string) => void;
  backgroundColor: string;
  fontColor?: string;
  setFontColor?: (color: string) => void;
  dayBoxFontColor?: string;
  setDayBoxFontColor?: (color: string) => void;
  dayBoxBorderColor?: string;
  setDayBoxBorderColor?: (color: string) => void;
  containerColor?: string;
  setContainerColor?: (color: string) => void;
  useImageBasedColor?: boolean;
  setUseImageBasedColor?: (use: boolean) => void;
  customFont?: string | null;
  setCustomFont?: (font: string | null) => void;
  customFontName?: string;
  setCustomFontName?: (name: string) => void;
}

const PlannerContext = createContext<PlannerContextType | undefined>(undefined);

export const usePlannerContext = () => {
  const context = useContext(PlannerContext);
  if (context === undefined) {
    throw new Error("usePlannerContext must be used within a PlannerProvider");
  }
  return context;
};

export const PlannerProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const today = new Date();
  const [template, setTemplate] = useState<Templates>(Templates.Monthly);
  const [size, setSize] = useState<Sizes>(Sizes.A4);
  const [imagePrinting, setImagePrinting] = useState<ImagePrinting>(
    ImagePrinting.PrintWithImages
  );

  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [backgroundColor, setBackgroundColor] = useState<string>("#FFFFFF");
  const [fontColor, setFontColor] = useState<string>("#1E3A5F");
  const [dayBoxFontColor, setDayBoxFontColor] = useState<string>("#1E3A5F");
  const [containerColor, setContainerColor] = useState<string>("#FFFFFF");
  const [useImageBasedColor, setUseImageBasedColor] = useState<boolean>(false);
  const [customFont, setCustomFont] = useState<string | null>(null);
  const [customFontName, setCustomFontName] = useState<string>("Custom Font");

  const [showAllPages, setShowAllPages] = useState<boolean>(false);

  const [headerImageMode, setHeaderImageMode] = useState<
    "single" | "monthly" | "weekly"
  >("single");

  const [singleHeaderImage, setSingleHeaderImage] = useState<string | null>(
    null
  );
  const [singleCroppedHeaderImage, setSingleCroppedHeaderImage] = useState<
    string | null
  >(null);

  const [monthlyHeaderImages, setMonthlyHeaderImages] = useState<
    (string | null)[]
  >(() => Array(12).fill(null));
  const [monthlyCroppedHeaderImages, setMonthlyCroppedHeaderImages] = useState<
    (string | null)[]
  >(() => Array(12).fill(null));

  const [weeklyHeaderImages, setWeeklyHeaderImages] = useState<
    Record<number, string | null>
  >({});
  const [weeklyCroppedHeaderImages, setWeeklyCroppedHeaderImages] = useState<
    Record<number, string | null>
  >({});

  const [selectedWeekIndex, setSelectedWeekIndex] = useState<number>(0);
  const [weeksInMonth, setWeeksInMonth] = useState<Date[]>([]);
  const [weekNumber, setWeekNumber] = useState<number>(0);
  const [daysInSelectedWeek, setDaysInSelectedWeek] = useState<Date[]>([]);
  const [dayBoxBorderColor, setDayBoxBorderColor] = useState<string>("#E5E7EB");

  // Calculate weeks in month and update week number when month/year changes
  useEffect(() => {
    // Reset selected week index when month changes
    setSelectedWeekIndex(0);

    // Get the current month's start and end dates
    const monthStart = startOfMonth(new Date(currentYear, currentMonth));
    const monthEnd = endOfMonth(monthStart);

    // Get all weeks in the current month
    const weeks = eachWeekOfInterval(
      { start: monthStart, end: monthEnd },
      { weekStartsOn: 1 } // Week starts on Monday
    );

    setWeeksInMonth(weeks);
  }, [currentMonth, currentYear]);

  // Calculate week number and days in selected week when weeksInMonth or selectedWeekIndex changes
  useEffect(() => {
    if (weeksInMonth.length === 0 || selectedWeekIndex >= weeksInMonth.length) {
      return;
    }

    // Get the days for the selected week
    const selectedWeekStart = weeksInMonth[selectedWeekIndex];
    const selectedWeekEnd = endOfWeek(selectedWeekStart, { weekStartsOn: 1 });

    const calculatedWeekNumber = calculateWeekNumber(selectedWeekStart);
    setWeekNumber(calculatedWeekNumber);

    const days = eachDayOfInterval({
      start: selectedWeekStart,
      end: selectedWeekEnd,
    });
    setDaysInSelectedWeek(days);
  }, [weeksInMonth, selectedWeekIndex]);

  const setMonth = (month: number) => {
    if (month < 0) {
      setCurrentMonth(11);
      setYear(currentYear - 1);
    } else if (month > 11) {
      setCurrentMonth(0);
      setYear(currentYear + 1);
    } else {
      setCurrentMonth(month);
    }
  };

  const setYear = (year: number) => {
    setCurrentYear(year);
  };

  const headerImage =
    headerImageMode === "single"
      ? singleHeaderImage
      : headerImageMode === "monthly"
      ? monthlyHeaderImages[currentMonth] ?? null
      : headerImageMode === "weekly" && weekNumber
      ? weeklyHeaderImages[weekNumber] ?? null
      : null;

  const croppedHeaderImage =
    headerImageMode === "single"
      ? singleCroppedHeaderImage
      : headerImageMode === "monthly"
      ? monthlyCroppedHeaderImages[currentMonth] ?? null
      : headerImageMode === "weekly" && weekNumber
      ? weeklyCroppedHeaderImages[weekNumber] ?? null
      : null;

  const setHeaderImage = (image: string | null) => {
    if (headerImageMode === "single") {
      setSingleHeaderImage(image);
    } else if (headerImageMode === "monthly") {
      setMonthlyHeaderImages((prev) => {
        const next = [...prev];
        next[currentMonth] = image;
        return next;
      });
    } else if (headerImageMode === "weekly" && weekNumber) {
      setWeeklyHeaderImages((prev) => ({
        ...prev,
        [weekNumber]: image,
      }));
    }
  };

  const setCroppedHeaderImage = (image: string | null) => {
    if (headerImageMode === "single") {
      setSingleCroppedHeaderImage(image);
    } else if (headerImageMode === "monthly") {
      setMonthlyCroppedHeaderImages((prev) => {
        const next = [...prev];
        next[currentMonth] = image;
        return next;
      });
    } else if (headerImageMode === "weekly" && weekNumber) {
      setWeeklyCroppedHeaderImages((prev) => ({
        ...prev,
        [weekNumber]: image,
      }));
    }
  };

  const setMonthlyHeaderImage = (monthIndex: number, image: string | null) => {
    setMonthlyHeaderImages((prev) => {
      const next = [...prev];
      next[monthIndex] = image;
      return next;
    });
  };

  const clearMonthlyCroppedHeaderImage = (monthIndex: number) => {
    setMonthlyCroppedHeaderImages((prev) => {
      const next = [...prev];
      next[monthIndex] = null;
      return next;
    });
  };

  const setWeeklyHeaderImage = (
    targetWeekNumber: number,
    image: string | null
  ) => {
    setWeeklyHeaderImages((prev) => ({
      ...prev,
      [targetWeekNumber]: image,
    }));
  };

  const clearWeeklyCroppedHeaderImage = (targetWeekNumber: number) => {
    setWeeklyCroppedHeaderImages((prev) => ({
      ...prev,
      [targetWeekNumber]: null,
    }));
  };

  const setMonthlyCroppedHeaderImage = (
    monthIndex: number,
    image: string | null
  ) => {
    setMonthlyCroppedHeaderImages((prev) => {
      const next = [...prev];
      next[monthIndex] = image;
      return next;
    });
  };

  const setWeeklyCroppedHeaderImage = (
    targetWeekNumber: number,
    image: string | null
  ) => {
    setWeeklyCroppedHeaderImages((prev) => ({
      ...prev,
      [targetWeekNumber]: image,
    }));
  };

  return (
    <PlannerContext.Provider
      value={{
        currentMonth,
        currentYear,
        setMonth,
        setYear,
        selectedWeekIndex,
        setSelectedWeekIndex,
        weeksInMonth,
        setWeeksInMonth,
        weekNumber,
        setWeekNumber,
        daysInSelectedWeek,
        setDaysInSelectedWeek,

        showAllPages,
        setShowAllPages,

        template,
        setTemplate,
        size,
        setSize,

        imagePrinting,
        setImagePrinting,

        headerImage,
        setHeaderImage,
        croppedHeaderImage,
        setCroppedHeaderImage,
        headerImageMode,
        setHeaderImageMode,
        monthlyHeaderImages,
        monthlyCroppedHeaderImages,
        weeklyHeaderImages,
        weeklyCroppedHeaderImages,
        setMonthlyHeaderImage,
        clearMonthlyCroppedHeaderImage,
        setWeeklyHeaderImage,
        clearWeeklyCroppedHeaderImage,
        setMonthlyCroppedHeaderImage,
        setWeeklyCroppedHeaderImage,

        backgroundColor,
        setBackgroundColor,
        fontColor,
        setFontColor,
        dayBoxFontColor,
        setDayBoxFontColor,
        dayBoxBorderColor,
        setDayBoxBorderColor,
        containerColor,
        setContainerColor,
        useImageBasedColor,
        setUseImageBasedColor,
        customFont,
        setCustomFont,
        customFontName,
        setCustomFontName,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
};
