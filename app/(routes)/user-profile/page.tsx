import { useState } from "react";
import Profile from "@/app/(routes)/user-profile/pages/profile";
import EventsToday from "@/app/(routes)/user-profile/pages/events-today";
import Notifications from "@/app/(routes)/user-profile/pages/notifications";
import RecentActivities from "@/app/(routes)/user-profile/pages/recent-activities";

const Dashboard = () => {
  const [activePage, setActivePage] = useState<string>("profile");

  const renderPage = () => {
    switch (activePage) {
      case "profile":
        return <Profile />;
      case "events-today":
        return <EventsToday />;
      case "notifications":
        return <Notifications />;
      case "recent-activities":
        return <RecentActivities />;
      default:
        return <Profile />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 p-8">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="flex space-x-4 mb-8">
        <button
          onClick={() => setActivePage("profile")}
          className={`px-4 py-2 rounded ${
            activePage === "profile" ? "bg-blue-600 text-white" : "bg-gray-200"
          }`}
        >
          Profile
        </button>
        <button
          onClick={() => setActivePage("events-today")}
          className={`px-4 py-2 rounded ${
            activePage === "events-today" ? "bg-blue-600 text-white" : "bg-gray-200"
          }`}
        >
          Events Today
        </button>
        <button
          onClick={() => setActivePage("notifications")}
          className={`px-4 py-2 rounded ${
            activePage === "notifications" ? "bg-blue-600 text-white" : "bg-gray-200"
          }`}
        >
          Notifications
        </button>
        <button
          onClick={() => setActivePage("recent-activities")}
          className={`px-4 py-2 rounded ${
            activePage === "recent-activities" ? "bg-blue-600 text-white" : "bg-gray-200"
          }`}
        >
          Recent Activities
        </button>
      </div>
      <div>{renderPage()}</div>
    </div>
  );
};

export default Dashboard;
