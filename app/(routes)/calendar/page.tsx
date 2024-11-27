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
  getDoc,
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

  const changeMonth = (offset: number) => { // Add changeMonth function
    const newDate = add(firstDayCurrentMonth, { months: offset });
    setFirstDayCurrentMonth(newDate);
    setCurrentMonth(format(newDate, "MMMM yyyy"));
  };

const [selectedEventId, setSelectedEventId] = useState<string | null>(null); // Add state for selectedEventId
const [showModal, setShowModal] = useState(false);

const handleJoinEvent = (eventId: string) => {
  console.log("Selected Event ID: ", eventId);
  setSelectedEventId(eventId);
  setShowModal(true);
};

  const addEventToHistory = async (eventTitle: string, eventDescription: string, eventDate: string, email: string) => {
    const firestore = getFirestore();
    const eventHistoryRef = collection(firestore, "eventHistory");
  
    try {
      await addDoc(eventHistoryRef, {
      title: eventTitle, // Event title
      description: eventDescription, // Event description
      date: eventDate, // Event date
      email: email, // User who joined the event

      });
      console.log("Event added to history with email");
    } catch (error) {
      console.error("Error adding event to history: ", error);
    }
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

  
  const handleConfirm = async () => {

    if (!selectedEventId || !userData) {
      console.error("Missing event or user ID.");
      return;
    }
  
    try {
      const firestore = getFirestore();
      const eventDoc = doc(firestore, "event", selectedEventId);
      const eventSnapshot = await getDoc(eventDoc);
  
      if (!eventSnapshot.exists()) {
        console.error("Event not found in Firestore:", selectedEventId);
        return;
      }
  
      const eventData = eventSnapshot.data();
      if (!eventData) {
        console.error("Event data is empty or malformed:", eventSnapshot);
        return;
      }
  
      const eventTitle = eventData.title || "No Title";
      const eventDescription = eventData.description || "No Description";
      const eventDate = eventData.date || "No Date";
      const email = userData.email || "No Email";  

      // Call the addEventToHistory function to store the event title
      await addEventToHistory(eventTitle, eventDescription, eventDate, email);
  
      console.log("Event history added successfully.");
    } catch (error) {
      console.error("Failed to write to Firestore:", error);
    }
  };
  ;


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

  const handleCancel = () => {
    setShowModal(false);
    console.log("Modal closed and event history added.");
    setSelectedEventId(null);
  };

  return (
    <div className="pt-16">
      <div className="max-w-full px-4 mx-auto sm:px-7 md:max-w-full md:px-6">
        <div className="md:grid md:grid-cols-2 md:divide-x md:divide-gray-200">
          <div className="md:pr-14">
            <div className="flex items-center gap-x-5 mb-10">
              <CalendarDays className="w-20 h-20 text-primary" />
              <div className="flex justify-between items-center mt-4">
              <Heading title="Calendar" description="CIT-U's Event Calendar for School Year 2024-2025" />
              </div>
              <div className="items-center ml-5 mt-12 text-xl font-bold text-primary ">{currentMonth}</div>
            </div>
            <div className="flex items-center justify-between">

              <button
                type="button"
                onClick={() => changeMonth(-1)}
                className="p-2 bg-gray-200 dark:bg-gray-600 rounded-full hover:bg-gray-300 dark:hover:bg-gray-500"
                aria-label="Previous Month"
              >
                <span className="sr-only">Previous month</span>
                <ChevronLeftIcon className="w-10 h-10" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                className="p-2 bg-gray-200 dark:bg-gray-600 rounded-full hover:bg-gray-300 dark:hover:bg-gray-500"
                aria-label="Next Month"
              >
                <span className="sr-only">Next month</span>
                <ChevronRightIcon className="w-10 h-10" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-5 mb-5 mt-5 text-xs leading-6 text-center text-gray-500">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => <div key={day}>{day}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-5">
              {Array.from({ length: startDayOffset }).map((_, index) => (
                <div key={`blank-${index}`} className="py-2" />
              ))}
              {days.map((day, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedDay(day)}
                  className={`py-2 rounded-full ${isToday(day) ? "text-white bg-blue-500" : "text-gray-00"} ${isEqual(day, selectedDay) ? "ring-2 ring-blue-500" : ""}`}
                  aria-label={`Select ${format(day, "MMMM do, yyyy")}`}
                >
                  {format(day, "d")}
                </button>
              ))}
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
          <div className="md:pl-14">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold dark:text-gray-300 text-gray-900 ">Events on {format(selectedDay, "MMMM do yyyy")}</h2>
              <PlusCircle
                className="w-6 h-6 text-primary cursor-pointer"
                onClick={() => setShowAddEventForm(!showAddEventForm)}
              />
            </div>
            {showAddEventForm && (
              <div className="p-4 mt-4 bg-gray-100 dark:bg-gray-700 rounded shadow">
                <h3 className="text-lg font-semibold">Add New Event</h3>
                <label htmlFor="title" className="block mt-2">Event Title</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  placeholder="Enter event title"
                  value={newEvent.title}
                  onChange={handleInputChange}
                  className="w-full p-2 mt-1 mb-4 border rounded"
                />
                <label htmlFor="description" className="block mt-2">Event Description</label>
                <textarea
                  id="description"
                  name="description"
                  placeholder="Enter event description"
                  value={newEvent.description}
                  onChange={handleInputChange}
                  className="w-full p-2 mt-1 mb-4 border rounded"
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
            {events.length > 0 ? (
              <ul className="space-y-4 mt-4">
                {events
                   .filter(event => {
                    const eventDate = new Date(event.date);
                    return !isNaN(eventDate.getTime()) && format(eventDate, "yyyy-MM-dd") === format(selectedDay, "yyyy-MM-dd");
                  })
                  .map(event => (
                    <li key={event.id} className="p-2 rounded-lg shadow">
                      {editEventId === event.id ? (
                        <div>
                          <label htmlFor="title" className="block mt-2 text-3xl ">Title</label>
                          <input
                            type="text"
                            id="title"
                            name="title"
                            value={updatedEvent.title}
                            onChange={handleUpdateChange}
                            className="w-full p-2 mt-1 mb-5 border rounded"
                          />
                          <label htmlFor="description" className="block mt-2">Description</label>
                          <textarea
                            id="description"
                            name="description"
                            value={updatedEvent.description}
                            onChange={handleUpdateChange}
                            className="w-full p-2 mt-1 border rounded"
                          />
                          <label htmlFor="date" className="block mt-2 text-3xl">Date</label>
                          <input
                            type="date"
                            id="date"
                            name="date"
                            value={updatedEvent.date}
                            onChange={handleUpdateChange} 
                            className="w-full p-2 mt-1 mb-5 border rounded"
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
                            className="px-3 py-1 border mt-5 border-gray-400 rounded hover:bg-gray-200 mr-2"
                          >
                            Update
                          </button>
                          <button
                            onClick={() => deleteEvent(event.id)}
                            className="px-3 py-1 border border-red-400 text-red-600 rounded hover:bg-red-100"
                          >
                            Delete
                          </button>

                          {["Founder's Day", "Civil Engineering Acquaintance Party"].includes(event.title.trim()) && (
                            <div className="mt-3">
                              <button
                                onClick={() => handleJoinEvent(event.id)} 
                                className="mt-3 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                              >
                                Join Now
                              </button>
                            </div>
                          )}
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
      
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-75 z-50">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-lg max-w-md mx-auto">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Confirmation</h2>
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
