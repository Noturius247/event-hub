"use client";

import { useState, useEffect } from "react";
import { FileClock } from "lucide-react";
import EventGrid from "./EventGrid";
import { Spinner } from "@/components/spinner";

// Localized Heading Component for EventHistoryPage
const LocalHeading = ({ title, description }: { title: string; description: string }) => (
  <div>
    <h1 className="text-2xl font-bold text-red-500">{title}</h1>
    <p className="mt-1 text-sm text-gray-600">{description}</p>
  </div>
);

const EventHistoryPage = () => {
  const [loading, setLoading] = useState(true);

  // Simulate data fetching
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2000); // Example loading time
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative min-h-screen">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/70 z-50">
          <Spinner size="lg" />
        </div>
      )}
      <div className={`${loading ? "blur-sm" : ""}`}>
        <div className="flex items-center gap-x-3 mr-auto pl-4">
          <FileClock className="w-10 h-10 text-red-400" />
          <div>
            {/* Using the localized Heading component */}
            <LocalHeading
              title="Event History"
              description="View your event participation history."
            />
          </div>
        </div>
        <div className="px-4 lg:px-8 space-y-4 pt-4">
          {/* Placeholder for future event history content */}
          <EventGrid />
        </div>
      </div>
    </div>
  );
};

export default EventHistoryPage;
