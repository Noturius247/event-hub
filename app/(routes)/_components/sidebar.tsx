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

const routes = [
    {
      label: "User Profile",
      icon: User,
      color: "text-secondary-hover",
      href: "/dashboard",
    },
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    color: "text-[#e1e1e1]",
    href: "/my-vehicles",
  },
  {
    label: "Calendar",
    icon: Calendar,
    color: "text-[#e1e1e1]",
    href: "/parking-map",
  },
  {
    label: "Event History",
    icon: History,
    color: "text-[#e1e1e1]",
    href: "/parking-history",
  },
  {
    label: "Settings",
    icon: Settings,
    color: "text-[#e1e1e1]",
    href: "/settings",
  },
];

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <div className="space-y-4 py-4 flex flex-col h-full  bg-[#1B4496] dark:bg-[#2358C1]">
      <div className="px-3 py-2 flex-1">
        <Link href="/dashboard" className="flex items-center pl-3 mb-14">
          <div className="relative">
            <Image
              loading="lazy"
              alt="Logo"
              src="/logo - dark.svg" //white mode
              width={256}  
              height={256}
              className="dark:hidden -mt-10"
            />
            <Image
              loading="lazy"
              alt="Logo"
              src="/logo - dark.svg"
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
                "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-secondary-foreground hover:bg-secondary-foreground/10 rounded-lg transition",
                pathname === route.href
                  ? "text-secondary-foreground bg-secondary-foreground/10"
                  : "text-secondary-hover"
              )}
            >
              <div className="flex items-center flex-1">
              <route.icon className="h-5 w-5 mr-3 text-[hsl(var(--sidebar-text))]" />
              <span className="text-lg text-[hsl(var(--sidebar-text))]">
              {route.label}
              </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
