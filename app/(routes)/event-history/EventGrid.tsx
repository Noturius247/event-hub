"use client";

import React, { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { firestore } from "@/firebase/config";
import { Spinner } from "@/components/spinner";
import { FeedbackModal } from "@/app/(routes)/event-history/FeedbackModal";
import { useTheme } from "next-themes";

interface Event {
  id: string;
  title: string;
  date: string;
  overview: string;
  attendees: number;
}

interface EventWithFeedbackCount extends Event {
  feedbackCount: number;
}

const EventCard: React.FC<{
  event: EventWithFeedbackCount;
  onFeedbackClick: (eventId: string) => void;
}> = ({ event, onFeedbackClick }) => {
  const { id, title, date, overview, feedbackCount } = event;

  return (
    <div className="bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-200 rounded-lg shadow-lg p-6 flex flex-col justify-between">
      <div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-sm mb-1">📅 {date}</p>
        <p className="text-sm mb-4">👥 Attendees: {feedbackCount}</p>
        <p className="text-sm text-gray-600 dark:text-gray-400">{overview}</p>
      </div>
      <button
        className="mt-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white py-2 px-4 rounded shadow hover:scale-105 transform transition-transform"
        onClick={() => onFeedbackClick(id)}
      >
        🚀 Give Feedback
      </button>
    </div>
  );
};

const EventGrid: React.FC = () => {
  const [events, setEvents] = useState<EventWithFeedbackCount[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<EventWithFeedbackCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const { theme } = useTheme(); // Use theme for dynamic styling

  useEffect(() => {
    const fetchEventsAndFeedback = async () => {
      try {
        const eventCollection = collection(firestore, "event");
        const eventSnapshot = await getDocs(eventCollection);

        const eventsWithFeedback = await Promise.all(
          eventSnapshot.docs.map(async (doc) => {
            const eventData = doc.data();
            const feedbackQuery = query(
              collection(firestore, "eventFeedback"),
              where("eventId", "==", doc.id)
            );
            const feedbackSnapshot = await getDocs(feedbackQuery);

            const date = eventData.date?.toDate?.()
              ? eventData.date.toDate().toLocaleString()
              : "No date provided";

            return {
              id: doc.id,
              title: eventData.title || "Untitled Event",
              date: date,
              overview: eventData.description || "No description available",
              attendees: 0,
              feedbackCount: feedbackSnapshot.size,
            };
          })
        );

        setEvents(eventsWithFeedback);
        setFilteredEvents(eventsWithFeedback); // Initialize filtered events
      } catch (error) {
        console.error("Error fetching events and feedback:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEventsAndFeedback();
  }, []);

  useEffect(() => {
    // Filter events based on the search term
    const filtered = events.filter((event) =>
      event.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredEvents(filtered);
  }, [searchTerm, events]);

  const handleFeedbackClick = (eventId: string) => {
    setSelectedEventId(eventId);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedEventId(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen ${
        theme === "dark" ? "bg-gray-900 text-gray-200" : "bg-gray-100 text-gray-900"
      }`}
    >
      {/* Header Section */}
      <header className="py-10">
        <div className="container mx-auto px-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold">🗓️ List of Events</h1>
        </div>
      </header>

      {/* Search Box */}
      <div className="container mx-auto px-6 mb-6">
        <input
          type="text"
          placeholder="Search events..."
          className="w-full p-3 rounded-md border border-gray-300 dark:border-gray-600 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Event Grid Section */}
      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredEvents.map((event) => (
            <EventCard key={event.id} event={event} onFeedbackClick={handleFeedbackClick} />
          ))}
        </div>
      </main>

      {/* Feedback Modal */}
      {selectedEventId && (
        <FeedbackModal
          isOpen={showModal}
          onClose={closeModal}
          eventId={selectedEventId}
        />
      )}

      {/* Footer Section */}
      <footer className="py-6 mt-10">
        <div className="container mx-auto px-6 text-center text-gray-500">
          © 2024 Event Hub. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default EventGrid;
