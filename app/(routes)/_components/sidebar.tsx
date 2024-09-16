"use client";

import Link from "next/link";
import Image from "next/image";
import {
  User,
  History,
  LayoutDashboard,
  Settings,
  Calendar,
} from "lucide-react";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

// Define your routes
const routes = [
  {
    label: "User Profile",
    icon: User,
    color: "text-white",
    href: "/user-profile",
  },
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    color: "text-white",
    href: "/dashboard",
  },
  {
    label: "Calendar",
    icon: Calendar,
    color: "text-white",
    href: "/calendar",
  },
  {
    label: "Event History",
    icon: History,
    color: "text-white",
    href: "/event-history",
  },
  {
    label: "Settings",
    icon: Settings,
    color: "text-white",
    href: "/settings",
  },
];

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <div className="space-y-4 py-4 flex flex-col h-full bg-gradient-to-b bg-primary">
      <div className="px-3 py-2 flex-1">
        <Link href="/dashboard" className="flex items-center pl-3 mb-14">
          <div className="relative">
            {/* White mode logo */}
            <Image
              loading="lazy"
              alt="Logo"
              src="/logo.svg" // This assumes the file is in the public folder
              width={256}
              height={256}
              className="dark:hidden -mt-10"
            />
            {/* Dark mode logo */}
            <Image
              loading="lazy"
              alt="Logo"
              src="/logo.svg" // This assumes the file is in the public folder
              width={256}
              height={256}
              className="hidden dark:block -mt-10"
            />
          </div>
        </Link>
        <div className="space-y-1">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-secondary- hover:bg-secondary/10 rounded-lg transition",
                pathname === route.href
                  ? "text-secondary bg-secondary/10"
                  : "text-white"
              )}
            >
              <div className="flex items-center flex-1">
                <route.icon className={cn("h-5 w-5 mr-3", route.color)} />
                <span className="text-lg">{route.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
