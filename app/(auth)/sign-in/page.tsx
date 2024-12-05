"use client";  // Mark this file as a Client Component

import { ModeToggle } from "@/components/mode-toggle";  // Import your ModeToggle component (fix path)
import { useRouter } from "next/router"; // Use next/router for client-side navigation (fix import)
import { useState } from "react"; // Import useState for handling loading state

export default function Page() {
  const router = useRouter(); // Initialize useRouter
  const [userLoading, setUserLoading] = useState(false); // State for user login loading
  const [adminLoading, setAdminLoading] = useState(false); // State for admin login loading

  // Function to handle user login navigation
  const handleUserLogin = () => {
    setUserLoading(true);  // Set user loading to true
    router.push("/auth/sign-in/user"); // Navigate to user login page (user.tsx)
  };

  // Function to handle admin login navigation
  const handleAdminLogin = () => {
    setAdminLoading(true);  // Set admin loading to true
    router.push("/auth/sign-in/admin"); // Navigate to admin login page (admin.tsx)
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-transparent text-white dark:text-black transition-colors duration-300 relative">
      {/* ModeToggle */}
      <div className="absolute top-0 right-0 m-4">
        <ModeToggle />
      </div>

      {/* Main Content */}
      <div className="flex flex-col items-center justify-center p-10 bg-transparent backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 dark:border-gray-200">
        {/* Title */}
        <h1 className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-500 dark:from-blue-600 dark:to-purple-700 mb-6">
          Welcome to Event Hub
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-primary dark:text-white text-center max-w-lg mb-10 leading-relaxed">
          Seamlessly manage events with advanced tools. Select your login type below to get started.
        </p>

        {/* Login Buttons */}
        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6">
          {/* User Login Button */}
          <button
            onClick={handleUserLogin}
            className="relative px-10 py-4 text-lg font-semibold text-primary-900 bg-gradient-to-r from-blue-600 to-cyan-500 dark:from-blue-500 dark:to-cyan-600 rounded-full shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-500/50"
            disabled={userLoading}
          >
            {userLoading ? "Loading..." : "User Login"}
          </button>

          {/* Admin Login Button */}
          <button
            onClick={handleAdminLogin}
            className="relative px-10 py-4 text-lg font-semibold text-primary-900 bg-gradient-to-r from-cyan-500 to-purple-500 dark:from-cyan-600 dark:to-purple-600 rounded-full shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-pink-500/50"
            disabled={adminLoading}
          >
            {adminLoading ? "Loading..." : "Admin Login"}
          </button>
        </div>
      </div>
    </div>
  );
}
