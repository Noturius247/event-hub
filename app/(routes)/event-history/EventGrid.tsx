import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import { Spinner } from '@/components/spinner';
import { FeedbackModal } from './FeedbackModal';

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

const EventCard: React.FC<EventWithFeedbackCount> = ({ id, title, date, overview, feedbackCount }) => {
  const [showFeedback, setShowFeedback] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600 mb-1">Date: {date}</p>
      <p className="text-gray-600 mb-2">Number of Attendees: {feedbackCount}</p>
      <p className="text-gray-700 mb-4">{overview}</p>
      <button
        onClick={() => setShowFeedback(true)}
        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition-colors"
      >
        Give Feedback
      </button>
      <FeedbackModal
        isOpen={showFeedback}
        onClose={() => setShowFeedback(false)}
        eventId={id}
      />
    </div>
  );
};

const EventGrid: React.FC = () => {
  const [events, setEvents] = useState<EventWithFeedbackCount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEventsAndFeedback = async () => {
      try {
        const eventCollection = collection(firestore, 'event');
        const eventSnapshot = await getDocs(eventCollection);
        
        // Fetch events and their feedback counts in parallel
        const eventsWithFeedback = await Promise.all(
          eventSnapshot.docs.map(async (doc) => {
            const eventData = doc.data();
            
            // Create query for feedback count for this specific event
            const feedbackQuery = query(
              collection(firestore, 'eventFeedback'),
              where('eventId', '==', doc.id)
            );
            const feedbackSnapshot = await getDocs(feedbackQuery);
            
            // Convert Firestore Timestamp to string
            const date = eventData.date?.toDate?.() 
              ? eventData.date.toDate().toLocaleString() 
              : 'No date provided';
            
            return {
              id: doc.id,
              title: eventData.title || 'Untitled Event',
              date: date,  // Use the converted date
              overview: eventData.description || 'No description available',
              attendees: 0,
              feedbackCount: feedbackSnapshot.size
            };
          })
        );

        setEvents(eventsWithFeedback);
      } catch (error) {
        console.error('Error fetching events and feedback:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchEventsAndFeedback();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {events.map((event) => (
          <EventCard key={event.id} {...event} />
        ))}
      </div>
    </div>
  );
};

export default EventGrid;