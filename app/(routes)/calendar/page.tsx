"use client";

import { CalendarDays, PlusCircle } from "lucide-react";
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
  parseISO,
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

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
  label?: string; // Added label field
}

const CalendarComponent = () => {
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
    label: "",
  });
  const [editEventId, setEditEventId] = useState<string | null>(null);
  const [updatedEvent, setUpdatedEvent] = useState({
    title: "",
    description: "",
    time: "",
    date: "",
    label: "",
  });
  const [showModal, setShowModal] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const startDayOffset = getDay(firstDayCurrentMonth);

  const days = eachDayOfInterval({
    start: firstDayCurrentMonth,
    end: endOfMonth(firstDayCurrentMonth),
  });

  const fetchEvents = async () => {
    try {
      setLoadingEvents(true);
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
          label: data.label || "No label",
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
        label: "",
      });
      fetchEvents();
    } catch (error) {
      console.error("Error creating event: ", error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewEvent((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setUpdatedEvent((prev) => ({ ...prev, [name]: value }));
  };

  const changeMonth = (offset: number) => {
    const newDate = add(firstDayCurrentMonth, { months: offset });
    setFirstDayCurrentMonth(newDate);
    setCurrentMonth(format(newDate, "MMMM yyyy"));
  };

  const saveUpdatedEvent = async (id: string) => {
    try {
      const firestore = getFirestore();
      const eventDoc = doc(firestore, "event", id);
      await updateDoc(eventDoc, updatedEvent);
      setEditEventId(null);
      setUpdatedEvent({ title: "", description: "", time: "", date: "", label: "" });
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

  const handleJoinEvent = (eventId: string) => {
    setSelectedEventId(eventId);
    setShowModal(true);
  };

  const handleConfirm = async () => {
    const event = events.find((event) => event.id === selectedEventId);
    if (event) {
      console.log("Joined event:", event);
    }
    setSelectedEventId(null);
    setShowModal(false);
  };

  const handleCancel = () => {
    setSelectedEventId(null);
    setShowModal(false);
  };

  const handleEditEvent = (event: Event) => {
    setEditEventId(event.id);
    setUpdatedEvent({
      title: event.title,
      description: event.description,
      time: event.time || "",
      date: event.date,
      label: event.label || "",
    });
  };

  return (
    <div className="min-h-screen bg from-gray-100 via-gray-200 to-white dark:from-gray-800 dark:via-gray-900 dark:to-black text-black dark:text-white">
      {loadingEvents && <Spinner size="lg" />}
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <div className="flex items-center">
            <CalendarDays className="w-12 h-12 text-blue-500 mr-4" />
            <div>
              <h1 className="text-4xl font-bold text-blue-800 dark:text-white">My Calendar</h1>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                Select a date to view events.
              </p>
            </div>
          </div>
        </div>

        {/* Calendar Panel */}
        <div className="mb-6 shadow-xl rounded-lg bg-gradient-to-r from-blue-700 to-blue-900 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold text-white">{currentMonth}</h2>
            <div className="flex space-x-4">
              <button
                onClick={() => changeMonth(-1)}
                title="Previous Month"
                aria-label="Go to previous month"
                className="p-2"
              >
                <ChevronLeftIcon className="w-8 h-8 text-white" />
              </button>
              <button
                onClick={() => changeMonth(1)}
                title="Next Month"
                aria-label="Go to next month"
                className="p-2"
              >
                <ChevronRightIcon className="w-8 h-8 text-white" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 text-center mt-4 text-white">
            {["S", "M", "T", "W", "T", "F", "S"].map((day) => (
              <div key={day} className="font-semibold">
                {day}
              </div>
            ))}
            {Array.from({ length: startDayOffset }).map((_, index) => (
              <div key={`blank-${index}`} />
            ))}
            {days.map((day) => (
              <button
                key={day.toString()}
                onClick={() => setSelectedDay(day)}
                aria-label={`Select ${format(day, "MMMM do yyyy")}`}
                className={`py-2 transition-all duration-200 rounded-lg ${
                  isToday(day) ? "bg-blue-600 text-white" : ""
                } ${
                  isEqual(day, selectedDay) ? "ring-4 ring-blue-300" : "hover:bg-blue-400"
                }`}
              >
                {format(day, "d")}
              </button>
            ))}
          </div>
        </div>

        {/* Events Panel */}
        <div className="p-6 shadow-xl rounded-lg bg-white dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">
              Events on {format(selectedDay, "MMMM do yyyy")}
            </h2>
            <div
              className="w-8 h-8 text-blue-500 cursor-pointer hover:scale-110 transition-transform"
              title="Add New Event"
              aria-label="Add new event"
              onClick={() => setShowAddEventForm(!showAddEventForm)}
            >
              <PlusCircle />
            </div>
          </div>
          {showAddEventForm && (
            <div className="mt-4">
              {/* Add Event Form */}
              <div className="form-group">
                <label htmlFor="title" className="block font-medium text-gray-700 dark:text-gray-300">
                  Event Title
                </label>
                <input
                  id="title"
                  type="text"
                  name="title"
                  placeholder="Enter event title"
                  title="Event Title"
                  value={newEvent.title}
                  onChange={handleInputChange}
                  className="block w-full p-3 border rounded mt-2 shadow-md dark:bg-gray-900 dark:text-white"
                />
              </div>
              <div className="form-group">
                <label htmlFor="description" className="block font-medium text-gray-700 dark:text-gray-300">
                  Event Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  placeholder="Enter event description"
                  title="Event Description"
                  value={newEvent.description}
                  onChange={handleInputChange}
                  className="block w-full p-3 border rounded mt-2 shadow-md dark:bg-gray-900 dark:text-white"
                />
              </div>
              <div className="form-group">
                <label htmlFor="date" className="block font-medium text-gray-700 dark:text-gray-300">
                  Event Date
                </label>
                <input
                  id="date"
                  type="date"
                  name="date"
                  title="Event Date"
                  value={newEvent.date}
                  onChange={handleInputChange}
                  className="block w-full p-3 border rounded mt-2 shadow-md dark:bg-gray-900 dark:text-white"
                />
              </div>
              <div className="form-group">
                <label htmlFor="time" className="block font-medium text-gray-700 dark:text-gray-300">
                  Event Time
                </label>
                <input
                  id="time"
                  type="text"
                  name="time"
                  placeholder="Enter event time (e.g., 10:00 AM)"
                  title="Event Time"
                  value={newEvent.time}
                  onChange={handleInputChange}
                  className="block w-full p-3 border rounded mt-2 shadow-md dark:bg-gray-900 dark:text-white"
                />
              </div>
              <div className="form-group">
                <label htmlFor="label" className="block font-medium text-gray-700 dark:text-gray-300">
                  Event Label
                </label>
                <select
                  id="label"
                  name="label"
                  value={newEvent.label}
                  onChange={handleInputChange}
                  className="block w-full p-3 border rounded mt-2 shadow-md dark:bg-gray-900 dark:text-white"
                >
                  <option value="">Select a label</option>
                  <option value="Work">Work</option>
                  <option value="Personal">Personal</option>
                  <option value="Meeting">Meeting</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <button
                onClick={createEvent}
                aria-label="Save new event"
                className="px-6 py-3 mt-4 bg-gradient-to-r from-green-400 to-blue-500 text-white rounded hover:shadow-lg transition-all duration-200"
              >
                Add Event
              </button>
            </div>
          )}
          <ul className="mt-4 space-y-4">
            {events
              .filter((event) => {
                if (!event.date) {
                  console.warn("Event missing date:", event);
                  return false;
                }
                try {
                  return (
                    format(parseISO(event.date), "yyyy-MM-dd") === format(selectedDay, "yyyy-MM-dd")
                  );
                } catch (error) {
                  console.error("Invalid event date:", event.date, error);
                  return false;
                }
              })
              .map((event) => (
                <li
                  key={event.id}
                  className="p-4 border rounded-lg shadow-md bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800"
                >
                  {editEventId === event.id ? (
                    <div>
                      <div className="form-group">
                        <label htmlFor="title" className="block font-medium text-gray-700 dark:text-gray-300">
                          Event Title
                        </label>
                        <input
                          id="title"
                          type="text"
                          name="title"
                          placeholder="Enter event title"
                          title="Event Title"
                          value={updatedEvent.title}
                          onChange={handleUpdateChange}
                          className="block w-full p-3 border rounded mt-2 shadow-md dark:bg-gray-900 dark:text-white"
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="description" className="block font-medium text-gray-700 dark:text-gray-300">
                          Event Description
                        </label>
                        <textarea
                          id="description"
                          name="description"
                          placeholder="Enter event description"
                          title="Event Description"
                          value={updatedEvent.description}
                          onChange={handleUpdateChange}
                          className="block w-full p-3 border rounded mt-2 shadow-md dark:bg-gray-900 dark:text-white"
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="date" className="block font-medium text-gray-700 dark:text-gray-300">
                          Event Date
                        </label>
                        <input
                          id="date"
                          type="date"
                          name="date"
                          title="Event Date"
                          value={updatedEvent.date}
                          onChange={handleUpdateChange}
                          className="block w-full p-3 border rounded mt-2 shadow-md dark:bg-gray-900 dark:text-white"
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="time" className="block font-medium text-gray-700 dark:text-gray-300">
                          Event Time
                        </label>
                        <input
                          id="time"
                          type="text"
                          name="time"
                          placeholder="Enter event time (e.g., 10:00 AM)"
                          title="Event Time"
                          value={updatedEvent.time}
                          onChange={handleUpdateChange}
                          className="block w-full p-3 border rounded mt-2 shadow-md dark:bg-gray-900 dark:text-white"
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="label" className="block font-medium text-gray-700 dark:text-gray-300">
                          Event Label
                        </label>
                        <select
                          id="label"
                          name="label"
                          value={updatedEvent.label}
                          onChange={handleUpdateChange}
                          className="block w-full p-3 border rounded mt-2 shadow-md dark:bg-gray-900 dark:text-white"
                        >
                          <option value="">Select a label</option>
                          <option value="Work">Work</option>
                          <option value="Personal">Personal</option>
                          <option value="Meeting">Meeting</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <button
                        onClick={() => saveUpdatedEvent(event.id)}
                        aria-label="Save updated event"
                        className="px-6 py-3 mt-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded hover:shadow-lg transition-all duration-200"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <>
                      <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">
                        {event.title} ({event.label})
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">{event.description}</p>
                      <p className="text-gray-700 dark:text-gray-300">
                        {event.date} {event.time}
                      </p>
                      <div className="flex space-x-4 mt-2">
                        <button
                          onClick={() => handleEditEvent(event)}
                          aria-label="Edit event"
                          className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteEvent(event.id)}
                          aria-label="Delete event"
                          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                        >
                          Delete
                        </button>
                        <button
                          onClick={() => handleJoinEvent(event.id)}
                          aria-label="Join event"
                          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                        >
                          Join
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
          </ul>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">Confirmation</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Are you sure you want to join this event?
            </p>
            <div className="flex justify-end space-x-4 mt-6">
              <button
                onClick={handleCancel}
                aria-label="Cancel joining event"
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 transition-colors"
              >
                No
              </button>
              <button
                onClick={handleConfirm}
                aria-label="Confirm joining event"
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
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
