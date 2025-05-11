
import { usePlannerContext, PlannerProvider } from '@/contexts/PlannerContext';
import MonthHeader from '@/components/MonthHeader';
import WeeklyPlanner from '@/components/WeeklyPlanner';
import { format } from 'date-fns';

const PlannerApp = () => {
  const { currentMonth } = usePlannerContext();
  
  // Determine the background color class based on the current month
  const bgColorClass = `bg-planner-${format(new Date(2023, currentMonth), 'MMM').toLowerCase()}`;
  
  return (
    <div className={`min-h-screen ${bgColorClass} p-4`}>
      <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
        <MonthHeader />
        <WeeklyPlanner />
      </div>
    </div>
  );
};

const Index = () => {
  return (
    <PlannerProvider>
      <PlannerApp />
    </PlannerProvider>
  );
};

export default Index;
