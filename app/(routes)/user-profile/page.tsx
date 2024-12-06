"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import Profile from "@/app/(routes)/user-profile/pages/profile";
import EventsToday from "@/app/(routes)/user-profile/pages/events-today";
import Notifications from "@/app/(routes)/user-profile/pages/notifications";
import RecentActivities from "@/app/(routes)/user-profile/pages/recent-activities";
import { FaUser, FaCalendarDay, FaBell, FaHistory, FaCrown } from "react-icons/fa";
import { getAuth } from "firebase/auth";

const UserProfilePage = () => {
  const [activePage, setActivePage] = useState<string>("profile");
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { theme } = useTheme();
  const auth = getAuth();
  const router = useRouter();

  // Fetching user role
  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        setLoading(true);

        // Fetch current user
        const user = auth.currentUser;
        if (!user) {
          router.push("/login"); // Redirect to login if no user is logged in
          return;
        }

        // Simulate fetching role from backend or Firebase
        const role = await new Promise<string>((resolve) =>
          setTimeout(() => resolve(user.email === "admin@example.com" ? "admin" : "user"), 1000) // Replace with real logic
        );

        setUserRole(role);
      } catch (error) {
        console.error("Error fetching user role:", error);
        router.push("/error"); // Redirect to an error page if needed
      } finally {
        setLoading(false);
      }
    };

    fetchUserRole();
  }, [auth, router]);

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

  const buttonData = [
    { key: "profile", label: "Profile", icon: <FaUser /> },
    { key: "events-today", label: "Events Today", icon: <FaCalendarDay /> },
    { key: "notifications", label: "Notifications", icon: <FaBell /> },
    { key: "recent-activities", label: "Recent Activities", icon: <FaHistory /> },
  ];

  return (
    <div
      className={`min-h-screen p-8 transition-colors duration-300 ${
        theme === "dark"
          ? "bg-gradient-to-b from-gray-800 via-gray-900 to-black text-gray-200"
          : "bg-gradient-to-b from-gray-100 via-gray-200 to-white text-gray-800"
      }`}
    >
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center justify-center mb-8 space-x-4">
          {loading ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
              <h1 className="text-xl font-bold">Loading Dashboard...</h1>
            </div>
          ) : userRole === "admin" ? (
            <>
              <FaCrown className="text-yellow-500 text-4xl" />
              <h1
                className={`text-3xl font-bold drop-shadow-lg ${
                  theme === "dark" ? "text-blue-400" : "text-blue-600"
                }`}
              >
                Admin Profile
              </h1>
            </>
          ) : userRole === "user" ? (
            <>
              <FaUser className="text-blue-500 text-4xl" />
              <h1
                className={`text-3xl font-bold drop-shadow-lg ${
                  theme === "dark" ? "text-blue-400" : "text-blue-600"
                }`}
              >
                User Profile
              </h1>
            </>
          ) : null}
        </div>
      </motion.div>

      {/* Navigation Buttons */}
      {userRole && !loading && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex justify-center space-x-4 mb-10"
          >
            {buttonData.map((button) => (
              <button
                key={button.key}
                onClick={() => setActivePage(button.key)}
                className={`px-6 py-3 rounded-lg text-sm flex items-center justify-center space-x-2 font-semibold transition-transform transform ${
                  activePage === button.key
                    ? theme === "dark"
                      ? "bg-blue-500 text-white shadow-lg scale-105"
                      : "bg-blue-600 text-white shadow-lg scale-105"
                    : theme === "dark"
                    ? "bg-gray-700 hover:bg-gray-600 text-gray-300 hover:scale-105"
                    : "bg-gray-300 hover:bg-gray-400 text-gray-800 hover:scale-105"
                }`}
              >
                {button.icon}
                <span>{button.label}</span>
              </button>
            ))}
          </motion.div>

          {/* Page Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className={`rounded-lg shadow-xl p-6 transition-colors ${
              theme === "dark" ? "bg-gray-800" : "bg-white"
            }`}
          >
            {renderPage()}
          </motion.div>
        </>
      )}
    </div>
  );
};

export default UserProfilePage;
