"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import type { User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { auth, firestore } from "@/firebase/config";
import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";

export const LandingNavbar = () => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDoc = await getDoc(doc(firestore, "users", user.uid));
        if (userDoc.exists()) {
          setUser(user);
        }
      }
    });

    setLoading(false);
    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  return (
    <>
      {/* Top Bar */}
      <div className="bg-primary text-white h-16 w-full fixed top-0 left-0 flex items-center justify-between px-8">
        {/* Navbar Docked */}
        <nav className="w-full flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <div className="relative h-12 w-12 mr-2">
              <Image
                priority
                alt="Logo"
                src="/logo.svg"
                fill
                className="dark:hidden object-contain"
              />
              <Image
                priority
                alt="Logo"
                src="/logo.svg"
                fill
                className="hidden dark:block object-contain"
              />
            </div>
            <div className="text-left">
              <h2 className="font-bold text-xl text-white dark:text-white leading-none">
                Event Hub
              
              </h2>
            </div>
          </Link>
          <div className="flex items-center gap-x-4 ml-auto">
            <Link href={user ? "/dashboard" : "/sign-in"}>
              <Button className="bg-primary hover-primary text-white transition-all duration-300">
                {loading ? <Spinner /> : <p>Log in</p>}
              </Button>
            </Link>
            <ModeToggle />
          </div>
        </nav>
      </div>
    </>
  );
};
