"use client";

import { CalendarDays, PlusCircle } from "lucide-react";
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
  isToday,
  parse,
  startOfToday,
} from "date-fns";
import { useState, useEffect } from "react";
import { getFirestore, collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";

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
  const firstDayCurrentMonth = parse(currentMonth, "MMMM yyyy", new Date());
  const days = eachDayOfInterval({
    start: firstDayCurrentMonth,
    end: endOfMonth(firstDayCurrentMonth),
  });
  const [events, setEvents] = useState<Event[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [showAddEventForm, setShowAddEventForm] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: "", description: "", time: "", date: format(selectedDay, "yyyy-MM-dd") });
  const [editEventId, setEditEventId] = useState<string | null>(null);
  const [updatedEvent, setUpdatedEvent] = useState({ title: "", description: "", time: "", date: "" });

  // Calculate blank cells for alignment
  const startDayOffset = getDay(firstDayCurrentMonth);

  // Fetch events from Firestore
  const fetchEvents = async () => {
    try {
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

  // Initial fetch and on current month change
  useEffect(() => {
    fetchEvents();
  }, [currentMonth]);

  const createEvent = async () => {
    const firestore = getFirestore();
    const eventCollection = collection(firestore, "event");
    await addDoc(eventCollection, newEvent);
    setShowAddEventForm(false); // Hide form after submission
    setNewEvent({ title: "", description: "", time: "", date: format(selectedDay, "yyyy-MM-dd") }); // Clear form fields
    fetchEvents();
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
    const firestore = getFirestore();
    const eventDoc = doc(firestore, "event", id);
    await updateDoc(eventDoc, updatedEvent);
    setEditEventId(null); // Exit edit mode
    fetchEvents(); // Refresh events
  };

  const deleteEvent = async (id: string) => {
    const firestore = getFirestore();
    const eventDoc = doc(firestore, "event", id);
    await deleteDoc(eventDoc);
    fetchEvents();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="pt-16">
      <div className="max-w-full px-4 mx-auto sm:px-7 md:max-w-full md:px-6">
        <div className="md:grid md:grid-cols-2 md:divide-x md:divide-gray-200">
          <div className="md:pr-14">
            <div className="flex items-center">
              <CalendarDays className="w-16 h-16 text-primary" />
              <Heading title="Calendar" description="CIT-U's Event Calendar for School Year 2024-2025" />
              <div className="ml-4 text-lg font-bold text-primary">{currentMonth}</div>
            </div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentMonth(format(add(firstDayCurrentMonth, { months: -1 }), "MMMM yyyy"))}
                className="p-1.5 text-gray-400 hover:text-gray-500"
                aria-label="Previous month"
              >
                <ChevronLeftIcon className="w-6 h-6 sm:w-5 sm:h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentMonth(format(add(firstDayCurrentMonth, { months: 1 }), "MMMM yyyy"))}
                className="p-1.5 text-gray-400 hover:text-gray-500"
                aria-label="Next month"
              >
                <ChevronRightIcon className="w-6 h-6 sm:w-5 sm:h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-xs leading-6 text-center text-gray-500">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => <div key={day}>{day}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {/* Blank cells for alignment */}
              {Array.from({ length: startDayOffset }).map((_, index) => (
                <div key={`blank-${index}`} className="py-2" />
              ))}
              {/* Dates of the current month */}
              {days.map((day, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedDay(day)}
                  className={`py-2 rounded-full ${
                    isToday(day) ? "text-white bg-blue-500" : "text-gray-900"
                  } ${isEqual(day, selectedDay) ? "ring-2 ring-blue-500" : ""}`}
                  aria-label={`Select ${format(day, "MMMM do, yyyy")}`}
                >
                  {format(day, "d")}
                </button>
              ))}
            </div>
          </div>
          <div className="md:pl-14">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Events on {format(selectedDay, "MMMM do yyyy")}</h2>
              <PlusCircle
                className="w-6 h-6 text-primary cursor-pointer"
                onClick={() => setShowAddEventForm(!showAddEventForm)}
              />
            </div>
            {showAddEventForm && (
              <div className="p-4 mt-4 bg-gray-100 rounded shadow">
                <h3 className="text-lg font-semibold">Add New Event</h3>
                <label htmlFor="title" className="block mt-2">Event Title</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  placeholder="Enter event title"
                  value={newEvent.title}
                  onChange={handleInputChange}
                  className="w-full p-2 mt-1 border rounded"
                />
                <label htmlFor="description" className="block mt-2">Event Description</label>
                <textarea
                  id="description"
                  name="description"
                  placeholder="Enter event description"
                  value={newEvent.description}
                  onChange={handleInputChange}
                  className="w-full p-2 mt-1 border rounded"
                />
                <label htmlFor="date" className="block mt-2">Event Date</label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={newEvent.date}
                  onChange={handleInputChange}
                  className="w-full p-2 mt-1 border rounded"
                />
                <label htmlFor="time" className="block mt-2">Event Time</label>
                <input
                  type="text"
                  id="time"
                  name="time"
                  placeholder="Enter event time (optional)"
                  value={newEvent.time}
                  onChange={handleInputChange}
                  className="w-full p-2 mt-1 border rounded"
                />
                <button
                  onClick={createEvent}
                  className="px-3 py-1 mt-4 text-white bg-blue-500 rounded hover:bg-blue-600"
                >
                  Add Event
                </button>
              </div>
            )}
            {loadingEvents ? (
              <div className="flex items-center justify-center">
                <Spinner size="default" />
              </div>
            ) : events.length > 0 ? (
              <ul className="space-y-4 mt-4">
                {events
                  .filter(event => format(new Date(event.date), "yyyy-MM-dd") === format(selectedDay, "yyyy-MM-dd"))
                  .map(event => (
                    <li key={event.id} className="p-2 rounded-lg shadow">
                      {editEventId === event.id ? (
                        <div>
                          <label htmlFor="title" className="block mt-2">Title</label>
                          <input
                            type="text"
                            id="title"
                            name="title"
                            value={updatedEvent.title}
                            onChange={handleUpdateChange}
                            className="w-full p-2 mt-1 border rounded"
                          />
                          <label htmlFor="description" className="block mt-2">Description</label>
                          <textarea
                            id="description"
                            name="description"
                            value={updatedEvent.description}
                            onChange={handleUpdateChange}
                            className="w-full p-2 mt-1 border rounded"
                          />
                          <label htmlFor="date" className="block mt-2">Date</label>
                          <input
                            type="date"
                            id="date"
                            name="date"
                            value={updatedEvent.date}
                            onChange={handleUpdateChange}
                            className="w-full p-2 mt-1 border rounded"
                          />
                          <label htmlFor="time" className="block mt-2">Time</label>
                          <input
                            type="text"
                            id="time"
                            name="time"
                            value={updatedEvent.time}
                            onChange={handleUpdateChange}
                            className="w-full p-2 mt-1 border rounded"
                          />
                          <button
                            onClick={() => saveUpdatedEvent(event.id)}
                            className="px-3 py-1 mt-4 text-white bg-blue-500 rounded hover:bg-blue-600"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <>
                          <h3 className="text-lg font-semibold text-primary">{event.title}</h3>
                          <p className="text-sm">{event.description}</p>
                          <button
                            onClick={() => startEditEvent(event)}
                            className="px-3 py-1 border border-gray-400 rounded hover:bg-gray-200 mr-2"
                          >
                            Update
                          </button>
                          <button
                            onClick={() => deleteEvent(event.id)}
                            className="px-3 py-1 border border-red-400 text-red-600 rounded hover:bg-red-100"
                          >
                            Delete
                          </button>
                        </>
                      )}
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
