"use client";

import { ModeToggle } from "@/components/mode-toggle";
import dynamic from "next/dynamic";
import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

const UserLogin = dynamic(() => import("./user"));
const AdminLogin = dynamic(() => import("./admin"));

export default function Page() {
  const [activeComponent, setActiveComponent] = useState<"user" | "admin" | null>(null);

  const handleUserLogin = () => {
    setActiveComponent("user");
  };

  const handleAdminLogin = () => {
    setActiveComponent("admin");
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-transparent text-white relative overflow-hidden transition-colors duration-300">
      {/* Mode Toggle */}
      <div className="absolute top-4 right-4 z-10">
        <ModeToggle />
      </div>

      {/* Main Container */}
      <motion.div
        className={`relative z-10 flex flex-col items-center justify-center p-10 rounded-lg shadow-none mt-[-10vh] transition-opacity duration-500 ${
          activeComponent === null ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        {/* Logo */}
        <Image
          src="/logodark.svg"
          alt="Event Hub Logo"
          width={200}
          height={200}
          className="mb-6"
          priority={true} // Optimized for LCP
        />

        {/* Title */}
        <h1 className="text-3xl font-semibold text-blue-700 mb-2">Log In</h1>

        {/* Subtitle */}
        <p className="text-base text-cyan-600 mb-6">Choose your login type to continue.</p>

        {/* Login Buttons */}
        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6">
          {/* User Login Button */}
          <motion.button
            onClick={handleUserLogin}
            className="px-10 py-3 text-lg font-semibold text-white bg-gradient-to-r from-blue-500 to-cyan-400 rounded-lg hover:scale-110 transition-transform duration-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            User Login
          </motion.button>

          {/* Admin Login Button */}
          <motion.button
            onClick={handleAdminLogin}
            className="px-10 py-3 text-lg font-semibold text-white bg-gradient-to-r from-cyan-400 to-purple-500 rounded-lg hover:scale-110 transition-transform duration-300 focus:outline-none focus:ring-2 focus:ring-purple-300"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            Admin Login
          </motion.button>
        </div>
      </motion.div>

      {/* Dynamic Component Rendering */}
      <div
        className={`absolute inset-0 flex flex-col justify-center items-center z-20 transition-opacity duration-500 ${
          activeComponent === "user" ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="relative p-0 rounded-lg shadow-none">
          <UserLogin />
        </div>
      </div>
      <div
        className={`absolute inset-0 flex flex-col justify-center items-center z-20 transition-opacity duration-500 ${
          activeComponent === "admin" ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="relative p-0 rounded-lg shadow-none">
          <AdminLogin />
        </div>
      </div>
    </div>
  );
}
