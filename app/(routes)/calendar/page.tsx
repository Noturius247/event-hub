"use client";

import { CalendarDays, PlusCircle } from "lucide-react";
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
  isToday,
  parse,
  startOfToday,
} from "date-fns";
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
// Heading Component
interface HeadingProps {
  title: string;
  description: string;
  titleColor?: string;
  descriptionColor?: string;
}

const Heading: React.FC<HeadingProps> = ({
  title,
  description,
  titleColor = "text-gray-900",
  descriptionColor = "text-gray-600",
}) => (
  <div>
    <h1 className={`text-2xl font-bold ${titleColor}`}>{title}</h1>
    <p className={`mt-1 text-sm ${descriptionColor}`}>{description}</p>
  </div>
);

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
}

const CalendarComponent = () => {
  const { userData, loading } = useAuthState();
  const [selectedDay, setSelectedDay] = useState(startOfToday());
  const [currentMonth, setCurrentMonth] = useState(format(startOfToday(), "MMMM yyyy"));
  const [firstDayCurrentMonth, setFirstDayCurrentMonth] = useState(
    parse(currentMonth, "MMMM yyyy", new Date())
  );
  const [events, setEvents] = useState<Event[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [showAddEventForm, setShowAddEventForm] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    time: "",
    date: format(selectedDay, "yyyy-MM-dd"),
  });
  const [editEventId, setEditEventId] = useState<string | null>(null);
  const [updatedEvent, setUpdatedEvent] = useState({
    title: "",
    description: "",
    time: "",
    date: "",
  });

  const startDayOffset = getDay(firstDayCurrentMonth);

  const days = eachDayOfInterval({
    start: firstDayCurrentMonth,
    end: endOfMonth(firstDayCurrentMonth),
  });

  const fetchEvents = async () => {
    try {
      const firestore = getFirestore();
      const eventCollection = collection(firestore, "event");
      const eventSnapshot = await getDocs(eventCollection);
      const eventList = eventSnapshot.docs.map((doc) => {
        const data = doc.data() as Partial<Event>;
        return {
          id: doc.id,
          title: data.title || "Untitled Event",
          description: data.description || "No description available",
          date: data.date || "",
          time: data.time || "All day",
        };
      });
      setEvents(eventList);
    } catch (error) {
      console.error("Error fetching events: ", error);
    } finally {
      setLoadingEvents(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [currentMonth]);

  const createEvent = async () => {
    try {
      const firestore = getFirestore();
      const eventCollection = collection(firestore, "event");
      await addDoc(eventCollection, newEvent);
      setShowAddEventForm(false);
      setNewEvent({
        title: "",
        description: "",
        time: "",
        date: format(selectedDay, "yyyy-MM-dd"),
      });
      fetchEvents();
    } catch (error) {
      console.error("Error creating event: ", error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewEvent((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setUpdatedEvent((prev) => ({ ...prev, [name]: value }));
  };

  const startEditEvent = (event: Event) => {
    setEditEventId(event.id);
    setUpdatedEvent({
      title: event.title,
      description: event.description,
      date: event.date,
      time: event.time || "",
    });
  };

  const saveUpdatedEvent = async (id: string) => {
    try {
      const firestore = getFirestore();
      const eventDoc = doc(firestore, "event", id);
      await updateDoc(eventDoc, updatedEvent);
      setEditEventId(null);
      fetchEvents();
    } catch (error) {
      console.error("Error updating event: ", error);
    }
  };

  const deleteEvent = async (id: string) => {
    try {
      const firestore = getFirestore();
      const eventDoc = doc(firestore, "event", id);
      await deleteDoc(eventDoc);
      fetchEvents();
    } catch (error) {
      console.error("Error deleting event: ", error);
    }
  };

  const isValidDate = (date: string) => {
    const parsedDate = new Date(date);
    return !isNaN(parsedDate.getTime());
  };

  const changeMonth = (monthsToAdd: number) => {
    const newFirstDay = add(firstDayCurrentMonth, { months: monthsToAdd });
    setFirstDayCurrentMonth(newFirstDay);
    setCurrentMonth(format(newFirstDay, "MMMM yyyy"));
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-800 text-black dark:text-gray-200 p-6">
      {(loading || loadingEvents) && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/70 dark:bg-gray-900/70 z-50">
          <Spinner size="lg" />
        </div>
      )}
      <div className="flex items-center space-x-4 mb-8">
        <CalendarDays className="w-16 h-16 text-yellow-500" />
        <Heading
          title="Calendar"
          description="Select a date to view events"
          titleColor="text-yellow-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Calendar Panel */}
        <div className="p-6 bg-gray-200 dark:bg-gray-700 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <p className="text-lg font-semibold">{currentMonth}</p>
            <div className="flex items-center space-x-4">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                className="p-2 bg-gray-200 dark:bg-gray-600 rounded-full hover:bg-gray-300 dark:hover:bg-gray-500"
                aria-label="Previous Month"
              >
                <ChevronLeftIcon className="w-6 h-6 text-gray-800 dark:text-gray-200" />
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                className="p-2 bg-gray-200 dark:bg-gray-600 rounded-full hover:bg-gray-300 dark:hover:bg-gray-500"
                aria-label="Next Month"
              >
                <ChevronRightIcon className="w-6 h-6 text-gray-800 dark:text-gray-200" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-xs leading-6 text-center text-gray-600 dark:text-gray-400 mt-4">
            {["S", "M", "T", "W", "T", "F", "S"].map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2 mt-2">
            {Array.from({ length: startDayOffset }).map((_, index) => (
              <div key={`blank-${index}`} className="py-2" />
            ))}
            {days.map((day, index) => (
              <button
                key={index}
                onClick={() => setSelectedDay(day)}
                className={`py-2 rounded-lg hover:scale-105 transition-transform ${
                  isToday(day)
                    ? "bg-blue-500 text-white"
                    : "text-gray-600 dark:text-gray-300"
                } ${
                  isEqual(day, selectedDay)
                    ? "ring-2 ring-blue-500"
                    : "hover:ring-1 hover:ring-gray-300 dark:hover:ring-gray-500"
                }`}
              >
                {format(day, "d")}
              </button>
            ))}
          </div>
        </div>

        {/* Events Panel */}
        <div className="p-6 bg-gray-200 dark:bg-gray-700 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Events on {format(selectedDay, "MMMM do yyyy")}
            </h2>
            <PlusCircle
              className="w-6 h-6 text-blue-500 cursor-pointer hover:scale-110 transition-transform"
              onClick={() => setShowAddEventForm(!showAddEventForm)}
            />
          </div>
          {showAddEventForm && (
            <div className="p-4 mt-4 bg-gray-100 dark:bg-gray-600 rounded-lg">
              <h3 className="text-lg font-semibold">Add New Event</h3>
              <label htmlFor="title" className="block mt-2">
                Event Title
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={newEvent.title}
                onChange={handleInputChange}
                className="w-full p-2 mt-1 bg-gray-100 dark:bg-gray-700 rounded"
              />
              <label htmlFor="description" className="block mt-2">
                Event Description
              </label>
              <textarea
                id="description"
                name="description"
                value={newEvent.description}
                onChange={handleInputChange}
                className="w-full p-2 mt-1 bg-gray-100 dark:bg-gray-700 rounded"
              />
              <label htmlFor="date" className="block mt-2">
                Event Date
              </label>
              <input
                type="date"
                id="date"
                name="date"
                value={newEvent.date}
                onChange={handleInputChange}
                className="w-full p-2 mt-1 bg-gray-100 dark:bg-gray-700 rounded"
              />
              <label htmlFor="time" className="block mt-2">
                Event Time
              </label>
              <input
                type="text"
                id="time"
                name="time"
                value={newEvent.time}
                onChange={handleInputChange}
                className="w-full p-2 mt-1 bg-gray-100 dark:bg-gray-700 rounded"
              />
              <button
                onClick={createEvent}
                className="px-4 py-2 mt-4 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
              >
                Add Event
              </button>
            </div>
          )}
          {events.length > 0 ? (
            <ul className="mt-4 space-y-4">
              {events
                .filter(
                  (event) =>
                    isValidDate(event.date) &&
                    format(new Date(event.date), "yyyy-MM-dd") ===
                      format(selectedDay, "yyyy-MM-dd")
                )
                .map((event) => (
                  <li
                    key={event.id}
                    className="p-4 bg-gray-100 dark:bg-gray-600 rounded-lg shadow-md"
                  >
                    <h3 className="text-lg font-semibold">{event.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">{event.description}</p>
                    <button
                      onClick={() => startEditEvent(event)}
                      className="px-3 py-1 mt-2 text-sm border rounded border-gray-400 dark:border-gray-500 hover:bg-gray-300 dark:hover:bg-gray-500"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteEvent(event.id)}
                      className="px-3 py-1 mt-2 ml-2 text-sm text-red-500 border rounded border-red-500 hover:bg-red-100 dark:hover:bg-red-500"
                    >
                      Delete
                    </button>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="mt-4 text-gray-600 dark:text-gray-400">No events scheduled for this day.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalendarComponent;
