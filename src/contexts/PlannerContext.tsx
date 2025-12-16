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
import {
  Holiday,
  ImagePrinting,
  Sizes,
  Templates,
} from "./PlannerContext.types";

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
  isMonthly?: boolean;
  size?: Sizes;
  setSize?: (size: Sizes) => void;
  imagePrinting?: ImagePrinting;
  setImagePrinting?: (imagePrinting: ImagePrinting) => void;

  showAllPages?: boolean;
  setShowAllPages?: (show: boolean) => void;

  setImage?: (image: string | null, index?: number) => void;
  images?: (string | null)[];
  getCurrentImage?: (index?: number) => string | null;

  croppedImages?: (string | null)[];
  setCroppedImage?: (image: string | null, index?: number) => void;
  getCurrentCroppedImage?: (index?: number) => string | null;

  clearImage?: (index: number) => void;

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

  customFont?: string | null;
  setCustomFont?: (font: string | null) => void;
  customFontName?: string;
  setCustomFontName?: (name: string) => void;

  /**
   * List of user-configured holidays that should be highlighted
   * in the currently visible planner pages.
   */
  holidays: Holiday[];
  setHolidays: React.Dispatch<React.SetStateAction<Holiday[]>>;

  /**
   * Color used to highlight holiday days in the planner views.
   */
  holidayColor: string;
  setHolidayColor: (color: string) => void;
  extraWorkDayColor: string;
  setExtraWorkDayColor: (color: string) => void;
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
  const [customFont, setCustomFont] = useState<string | null>(null);
  const [customFontName, setCustomFontName] = useState<string>("Custom Font");

  const [showAllPages, setShowAllPages] = useState<boolean>(false);

  const [images, setImages] = useState<(string | null)[]>([]);
  const [croppedImages, setCroppedImages] = useState<(string | null)[]>([]);

  const [selectedWeekIndex, setSelectedWeekIndex] = useState<number>(0);
  const [weeksInMonth, setWeeksInMonth] = useState<Date[]>([]);
  const [weekNumber, setWeekNumber] = useState<number>(0);
  const [daysInSelectedWeek, setDaysInSelectedWeek] = useState<Date[]>([]);
  const [dayBoxBorderColor, setDayBoxBorderColor] = useState<string>("#E5E7EB");

  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [holidayColor, setHolidayColor] = useState<string>("#FFCDD2");
  const [extraWorkDayColor, setExtraWorkDayColor] = useState<string>("#FFCDD2");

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
      setCurrentYear(currentYear - 1);
    } else if (month > 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(month);
    }
  };

  const setImage = (image: string | null, index?: number) => {
    const effectiveIndex =
      index ?? (template === Templates.Monthly ? currentMonth : weekNumber);

    setImages((prev) => {
      const next = [...prev];
      next[effectiveIndex] = image;
      return next;
    });
  };

  const setCroppedImage = (image: string | null, index?: number) => {
    const effectiveIndex =
      index ?? (template === Templates.Monthly ? currentMonth : weekNumber);

    setCroppedImages((prev) => {
      const next = [...prev];
      next[effectiveIndex] = image;
      return next;
    });
  };

  const getCurrentImage = (index?: number) => {
    const effectiveIndex =
      index ?? (template === Templates.Monthly ? currentMonth : weekNumber);
    return images?.[effectiveIndex] ?? null;
  };

  const getCurrentCroppedImage = (index?: number) => {
    const effectiveIndex =
      index ?? (template === Templates.Monthly ? currentMonth : weekNumber);
    return croppedImages?.[effectiveIndex] ?? null;
  };

  useEffect(() => {
    console.log("images", images);
    console.log("croppedImages", croppedImages);
  }, [images, croppedImages]);

  const isMonthly = template === Templates.Monthly;

  return (
    <PlannerContext.Provider
      value={{
        currentMonth,
        currentYear,
        setMonth,
        setYear: setCurrentYear,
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
        isMonthly,
        size,
        setSize,

        imagePrinting,
        setImagePrinting,

        images,
        setImage,
        croppedImages,
        setCroppedImage,
        getCurrentImage,
        getCurrentCroppedImage,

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

        customFont,
        setCustomFont,
        customFontName,
        setCustomFontName,

        holidays,
        setHolidays,
        holidayColor,
        setHolidayColor,
        extraWorkDayColor,
        setExtraWorkDayColor,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
};
