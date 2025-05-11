
import React, { useState, useRef, useEffect } from 'react';
import { usePlannerContext } from '@/contexts/PlannerContext';
import { format, startOfMonth, endOfMonth, eachWeekOfInterval, startOfWeek, endOfWeek, eachDayOfInterval, getWeek } from 'date-fns';
import { Button } from '@/components/ui/button';

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const weekdayTranslations: Record<string, string> = {
  'Monday': 'HÉTFŐ',
  'Tuesday': 'KEDD',
  'Wednesday': 'SZERDA',
  'Thursday': 'CSÜTÖRTÖK',
  'Friday': 'PÉNTEK',
  'Saturday': 'SZOMBAT',
  'Sunday': 'VASÁRNAP'
};

// Function to get the week number - using our own implementation instead of conflicting with date-fns
const calculateWeekNumber = (date: Date): number => {
  const startDate = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000));
  return Math.ceil((days + startDate.getDay() + 1) / 7);
};

const WeeklyPlanner: React.FC = () => {
  const { currentMonth, currentYear, notes, updateNote } = usePlannerContext();
  const [selectedWeekIndex, setSelectedWeekIndex] = useState(0);
  const textareaRefs = useRef<(HTMLTextAreaElement | null)[]>([]);

  // Get the current month's start and end dates
  const monthStart = startOfMonth(new Date(currentYear, currentMonth));
  const monthEnd = endOfMonth(monthStart);

  // Get all weeks in the current month
  const weeksInMonth = eachWeekOfInterval(
    { start: monthStart, end: monthEnd },
    { weekStartsOn: 1 } // Week starts on Monday
  );

  // Get the days for the selected week
  const selectedWeekStart = weeksInMonth[selectedWeekIndex];
  const selectedWeekEnd = endOfWeek(selectedWeekStart, { weekStartsOn: 1 });
  
  const weekNumber = calculateWeekNumber(selectedWeekStart);
  
  const daysInSelectedWeek = eachDayOfInterval({
    start: selectedWeekStart,
    end: selectedWeekEnd,
  });

  // Initialize textarea refs for the current week
  useEffect(() => {
    textareaRefs.current = textareaRefs.current.slice(0, weekdays.length);
  }, [selectedWeekIndex]);

  // Generate month name in capital letters for the sidebar
  const monthName = format(new Date(currentYear, currentMonth), 'MMM').toUpperCase();

  const bgColorClass = `bg-planner-${format(new Date(currentYear, currentMonth), 'MMM').toLowerCase()}`;

  return (
    <div className="flex flex-col">
      {/* Week selector */}
      <div className="flex justify-between p-4">
        <Button
          variant="outline"
          className="text-planner-navy"
          onClick={() => setSelectedWeekIndex(prev => Math.max(0, prev - 1))}
          disabled={selectedWeekIndex === 0}
        >
          Previous Week
        </Button>
        <span className="text-lg font-semibold text-planner-navy">
          Week {weekNumber}
        </span>
        <Button
          variant="outline"
          className="text-planner-navy"
          onClick={() => setSelectedWeekIndex(prev => Math.min(weeksInMonth.length - 1, prev + 1))}
          disabled={selectedWeekIndex === weeksInMonth.length - 1}
        >
          Next Week
        </Button>
      </div>

      {/* Weekly planner grid */}
      <div className="grid grid-cols-8 gap-2 p-4 rounded-lg">
        {/* Month sidebar */}
        <div className={`flex flex-col items-center justify-between p-6 rounded-lg text-planner-navy ${bgColorClass}`}>
          <div className="text-8xl font-bold tracking-tighter">{monthName}</div>
          <div className="text-2xl mt-4">HÉT</div>
          <div className="text-4xl font-bold mt-2">{weekNumber}</div>
        </div>

        {/* Days of the week */}
        {daysInSelectedWeek.map((day, index) => {
          const dayName = format(day, 'EEEE');
          const dayNumber = format(day, 'd');
          const noteKey = `${currentYear}-${currentMonth}-${weekNumber}-${index}`;
          
          return (
            <div 
              key={index} 
              className="flex flex-col bg-white rounded-lg border border-gray-200 overflow-hidden"
            >
              <div className="flex justify-between items-center p-2 border-b border-gray-200">
                <span className="text-lg font-bold text-planner-navy">{weekdayTranslations[dayName]}</span>
                <div className="border border-planner-navy w-6 h-6 flex items-center justify-center rounded">
                  <span className="text-sm">{dayNumber}</span>
                </div>
              </div>
              <textarea
                ref={el => textareaRefs.current[index] = el}
                className="flex-grow p-2 text-sm outline-none resize-none min-h-[150px]"
                placeholder="Notes for the day..."
                value={notes[noteKey] || ''}
                onChange={(e) => updateNote(noteKey, e.target.value)}
              />
            </div>
          );
        })}

        {/* Notes section */}
        <div className="flex flex-col bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="p-2 border-b border-gray-200">
            <span className="text-lg font-bold text-planner-navy">JEGYZETEK:</span>
          </div>
          <textarea
            className="flex-grow p-2 text-sm outline-none resize-none min-h-[150px]"
            placeholder="Weekly notes..."
            value={notes[`${currentYear}-${currentMonth}-${weekNumber}-notes`] || ''}
            onChange={(e) => updateNote(`${currentYear}-${currentMonth}-${weekNumber}-notes`, e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};

export default WeeklyPlanner;
