import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { firestore } from "@/firebase/config";
import { format } from "date-fns";

// Define the structure of an event object
interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string; // Optional time property
}

const EventsToday = () => {
  const [eventsToday, setEventsToday] = useState<Event[]>([]); // Use the Event type here
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const eventCollection = collection(firestore, "event");
        const eventSnapshot = await getDocs(eventCollection);
        const today = format(new Date(), "yyyy-MM-dd");

        const todayEvents = eventSnapshot.docs
          .map((doc) => {
            const data = doc.data() as Partial<Event>;
            return {
              id: doc.id,
              title: data.title || "Untitled Event",
              description: data.description || "No description available",
              date: data.date || "",
              time: data.time || "All day",
            };
          })
          .filter((event) => event.date === today);

        setEventsToday(todayEvents);
      } catch (error) {
        console.error("Error fetching today's events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  return (
    <div className="p-8">
      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <h1 className="text-2xl font-bold mb-4">Events Today</h1>
          {eventsToday.length > 0 ? (
            <ul className="space-y-4">
              {eventsToday.map((event) => (
                <li key={event.id} className="border-b pb-4">
                  <h4 className="font-semibold text-lg">{event.title}</h4>
                  <p>{event.description}</p>
                  <p className="text-sm text-gray-500">
                    {event.time ? `Time: ${event.time}` : "All day"}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p>No events scheduled for today.</p>
          )}
        </>
      )}
    </div>
  );
};

export default EventsToday;
