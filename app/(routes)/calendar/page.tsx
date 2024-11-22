"use client";

<<<<<<< HEAD
import { CalendarDays } from "lucide-react";
=======
import { CalendarDays, PlusCircle } from "lucide-react";
>>>>>>> 7dc96ad32335ad4ef6f16bf659b80be2cfbcdef2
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
=======
>>>>>>> 7dc96ad32335ad4ef6f16bf659b80be2cfbcdef2
  isToday,
  parse,
  startOfToday,
} from "date-fns";
<<<<<<< HEAD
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

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
}

const CalendarComponent = () => {
<<<<<<< HEAD
  let today = startOfToday();
  let [selectedDay, setSelectedDay] = useState(today);
  let [currentMonth, setCurrentMonth] = useState(format(today, "MMM-yyyy"));
  let firstDayCurrentMonth = parse(currentMonth, "MMM-yyyy", new Date());
  let [transitioning, setTransitioning] = useState(false);

  // Alignment logic to place the first day of the month correctly
  let startDayOfWeek = getDay(firstDayCurrentMonth);
  let days = eachDayOfInterval({
=======
  const { userData, loading } = useAuthState();
  const [selectedDay, setSelectedDay] = useState(startOfToday());
  const [currentMonth, setCurrentMonth] = useState(format(startOfToday(), "MMMM yyyy"));
  const firstDayCurrentMonth = parse(currentMonth, "MMMM yyyy", new Date());
  const days = eachDayOfInterval({
>>>>>>> 7dc96ad32335ad4ef6f16bf659b80be2cfbcdef2
    start: firstDayCurrentMonth,
    end: endOfMonth(firstDayCurrentMonth),
  });
  const [events, setEvents] = useState<Event[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [showAddEventForm, setShowAddEventForm] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: "", description: "", time: "", date: format(selectedDay, "yyyy-MM-dd") });
  const [editEventId, setEditEventId] = useState<string | null>(null);
  const [updatedEvent, setUpdatedEvent] = useState({ title: "", description: "", time: "", date: "" });

<<<<<<< HEAD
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
=======
  // Calculate blank cells for alignment
  const startDayOffset = getDay(firstDayCurrentMonth);

  // Fetch events from Firestore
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
>>>>>>> 7dc96ad32335ad4ef6f16bf659b80be2cfbcdef2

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
    <div className="pt-16 relative">
      {(loading || loadingEvents) && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/70 z-50">
          <Spinner size="lg" />
        </div>
      )}
      <div className={`${loading || loadingEvents ? "blur-sm" : ""} max-w-full px-4 mx-auto sm:px-7 md:max-w-full md:px-6`}>
        <div className="md:grid md:grid-cols-2 md:divide-x md:divide-gray-200">
          <div className="md:pr-14">
            <div className="flex items-center">
<<<<<<< HEAD
              <h2 className="flex-auto items-center text-3xl font-semibold text:primary">
                {format(firstDayCurrentMonth, "MMMM yyyy")}
              </h2>
=======
              <CalendarDays className="w-16 h-16 text-primary" />
              <Heading title="Calendar" description="CIT-U's Event Calendar for School Year 2024-2025" />
              <div className="ml-4 text-lg font-bold text-primary">{currentMonth}</div>
            </div>
            <div className="flex items-center justify-between">
>>>>>>> 7dc96ad32335ad4ef6f16bf659b80be2cfbcdef2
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
<<<<<<< HEAD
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
=======
            <div className="grid grid-cols-7 gap-1 text-xs leading-6 text-center text-gray-500">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => <div key={day}>{day}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: startDayOffset }).map((_, index) => (
                <div key={`blank-${index}`} className="py-2" />
              ))}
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
            {events.length > 0 ? (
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
>>>>>>> 7dc96ad32335ad4ef6f16bf659b80be2cfbcdef2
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

<<<<<<< HEAD
export default ParkingMapPage;
=======
export default CalendarComponent;
>>>>>>> 7dc96ad32335ad4ef6f16bf659b80be2cfbcdef2
