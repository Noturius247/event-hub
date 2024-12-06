"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import type { User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { Settings } from "lucide-react";
import { auth, firestore } from "@/firebase/config";
import { Spinner } from "@/components/spinner";
import { Heading } from "@/app/(routes)/_components/heading";
import { Account } from "./Account"; // Account section
import { Notification } from "app/(routes)/settings/Notification"; // Notification section
import { HelpSection } from "./HelpSection"; // Help section
import { ChangePassword } from "app/(routes)/settings/ChangePassword"; // ChangePassword section

const SettingsPage = () => {
  const [user, setUser] = useState<User | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<"account" | "password" | "notifications" | "help">("account");

  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        const userDoc = await getDoc(doc(firestore, "users", user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setUserName(`${userData.firstName} ${userData.lastName}`);
        }
      } else {
        router.push("/sign-in");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="relative w-full h-screen flex justify-center items-center bg-gray-100 dark:bg-gray-900 z-50">
        <Spinner size="lg" />
        <div className="absolute inset-0 backdrop-blur-md bg-black/50"></div>
      </div>
    );
  }

  return (
    <div className="relative p-6 space-y-6 bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
      <div className="absolute inset-0 bg-white/50 dark:bg-black/50 backdrop-blur-md" />
      <div className="relative z-10 flex items-center gap-x-4">
        <Settings className="w-12 h-12 text-primary" />
        <Heading title="Settings" description="Manage your account and preferences." />
      </div>

      <nav className="relative z-10 flex space-x-4 border-b border-gray-300 dark:border-gray-600 pb-2">
        {["account", "password", "notifications", "help"].map((section) => (
          <button
            key={section}
            onClick={() => setActiveSection(section as any)}
            className={`py-2 px-4 rounded-md transition ${
              activeSection === section
                ? "bg-blue-500 text-white dark:bg-purple-600"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white"
            }`}
          >
            {section.charAt(0).toUpperCase() + section.slice(1)}
          </button>
        ))}
      </nav>

      <div className="relative z-10 space-y-6">
        {activeSection === "account" && (
          <Account user={user} userName={userName} setUserName={setUserName} />
        )}
        {activeSection === "password" && <ChangePassword />}
        {activeSection === "notifications" && <Notification />}
        {activeSection === "help" && <HelpSection />}
      </div>
    </div>
  );
};

export default SettingsPage;
