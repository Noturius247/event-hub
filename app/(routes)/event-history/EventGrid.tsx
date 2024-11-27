import React from 'react';

interface Event {
  title: string;
  date: string;
  attendees: number;
  overview: string;
}

const EventCard: React.FC<Event> = ({ title, date, attendees, overview }) => (
  <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
    <h3 className="text-xl font-semibold mb-2">{title}</h3>
    <p className="text-gray-600 mb-1">Date: {date}</p>
    <p className="text-gray-600 mb-2">Number of Attendees: {attendees}</p>
    <p className="text-gray-700">{overview}</p>
  </div>
);

const EventGrid: React.FC = () => {
  const events: Event[] = [
    {
      title: "CIT-U New Year's Kickoff Event",
      date: "January 8, 2024",
      attendees: 500,
      overview: "A celebration to welcome the new academic year with performances, games, and student organization booths."
    },
    {
      title: "CIT-U Job Fair 2024",
      date: "January 8, 2024",
      attendees: 500,
      overview: "A celebration to welcome the new academic year with performances, games, and student organization booths."
    },
    {
      title: "CIT-U Career Development Workshop",
      date: "January 8, 2024",
      attendees: 500,
      overview: "A celebration to welcome the new academic year with performances, games, and student organization booths."
    },
    {
      title: "CIT-U Innovation and Start-Up Forum",
      date: "January 8, 2024",
      attendees: 500,
      overview: "A celebration to welcome the new academic year with performances, games, and student organization booths."
    },
    {
      title: "CIT-U Earth Day Celebration",
      date: "January 8, 2024",
      attendees: 500,
      overview: "A celebration to welcome the new academic year with performances, games, and student organization booths."
    },
    {
      title: "CIT-U Cultural Festival 2024",
      date: "January 8, 2024",
      attendees: 500,
      overview: "A celebration to welcome the new academic year with performances, games, and student organization booths."
    },
    {
      title: "CIT-U Summer Sports Clinic",
      date: "January 8, 2024",
      attendees: 500,
      overview: "A celebration to welcome the new academic year with performances, games, and student organization booths."
    },
    {
      title: "CIT-U Academic Excellence Awards 2024",
      date: "January 8, 2024",
      attendees: 500,
      overview: "A celebration to welcome the new academic year with performances, games, and student organization booths."
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {events.map((event, index) => (
          <EventCard key={index} {...event} />
        ))}
      </div>
    </div>
  );
};

export default EventGrid;
