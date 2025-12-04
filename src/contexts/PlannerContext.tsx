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

interface PlannerContextType {
  currentMonth: number;
  currentYear: number;
  setMonth: (month: number) => void;
  setYear: (year: number) => void;
  setBackgroundColor: (color: string) => void;
  backgroundColor: string;
  fontColor?: string;
  setFontColor?: (color: string) => void;
  dayBoxFontColor?: string;
  setDayBoxFontColor?: (color: string) => void;
  containerColor?: string;
  setContainerColor?: (color: string) => void;
  headerImage?: string | null;
  setHeaderImage?: (image: string | null) => void;
  isMonthlyView: boolean;
  setIsMonthlyView: (isMonthly: boolean) => void;
  printedA3?: boolean;
  setPrintedA3?: (isPrinted: boolean) => void;
  useImageBasedColor?: boolean;
  setUseImageBasedColor?: (use: boolean) => void;
  customFont?: string | null;
  setCustomFont?: (font: string | null) => void;
  customFontName?: string;
  setCustomFontName?: (name: string) => void;
  twoPagePrint?: boolean;
  setTwoPagePrint?: (enabled: boolean) => void;
  isVertical?: boolean;
  setIsVertical?: (isVertical: boolean) => void;
  selectedWeekIndex?: number;
  setSelectedWeekIndex?: (index: number) => void;
  weeksInMonth?: Date[];
  setWeeksInMonth?: (weeks: Date[]) => void;
  weekNumber?: number;
  setWeekNumber?: (number: number) => void;
  daysInSelectedWeek?: Date[];
  setDaysInSelectedWeek?: (days: Date[]) => void;
}

const PlannerContext = createContext<PlannerContextType | undefined>(undefined);

const defaultMonthColor = [
  " #b8e3f5",
  "#f7c4c4",
  "#c2e6c8",
  "#f9e2ae",
  "#d4c2f0",
  "#f9c6de",
  "#ffcc99",
  "#c2e3da",
  "#e0c9a6",
  "#f9d199",
  "#c9d1e2",
  "#d9eecc",
];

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
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [backgroundColor, setBackgroundColor] = useState<string>(
    defaultMonthColor[currentMonth]
  );
  const [fontColor, setFontColor] = useState<string>("#1E3A5F");
  const [dayBoxFontColor, setDayBoxFontColor] = useState<string>("#1E3A5F");
  const [containerColor, setContainerColor] = useState<string>("#FFFFFF");
  const [headerImage, setHeaderImage] = useState<string | null>(null);
  const [isMonthlyView, setIsMonthlyView] = useState<boolean>(false);
  const [printedA3, setPrintedA3] = useState<boolean>(false);
  const [useImageBasedColor, setUseImageBasedColor] = useState<boolean>(false);
  const [customFont, setCustomFont] = useState<string | null>(null);
  const [customFontName, setCustomFontName] = useState<string>("Custom Font");
  const [twoPagePrint, setTwoPagePrint] = useState<boolean>(false);
  const [isVertical, setIsVertical] = useState<boolean>(false);

  const [selectedWeekIndex, setSelectedWeekIndex] = useState<number>(0);
  const [weeksInMonth, setWeeksInMonth] = useState<Date[]>([]);
  const [weekNumber, setWeekNumber] = useState<number>(0);
  const [daysInSelectedWeek, setDaysInSelectedWeek] = useState<Date[]>([]);

  useEffect(() => {
    const monthColor = defaultMonthColor[currentMonth];
    setBackgroundColor(monthColor);
  }, [currentMonth]);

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

  return (
    <PlannerContext.Provider
      value={{
        currentMonth,
        currentYear,
        setMonth,
        setYear,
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
        customFont,
        setCustomFont,
        customFontName,
        setCustomFontName,
        twoPagePrint,
        setTwoPagePrint,
        isVertical,
        setIsVertical,

        selectedWeekIndex,
        setSelectedWeekIndex,
        weeksInMonth,
        setWeeksInMonth,
        weekNumber,
        setWeekNumber,
        daysInSelectedWeek,
        setDaysInSelectedWeek,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
};
