
import React, { createContext, useContext, useState } from 'react';

interface PlannerContextType {
  currentMonth: number;
  currentYear: number;
  setMonth: (month: number) => void;
  setYear: (year: number) => void;
  notes: Record<string, string>;
  updateNote: (key: string, content: string) => void;
  monthColors: Record<number, string>;
}

const monthColors = {
  0: 'planner-jan', // January
  1: 'planner-feb', // February
  2: 'planner-mar', // March
  3: 'planner-apr', // April
  4: 'planner-may', // May
  5: 'planner-jun', // June
  6: 'planner-jul', // July
  7: 'planner-aug', // August
  8: 'planner-sep', // September
  9: 'planner-oct', // October
  10: 'planner-nov', // November
  11: 'planner-dec', // December
};

const PlannerContext = createContext<PlannerContextType | undefined>(undefined);

export const usePlannerContext = () => {
  const context = useContext(PlannerContext);
  if (context === undefined) {
    throw new Error('usePlannerContext must be used within a PlannerProvider');
  }
  return context;
};

export const PlannerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [notes, setNotes] = useState<Record<string, string>>({});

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
    setNotes(prev => ({ ...prev, [key]: content }));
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
        monthColors,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
};
