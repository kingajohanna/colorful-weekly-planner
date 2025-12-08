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

  const [images, setImages] = useState<(string | null)[]>([]);
  const [croppedImages, setCroppedImages] = useState<(string | null)[]>([]);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [currentCroppedImage, setCurrentCroppedImage] = useState<string | null>(
    null
  );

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
