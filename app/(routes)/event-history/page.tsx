"use client";

import { FileClock } from "lucide-react";
import { Heading } from "@/app/(routes)/_components/heading";
import EventGrid from "./EventGrid";

const EventHistoryPage = () => {
  return (
    <div>
      <div className="flex items-center gap-x-3 mr-auto pl-4">
        <FileClock className="w-10 h-10 text-primary" />
        <div>
          <Heading
            title="Event History"
            description="View your event participation history."
          />
        </div>
      </div>
      <div className="px-4 lg:px-8 space-y-4 pt-4">
        {/* Placeholder for future event history content */}
        
        <EventGrid></EventGrid>
      </div>
    </div>
  );
};

export default EventHistoryPage;
