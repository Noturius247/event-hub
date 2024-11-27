"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import type { User } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { Settings } from "lucide-react";
import {
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword,
} from "firebase/auth";
import { auth, firestore } from "@/firebase/config";
import { Spinner } from "@/components/spinner";
import { Heading } from "@/app/(routes)/_components/heading";
import { Button } from "@/components/ui/button";

const SettingsPage = () => {
  const [user, setUser] = useState<User | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<"account" | "password" | "notifications" | "help">("account");
  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        const userDoc = await getDoc(doc(firestore, "users", user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setUserName(`${userData.firstName} ${userData.lastName}`);
          setFirstName(userData.firstName);
          setLastName(userData.lastName);
        }
      } else {
        router.push("/sign-in");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (newPassword !== confirmNewPassword) {
      setError("New passwords do not match.");
      return;
    }

    try {
      const user = auth.currentUser;
      if (user && user.email) {
        const credential = EmailAuthProvider.credential(user.email, currentPassword);
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, newPassword);
        setMessage("Password changed successfully!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
      } else {
        setError("No user is currently signed in.");
      }
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("An unknown error occurred.");
      }
    }
  };

  const handleSectionChange = (section: "account" | "password" | "notifications" | "help") => {
    setActiveSection(section);
  };

  const handleSaveChanges = async () => {
    if (user) {
      try {
        const userRef = doc(firestore, "users", user.uid);
        await updateDoc(userRef, {
          firstName: firstName,
          lastName: lastName,
        });
        setUserName(`${firstName} ${lastName}`);
      } catch (error) {
        console.error("Error updating profile:", error);
      }
    }
  };

  const handleCancelChanges = () => {
    setFirstName(userName?.split(" ")[0] || "");
    setLastName(userName?.split(" ")[1] || "");
  };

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
        <Settings className="w-12 h-12 text-blue-500" />
        <div>
          <h1 className="text-4xl font-bold text-blue-800 dark:text-white">
            Settings
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Manage your account and preferences.
          </p>
        </div>
      </div>

            <nav className="relative z-10 flex space-x-4 border-b border-gray-300 dark:border-gray-600 pb-2">
        {(["account", "password", "notifications", "help"] as const).map((section) => (
          <button
            key={section}
            onClick={() => setActiveSection(section)}
            className={`py-2 px-4 rounded-md transition duration-200 ${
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
          <div className="bg-gray-200 dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-bold mb-4">Account Information</h3>
            <p>
              <strong>First Name:</strong> {firstName}
            </p>
            <p>
              <strong>Last Name:</strong> {lastName}
            </p>
            <p>
              <strong>Email:</strong> {user?.email || "N/A"}
            </p>
            <div className="mt-4">
              <label htmlFor="firstName" className="block mb-2">
                Edit First Name
              </label>
              <input
                id="firstName"
                type="text"
                title="Enter your first name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white border border-gray-300 dark:border-gray-600"
                placeholder="First Name"
              />
              <label htmlFor="lastName" className="block mt-4 mb-2">
                Edit Last Name
              </label>
              <input
                id="lastName"
                type="text"
                title="Enter your last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white border border-gray-300 dark:border-gray-600"
                placeholder="Last Name"
              />
              <div className="mt-4 flex gap-x-4">
                <Button className="bg-red-500 hover:bg-red-600" onClick={handleCancelChanges}>
                  Cancel
                </Button>
                <Button className="bg-blue-500 hover:bg-blue-600" onClick={handleSaveChanges}>
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        )}

        {activeSection === "password" && (
          <div className="bg-gray-200 dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-bold mb-4">Change Password</h3>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label htmlFor="currentPassword" className="block mb-2">
                  Current Password
                </label>
                <input
                  id="currentPassword"
                  type="password"
                  title="Enter your current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white border border-gray-300 dark:border-gray-600"
                  placeholder="Current Password"
                />
              </div>
              <div>
                <label htmlFor="newPassword" className="block mb-2">
                  New Password
                </label>
                <input
                  id="newPassword"
                  type="password"
                  title="Enter your new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white border border-gray-300 dark:border-gray-600"
                  placeholder="New Password"
                />
              </div>
              <div>
                <label htmlFor="confirmNewPassword" className="block mb-2">
                  Confirm New Password
                </label>
                <input
                  id="confirmNewPassword"
                  type="password"
                  title="Confirm your new password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white border border-gray-300 dark:border-gray-600"
                  placeholder="Confirm New Password"
                />
              </div>
              {error && <p className="text-red-500">{error}</p>}
              {message && <p className="text-green-500">{message}</p>}
              <Button type="submit" className="w-full bg-blue-500 hover:bg-blue-600">
                Change Password
              </Button>
            </form>
          </div>
        )}

        {activeSection === "notifications" && (
          <div className="bg-gray-200 dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-bold mb-4">Notification Preferences</h3>
            <p>Manage your notification settings here...</p>
          </div>
        )}

        {activeSection === "help" && (
          <div className="bg-gray-200 dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-bold mb-4">Help & Support</h3>
            <p>Get help and support here...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;
