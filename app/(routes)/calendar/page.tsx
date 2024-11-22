"use client";

<<<<<<< HEAD
import { CalendarDays } from "lucide-react";
import { Heading } from "@/app/(routes)/_components/heading";
import useAuthState from "@/hooks/useAuthState";
import { Spinner } from "@/components/spinner";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/solid";
import {
  add,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isEqual,
<<<<<<< HEAD
  isSameMonth,
  isToday,
  parse,
  startOfToday,
} from "date-fns";
import { Fragment, useState, useEffect } from "react";
import { getFirestore, collection, getDocs } from "firebase/firestore";

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
}
=======
import { useState, useEffect } from "react";
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
>>>>>>> 7dc96ad32335ad4ef6f16bf659b80be2cfbcdef2

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

const ParkingMapPage = () => {
  const { userData, loading } = useAuthState();

  if (loading) {
    return (
      <div className="flex items-center justify-center absolute inset-y-0 h-full w-full bg-background/80 z-50 md:pr-56">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <>
      {!loading && userData !== null && (
        <div>
          <div className="flex items-center gap-x-3 mr-auto pl-4">
            <CalendarDays className="w-16 h-16 text-primary" />
            <div>
              <Heading
                title="Calendar"
                description="CIT-U's Event Calendar for School Year 2024-2025"
              />
            </div>
          </div>
          <CalendarComponent />
        </div>
      )}
    </>
  );
};

const CalendarComponent = () => {
  let today = startOfToday();
  let [selectedDay, setSelectedDay] = useState(today);
  let [currentMonth, setCurrentMonth] = useState(format(today, "MMM-yyyy"));
  let firstDayCurrentMonth = parse(currentMonth, "MMM-yyyy", new Date());
  let [transitioning, setTransitioning] = useState(false);

  // Alignment logic to place the first day of the month correctly
  let startDayOfWeek = getDay(firstDayCurrentMonth);
  let days = eachDayOfInterval({
    start: firstDayCurrentMonth,
    end: endOfMonth(firstDayCurrentMonth),
  });

  const [events, setEvents] = useState<Event[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  const [showModal, setShowModal] = useState(false); // New code
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      const firestore = getFirestore();
      const eventCollection = collection(firestore, "event");
      const eventSnapshot = await getDocs(eventCollection);
      
      const eventList = eventSnapshot.docs.map(doc => {
        const data = doc.data() as Partial<Event>;

        return {
          id: doc.id,
          title: data.title || "Untitled Event",
          description: data.description || "No description available",
          date: data.date || "No date provided",
        };
      });

      setEvents(eventList);
      setLoadingEvents(false);
    };

    fetchEvents();
  }, []);

  function previousMonth() {
    setTransitioning(true);
    setTimeout(() => {
      let firstDayNextMonth = add(firstDayCurrentMonth, { months: -1 });
      setCurrentMonth(format(firstDayNextMonth, "MMM-yyyy"));
      setTransitioning(false);
    }, 400);
  }

  function nextMonth() {
    setTransitioning(true);
    setTimeout(() => {
      let firstDayNextMonth = add(firstDayCurrentMonth, { months: 1 });
      setCurrentMonth(format(firstDayNextMonth, "MMM-yyyy"));
      setTransitioning(false);
    }, 400);
  }

  const filteredEvents = events.filter(
    (event) =>
      format(new Date(event.date), "yyyy-MM-dd") ===
      format(selectedDay, "yyyy-MM-dd")
  );

  const hasEvent = (day: Date) => {
    return events.some(
      (event) =>
        format(new Date(event.date), "yyyy-MM-dd") ===
        format(day, "yyyy-MM-dd")
    );
  };

  const handleJoinEvent = (eventId: string) => {
    setSelectedEventId(eventId); // New code
    setShowModal(true); // New code
  };

  // New code: Confirm and Cancel event joining
  const handleConfirm = () => {
    console.log("User confirmed joining the event with ID:", selectedEventId);
    setShowModal(false);
    setSelectedEventId(null);
  };

  const handleCancel = () => {
    setShowModal(false);
    setSelectedEventId(null);
  };

  return (
    <div className="pt-16">
      <div className="max-w-full px-4 mx-auto sm:px-7 md:max-w-full md:px-6">
        <div className="md:grid md:grid-cols-2 md:divide-x md:divide-gray-200">
          <div className="md:pr-14">
            <div className="flex items-center">
              <h2 className="flex-auto items-center text-3xl font-semibold text:primary">
                {format(firstDayCurrentMonth, "MMMM yyyy")}
              </h2>
              <button
                type="button"
                onClick={previousMonth}
                className="-my-1.5 flex flex-none items-center justify-center p-1.5 text-gray-400 hover:text-gray-500"
              >
                <span className="sr-only">Previous month</span>
                <ChevronLeftIcon className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                onClick={nextMonth}
                type="button"
                className="-my-1.5 -mr-1.5 ml-2 flex flex-none items-center justify-center p-1.5 text-gray-400 hover:text-gray-500"
              >
                <span className="sr-only">Next month</span>
                <ChevronRightIcon className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div
              className={classNames(
                "grid grid-cols-7 mt-10 text-xs leading-6 text-center text-gray-500",
                transitioning ? "transition-opacity duration-400 opacity-0" : "transition-opacity duration-400 opacity-100"
              )}
            >
              <div>S</div>
              <div>M</div>
              <div>T</div>
              <div>W</div>
              <div>T</div>
              <div>F</div>
              <div>S</div>
            </div>
            <div
              className={classNames(
                "grid grid-cols-7 mt-2 text-base md:text-lg text",
                transitioning ? "transition-opacity duration-400 opacity-0" : "transition-opacity duration-400 opacity-100"
              )}
            >
              {[...Array(startDayOfWeek)].map((_, index) => (
                <div key={index}></div>
              ))}

              {days.map((day, dayIdx) => (
                <div key={day.toString()} className="py-5">
                  <button
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={classNames(
                      isToday(day)
                        ? "bg-blue-500 text-white dark:bg-blue-700 dark:text-white"
                        : isSameMonth(day, firstDayCurrentMonth)
                        ? "text-gray-900 dark:text-gray-400"
                        : "text-gray-400 dark:text-gray-600",
                      isEqual(day, selectedDay)
                        ? "bg-blue-600 text-white dark:bg-blue-900 dark:text-white"
                        : "",
                      hasEvent(day)
                        ? "bg-red-500 text-white"
                        : "",
                      "mx-auto flex h-8 w-8 items-center justify-center rounded-full"
                    )}
                  >
                    <time dateTime={format(day, "yyyy-MM-dd")}>
                      {format(day, "d")}
                    </time>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <section className="mt-12 md:mt-0 md:pl-14">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Schedule for{" "}
              <time dateTime={format(selectedDay, "yyyy-MM")}>
                {format(selectedDay, "MMM yyyy")}
              </time>
            </h2>

            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {format(selectedDay, "eeee, MMMM do, yyyy")}
            </p>

            {loadingEvents ? (
              <p>Loading events...</p>
            ) : filteredEvents.length > 0 ? (
              <ol className="mt-4 space-y-1 text-sm leading-6 text-gray-500">
                {filteredEvents.map((event) => (
                  <li key={event.id} className="flex items-start space-x-4">
                    <div>
                      <p className="text-3xl font=regular mb-3 text-gray-900 dark:text-gray-100">
                        {event.title}
                      </p>
                      <p className="text-base text-justify text-gray-600 dark:text-gray-400 line-clamp-3 leading-relaxed max-w-xl">
                        {event.description}
                      </p>
                      <p className="text-gray-400 dark:text-gray-500 text-sm">
                        {event.time}
                      </p>
                      {["Founder's Day", "Civil Engineering Acquaintance Party"]
                        .includes(event.title.trim()) && (
                             <button
                               onClick={() => handleJoinEvent(event.id)}
                                className="mt-5 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                                 >
                               Join Now
                                  </button>
                              )}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className= "mb-20">No events scheduled for today.</p>
            )}
          </section>
        </div>
      </div>
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-75 z-50">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-lg max-w-md mx-auto">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Confirmation 
            </h2>
            <p className="text-gray-700 dark:text-gray-300 mb-6">
              Are you sure you want to join this event?
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-white rounded hover:bg-gray-400"
              >
                No
              </button>
              <button
                onClick={handleConfirm}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


export default CalendarComponent;
