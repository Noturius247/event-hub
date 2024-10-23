"use client";

import { Heading } from "@/app/(routes)/_components/heading";

const CalendarPage = () => {
  return (
    <div className="p-4">
      <div className="flex items-center gap-x-3 mr-auto pl-4">
        <Heading title="Calendar" description="View your schedule and events." />
      </div>
      {/* Placeholder for future calendar components */}
      <div className="pt-4 flex justify-center items-center">
        <p>Calendar component will go here.</p>
      </div>
    </div>
  );
};

export default CalendarPage;
