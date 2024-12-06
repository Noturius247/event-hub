import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { firestore } from "@/firebase/config";

// Define the structure of a notification object
interface Notification {
  id: string;
  title: string;
  description: string;
  date: string;
}

const Notifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const notificationsCollection = collection(firestore, "notifications");
        const notificationsSnapshot = await getDocs(notificationsCollection);
        const fetchedNotifications = notificationsSnapshot.docs.map((doc) => {
          const data = doc.data() as Partial<Notification>;
          return {
            id: doc.id,
            title: data.title || "No Title",
            description: data.description || "No Description",
            date: data.date || "No Date",
          };
        });
        setNotifications(fetchedNotifications);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  return (
    <div className="p-8">
      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <h1 className="text-2xl font-bold mb-4">Notifications</h1>
          {notifications.length > 0 ? (
            <ul className="space-y-4">
              {notifications.map((notification) => (
                <li key={notification.id} className="border-b pb-4">
                  <h4 className="font-semibold text-lg">{notification.title}</h4>
                  <p>{notification.description}</p>
                  <p className="text-sm text-gray-500">Date: {notification.date}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p>No notifications available.</p>
          )}
        </>
      )}
    </div>
  );
};

export default Notifications;
