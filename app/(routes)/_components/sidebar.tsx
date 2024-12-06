"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { User, History, LayoutDashboard, Settings, Calendar, LogOut, Crown } from "lucide-react";

import { cn } from "@/lib/utils";
import { auth, firestore } from "@/firebase/config";
import { doc, getDoc } from "firebase/firestore";

export const Sidebar = () => {
  const [role, setRole] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          const userDoc = await getDoc(doc(firestore, "users", user.uid));
          const userData = userDoc.data();
          setRole(userData?.role || "user"); // Default to "user" if no role is found
        }
      } catch (error) {
        console.error("Error fetching user role:", error);
        setRole("user"); // Default to "user" in case of an error
      }
    };

    fetchUserRole();
  }, []);

  const routes = [
    {
      label: role === "admin" ? "Admin Profile" : "User Profile",
      icon: role === "admin" ? Crown : User,
      color: "text-cyan-500 dark:text-cyan-400",
      href: "/user-profile",
    },
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      color: "text-green-500 dark:text-green-400",
      href: "/dashboard",
    },
    {
      label: "Calendar",
      icon: Calendar,
      color: "text-yellow-500 dark:text-yellow-400",
      href: "/calendar",
    },
    {
      label: "Event History",
      icon: History,
      color: "text-red-500 dark:text-red-400",
      href: "/event-history",
    },
    {
      label: "Settings",
      icon: Settings,
      color: "text-purple-500 dark:text-purple-400",
      href: "/settings",
    },
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4 py-4 bg-gradient-to-b from-primary via-primary/90 to-primary/80 dark:from-primary-dark dark:to-primary-dark/90 text-white shadow-lg backdrop-blur-md">
      {/* Logo Section */}
      <div className="px-6 py-4">
        <Link href="/dashboard" className="flex items-center justify-center mb-10">
          <Image
            alt="Logo"
            src="/logo.svg"
            width={150}
            height={150}
            className="dark:hidden"
            priority
          />
          <Image
            alt="Logo"
            src="/logo.svg"
            width={150}
            height={150}
            className="hidden dark:block"
            priority
          />
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 space-y-2">
        {routes.map((route) => (
          <Link
            key={route.href}
            href={route.href}
            className={cn(
              "flex items-center gap-4 p-3 rounded-lg transition-all transform hover:scale-105 hover:bg-opacity-30",
              pathname === route.href
                ? `${route.color} bg-opacity-10 shadow-md`
                : "hover:bg-primary/30 text-gray-200 dark:text-gray-300"
            )}
          >
            <route.icon className={cn("h-6 w-6", route.color)} />
            <span className="font-semibold tracking-wide">{route.label}</span>
          </Link>
        ))}
      </nav>

      {/* Logout Button */}
      <div className="mt-auto px-3">
        <button
          onClick={handleLogout}
          className="flex items-center gap-4 p-3 w-full rounded-lg bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-md transition-all transform hover:scale-105 hover:shadow-lg"
        >
          <LogOut className="h-6 w-6" />
          <span className="font-semibold tracking-wide">Log Out</span>
        </button>
      </div>
    </div>
  );
};
