
import React from "react";
import { usePlannerContext } from "@/contexts/PlannerContext";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  addDays,
} from "date-fns";

const MonthlyPlanner: React.FC = () => {
  const {
    currentMonth,
    currentYear,
    backgroundColor,
    fontColor,
    containerColor,
    headerImage,
  } = usePlannerContext();

  // Get the current month's start and end dates
  const monthStart = startOfMonth(new Date(currentYear, currentMonth));
  const monthEnd = endOfMonth(monthStart);
  
  // Get the start of the first week (including days from previous month if needed)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  // Get the end of the last week (including days from next month if needed)
  const calendarEnd = endOfWeek(endOfMonth(monthStart), { weekStartsOn: 1 });
  
  // Get all days to display in the calendar
  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  // Create array of weeks
  const weeks: Date[][] = [];
  let week: Date[] = [];
  
  calendarDays.forEach((day) => {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  });

  // Weekday header labels
  const weekdays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

  // Month name in Hungarian
  const monthNames = [
    "JANUÁR", "FEBRUÁR", "MÁRCIUS", "ÁPRILIS", "MÁJUS", "JÚNIUS",
    "JÚLIUS", "AUGUSZTUS", "SZEPTEMBER", "OKTÓBER", "NOVEMBER", "DECEMBER"
  ];

  return (
    <div className="flex flex-col" style={{ backgroundColor }}>
      {/* Header image display */}
      {headerImage && (
        <div className="px-4 mb-4">
          <img
            src={headerImage}
            alt="Monthly calendar header"
            className="w-full h-auto object-contain rounded-lg"
            style={{ maxHeight: "300px" }}
          />
        </div>
      )}

      <div className="p-4">
        <div 
          className="text-center text-4xl font-bold mb-6" 
          style={{ color: fontColor }}
        >
          {monthNames[currentMonth]} {currentYear}
        </div>

        {/* Monthly calendar grid */}
        <div 
          className="rounded-lg overflow-hidden border border-gray-200"
          style={{ backgroundColor: containerColor }}
        >
          {/* Weekday headers */}
          <div className="grid grid-cols-7 border-b border-gray-200">
            {weekdays.map((day, index) => (
              <div 
                key={index}
                className="p-2 font-bold text-center"
                style={{ color: fontColor }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7">
            {weeks.map((week, weekIndex) => (
              week.map((day, dayIndex) => (
                <div 
                  key={`${weekIndex}-${dayIndex}`}
                  className={`border border-gray-200 min-h-[100px] p-2 ${
                    !isSameMonth(day, monthStart) ? "opacity-50" : ""
                  }`}
                >
                  <div className="flex justify-between">
                    <span style={{ color: fontColor }}>
                      {format(day, "d")}
                    </span>
                    <div 
                      className="h-6 w-6 rounded-full border" 
                      style={{ borderColor: fontColor }}
                    ></div>
                  </div>
                  {/* Space for notes - empty in this version */}
                </div>
              ))
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonthlyPlanner;
