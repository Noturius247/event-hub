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
    color: "text-primary",
    href: "/dashboard",
  },
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    color: "text-primary",
    href: "/my-vehicles",
  },
  {
    label: "Calendar",
    icon: Calendar,
    color: "text-primary",
    href: "/parking-map",
  },
  {
    label: "Event History",
    icon: History,
    color: "text-primary",
    href: "/parking-history",
  },
  {
    label: "Settings",
    icon: Settings,
    color: "text-primary",
    href: "/settings",
  },
];

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <div className="space-y-4 py-4 flex flex-col h-full bg-gradient-to-b bg-muted">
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
                  : "text-muted-foreground"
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
