import React, { useState } from "react";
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
  set,
} from "date-fns";
import Cropper, { Area, Point } from "react-easy-crop";
import { getCroppedImg } from "@/lib/utils";
import { ImageCropping } from "./ImageCropping";

const MonthlyPlanner: React.FC = () => {
  const {
    currentMonth,
    currentYear,
    backgroundColor,
    fontColor,
    dayBoxFontColor,
    containerColor,
    printedA3,
  } = usePlannerContext();

  // Get the current month's start and end dates
  const monthStart = startOfMonth(new Date(currentYear, currentMonth));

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
  const weekdays = [
    "HÉTFŐ",
    "KEDD",
    "SZERDA",
    "CSÜTÖRTÖK",
    "PÉNTEK",
    "SZOMBAT",
    "VASÁRNAP",
  ];

  // Month name in Hungarian
  const monthNames = [
    "JANUÁR",
    "FEBRUÁR",
    "MÁRCIUS",
    "ÁPRILIS",
    "MÁJUS",
    "JÚNIUS",
    "JÚLIUS",
    "AUGUSZTUS",
    "SZEPTEMBER",
    "OKTÓBER",
    "NOVEMBER",
    "DECEMBER",
  ];

  return (
    <div className="flex flex-col" style={{ backgroundColor }}>
      {/* Header image display */}
      <ImageCropping aspect={printedA3 ? 4 / 3 : 16 / 9} />
      <div className="p-4">
        <div
          className="text-center text-4xl font-bold mb-2"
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
          <div className="grid grid-cols-7 ">
            {weekdays.map((day, index) => (
              <div
                key={index}
                className="p-2 text-m  text-center"
                style={{ color: dayBoxFontColor }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7">
            {weeks.map((week, weekIndex) =>
              week.map((day, dayIndex) => (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  className={`border border-gray-200 p-2 ${
                    !isSameMonth(day, monthStart) ? "opacity-50" : ""
                  }`}
                  style={{
                    height: (printedA3 ? 540 : 460) / weeks.length,
                  }}
                >
                  <div className="flex justify-between">
                    <span style={{ color: dayBoxFontColor }}>
                      {format(day, "d")}
                    </span>
                  </div>
                  {/* Space for notes - empty in this version */}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonthlyPlanner;
