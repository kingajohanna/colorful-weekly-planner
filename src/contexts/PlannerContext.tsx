import React, { createContext, useContext, useEffect, useState } from "react";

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

  useEffect(() => {
    const monthColor = defaultMonthColor[currentMonth];
    setBackgroundColor(monthColor);
  }, [currentMonth]);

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
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
};
