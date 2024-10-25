"use client";

import { CalendarDays } from "lucide-react";
import { Heading } from "@/app/(routes)/_components/heading";
import useAuthState from "@/hooks/useAuthState";
import { Spinner } from "@/components/spinner";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/solid";
import { add, eachDayOfInterval, endOfMonth, format, getDay, isEqual, isToday, parse, startOfToday } from "date-fns";
import { useState, useEffect } from "react";
import { getFirestore, collection, getDocs } from "firebase/firestore";

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
}

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

const CalendarComponent = () => {
  const { userData, loading } = useAuthState();
  const [selectedDay, setSelectedDay] = useState(startOfToday());
  const [currentMonth, setCurrentMonth] = useState(format(startOfToday(), "MMMM yyyy"));
  const firstDayCurrentMonth = parse(currentMonth, "MMMM yyyy", new Date());
  const days = eachDayOfInterval({
    start: firstDayCurrentMonth,
    end: endOfMonth(firstDayCurrentMonth),
  });
  const [events, setEvents] = useState<Event[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      const firestore = getFirestore();
      const eventCollection = collection(firestore, "events");
      const eventSnapshot = await getDocs(eventCollection);
      const eventList = eventSnapshot.docs.map(doc => {
        const data = doc.data() as Partial<Event>;
        return {
          id: doc.id,
          title: data.title || "Untitled Event",
          description: data.description || "No description available",
          date: data.date || "No date provided",
          time: data.time || "All day",
        };
      });
      setEvents(eventList);
      setLoadingEvents(false);
    };
    fetchEvents();
  }, []);

  if (loading) {
    return <Spinner size="lg" />;
  }

  return (
    <div className="pt-16">
      <div className="max-w-full px-4 mx-auto sm:px-7 md:max-w-full md:px-6">
        <div className="md:grid md:grid-cols-2 md:divide-x md:divide-gray-200">
          <div className="md:pr-14">
            <div className="flex items-center">
              <CalendarDays className="w-16 h-16 text-primary" />
              <Heading title="Calendar" description="CIT-U's Event Calendar for School Year 2024-2025" />
              {/* Display current month name */}
              <div className="ml-4 text-lg font-bold">{currentMonth}</div>
            </div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentMonth(format(add(firstDayCurrentMonth, { months: -1 }), "MMMM yyyy"))}
                className="p-1.5 text-gray-400 hover:text-gray-500"
                aria-label="Previous month"
              >
                <ChevronLeftIcon className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentMonth(format(add(firstDayCurrentMonth, { months: 1 }), "MMMM yyyy"))}
                className="p-1.5 text-gray-400 hover:text-gray-500"
                aria-label="Next month"
              >
                <ChevronRightIcon className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-xs leading-6 text-center text-gray-500">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => <div key={day}>{day}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {days.map((day, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedDay(day)}
                  className={classNames(
                    "py-2 rounded-full",
                    isToday(day) ? "text-white bg-blue-500" : "text-gray-900",
                    isEqual(day, selectedDay) ? "ring-2 ring-blue-500" : ""
                  )}
                  aria-label={`Select ${format(day, "MMMM do, yyyy")}`}
                >
                  {format(day, "d")}
                </button>
              ))}
            </div>
          </div>
          <div className="md:pl-14">
            <h2 className="font-semibold text-gray-900">Events on {format(selectedDay, "MMMM do yyyy")}</h2>
            {loadingEvents ? (
              <p>Loading...</p>
            ) : events.length > 0 ? (
              <ul className="space-y-4">
                {events.filter(event => format(new Date(event.date), "yyyy-MM-dd") === format(selectedDay, "yyyy-MM-dd")).map(event => (
                  <li key={event.id} className="p-2 rounded-lg shadow">
                    <h3 className="text-lg font-semibold">{event.title}</h3>
                    <p className="text-sm">{event.description}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No events scheduled for this day.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarComponent;
