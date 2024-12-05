"use client";

import { useState, useEffect, useCallback } from "react";
import { collection, getDocs, doc, updateDoc, addDoc } from "firebase/firestore";
import Image from "next/image";
import { FaUserCircle } from "react-icons/fa";
import { MdPerson } from "react-icons/md";
import { auth, firestore } from "@/firebase/config";
import { Spinner } from "@/components/spinner";
import { format } from "date-fns";

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
}

interface Notification {
  id: string;
  title: string;
  description: string;
  date: string;
}

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-5">
    <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-400 mb-4">{title}</h3>
    {children}
  </div>
);

const UserProfile = () => {
  const [userData, setUserData] = useState<any | null>(null);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [eventsToday, setEventsToday] = useState<Event[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUserData = useCallback(async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        const userDoc = await getDocs(collection(firestore, "users"));
        const userData = userDoc.docs.find((doc) => doc.id === user.uid)?.data();
        setUserData(userData || null);
        setProfileImage(userData?.profilePicture || null);

        const eventCollection = collection(firestore, "event");
        const eventSnapshot = await getDocs(eventCollection);
        const today = format(new Date(), "yyyy-MM-dd");

        const todayEvents = eventSnapshot.docs
          .map((doc) => {
            const data = doc.data() as Partial<Event>;
            return {
              id: doc.id,
              title: data.title || "Untitled Event",
              description: data.description || "No description available",
              date: data.date || "",
              time: data.time || "All day",
            };
          })
          .filter((event) => event.date === today);

        setEventsToday(todayEvents);

        const notificationCollection = collection(firestore, "notifications");
        const notificationsSnapshot = await getDocs(notificationCollection);
        const fetchedNotifications = notificationsSnapshot.docs.map((doc) => {
          const data = doc.data() as Partial<Notification>;
          return {
            id: doc.id,
            title: data.title || "No Title",
            description: data.description || "No Description",
            date: data.date || format(new Date(), "yyyy-MM-dd"),
          };
        });

        setNotifications(fetchedNotifications);

        const activityCollection = collection(firestore, "recentActivities");
        const activitiesSnapshot = await getDocs(activityCollection);
        const activities = activitiesSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setRecentActivities(activities);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const addNotification = async () => {
    try {
      const notification = {
        title: "New Notification",
        description: "This is a test notification.",
        date: format(new Date(), "yyyy-MM-dd"),
      };
      await addDoc(collection(firestore, "notifications"), notification);
      fetchUserData();
    } catch (error) {
      console.error("Error adding notification:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      {loading ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-50">
          <Spinner size="lg" />
        </div>
      ) : (
        <div className="max-w-6xl mx-auto p-8 space-y-8">
          <div className="flex items-center space-x-3">
            <MdPerson className="w-12 h-12 text-blue-600 dark:text-blue-400" />
            <div>
              <h1 className="text-2xl font-extrabold text-blue-800 dark:text-white">
                User Profile
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Insights into your events and performance.
              </p>
            </div>
          </div>

          <Card title="Your Profile">
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                {previewImage ? (
                  <Image
                    src={previewImage}
                    alt="Preview Profile Picture"
                    width={150}
                    height={150}
                    className="rounded-full object-cover"
                  />
                ) : profileImage ? (
                  <Image
                    src={profileImage}
                    alt="Profile Picture"
                    width={150}
                    height={150}
                    className="rounded-full object-cover"
                  />
                ) : (
                  <FaUserCircle size={150} className="text-gray-400" />
                )}
              </div>
              {selectedImage && (
                <button
                  onClick={() => {
                    if (selectedImage) {
                      const reader = new FileReader();
                      reader.readAsDataURL(selectedImage);
                      reader.onloadend = async () => {
                        const base64data = reader.result as string;
                        try {
                          const userRef = doc(firestore, "users", auth.currentUser!.uid);
                          await updateDoc(userRef, { profilePicture: base64data });
                          setProfileImage(base64data);
                          setSelectedImage(null);
                          setPreviewImage(null);
                        } catch (error) {
                          console.error("Error uploading profile image:", error);
                        }
                      };
                    }
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md shadow-md hover:scale-105"
                >
                  Save
                </button>
              )}
              <label className="cursor-pointer text-blue-600 hover:underline">
                Upload New Photo
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      setSelectedImage(file);
                      setPreviewImage(URL.createObjectURL(file));
                    }
                  }}
                />
              </label>
              {profileImage && (
                <button
                  onClick={async () => {
                    try {
                      const userRef = doc(firestore, "users", auth.currentUser!.uid);
                      await updateDoc(userRef, { profilePicture: "" });
                      setProfileImage(null);
                      setSelectedImage(null);
                      setPreviewImage(null);
                    } catch (error) {
                      console.error("Error deleting profile image:", error);
                    }
                  }}
                  className="px-4 py-2 bg-red-500 text-white rounded-md shadow-md hover:scale-105"
                >
                  Remove Photo
                </button>
              )}
            </div>
            <div className="text-center">
              <h3 className="text-xl font-semibold">
                {userData?.firstName || "First Name"} {userData?.lastName || "Last Name"}
              </h3>
              <p className="text-sm text-gray-500">{auth.currentUser?.email}</p>
            </div>
          </Card>

          <Card title="Events Today">
            {eventsToday.length > 0 ? (
              <ul className="space-y-4">
                {eventsToday.map((event) => (
                  <li key={event.id} className="border-b pb-4">
                    <h4 className="font-bold">{event.title}</h4>
                    <p>{event.description}</p>
                    <p>{event.time}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No events scheduled for today.</p>
            )}
          </Card>

          <Card title="Notifications">
            {notifications.length > 0 ? (
              <ul className="space-y-4">
                {notifications.map((notification) => (
                  <li key={notification.id} className="border-b pb-4">
                    <h4 className="font-bold">{notification.title}</h4>
                    <p>{notification.description}</p>
                    <p className="text-xs text-gray-500">{notification.date}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No notifications available.</p>
            )}
            <button
              onClick={addNotification}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md shadow-md hover:scale-105"
            >
              Add Test Notification
            </button>
          </Card>

          <Card title="Recent Activities">
            {recentActivities.length > 0 ? (
              <ul className="space-y-4">
                {recentActivities.map((activity) => (
                  <li key={activity.id} className="border-b pb-4">
                    <h4 className="font-bold">{activity.title}</h4>
                    <p>{activity.description}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No recent activities available.</p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
