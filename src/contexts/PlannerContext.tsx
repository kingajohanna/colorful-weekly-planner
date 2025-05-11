import React, { createContext, useContext, useEffect, useState } from "react";

interface PlannerContextType {
  currentMonth: number;
  currentYear: number;
  setMonth: (month: number) => void;
  setYear: (year: number) => void;
  notes: Record<string, string>;
  updateNote: (key: string, content: string) => void;
  setBackgroundColor: (color: string) => void;
  backgroundColor: string;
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
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [backgroundColor, setColor] = useState<string>(
    defaultMonthColor[currentMonth]
  );

  const setBackgroundColor = (color: string) => {
    setColor(color);
  };

  useEffect(() => {
    const monthColor = defaultMonthColor[currentMonth];
    setColor(monthColor);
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

  const updateNote = (key: string, content: string) => {
    setNotes((prev) => ({ ...prev, [key]: content }));
  };

  return (
    <PlannerContext.Provider
      value={{
        currentMonth,
        currentYear,
        setMonth,
        setYear,
        notes,
        updateNote,
        backgroundColor,
        setBackgroundColor,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
};
