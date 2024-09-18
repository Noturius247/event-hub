"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import type { User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { auth, firestore } from "@/firebase/config";
import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";

export const LandingHero = () => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Initialize auth state listener
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Fetch user document from Firestore
        const userDoc = await getDoc(doc(firestore, "users", user.uid));
        if (userDoc.exists()) {
          setUser(user);
        }
      }
      // Once authentication state is handled, set loading to false
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  return (
    <div className="h-screen flex items-center justify-center text-primary font-bold text-center">
      <div className="space-y-5">
        <div className="  text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold  text-[#1B4496]">
          <h1>Event Hub</h1>
        </div>
        <div className=" text-sm md:text-xl font-light text-[#1B4496]">
          Where Connection Spark Success
        </div>
        <div>
          <Link href={user ? "/dashboard" : "/sign-up"}>
            <Button className="bg-[#2358C1] hover-primary text-white transition-all duration-300">
              {loading ? <Spinner /> : <p className="text-white">Register Here</p>}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
