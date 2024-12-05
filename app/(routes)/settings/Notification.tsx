import React, { useState, useEffect, useCallback } from "react";
import { auth, firestore } from "../../../firebase/config"; // Import Firebase services
import { getDoc, doc } from "firebase/firestore";

export const Notification: React.FC = () => {
  const [eventData, setEventData] = useState<any>(null); // Store event data
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [notificationTime, setNotificationTime] = useState<Date | null>(null);

  // Load event data and calculate notification time
  const loadEventData = useCallback(async () => {
    const userId = auth.currentUser?.uid; // Ensure user is authenticated
    if (userId) {
      try {
        // Replace 'Independence Day' with dynamic event document ID
        const eventDoc = await getDoc(doc(firestore, "event", "Independence Day"));
        if (eventDoc.exists()) {
          const event = eventDoc.data();
          setEventData(event);

          // Parse the date field and calculate notification time
          const eventDate = new Date(`${event.date}T00:00:00`); // Local timezone
          const notificationTime = new Date(eventDate.getTime() - 5 * 60 * 1000); // 5 minutes before the event
          setNotificationTime(notificationTime);
        } else {
          console.error("Event document does not exist.");
        }
      } catch (error) {
        console.error("Error loading event data:", error);
      }
    }
    setLoading(false);
  }, []);

  // Load event data when the component mounts
  useEffect(() => {
    loadEventData();
  }, [loadEventData]);

  // Toggle notification settings
  const toggleNotifications = async () => {
    try {
      setNotificationsEnabled((prev) => !prev); // Optimistic toggle
      console.log("Notification preference toggled:", !notificationsEnabled);
    } catch (error) {
      console.error("Error updating notification settings:", error);
    }
  };

  // Show browser notification
  const showNotification = (message: string) => {
    if ("Notification" in window) {
      if (window.Notification.permission === "granted") {
        new window.Notification(message);
      } else if (window.Notification.permission !== "denied") {
        window.Notification.requestPermission().then((permission) => {
          if (permission === "granted") {
            new window.Notification(message);
          }
        });
      }
    } else {
      console.warn("Browser does not support notifications.");
    }
  };

  // Check if it's time to trigger the notification
  const checkNotificationTime = useCallback(() => {
    if (notificationsEnabled && notificationTime && new Date() >= notificationTime) {
      showNotification(`Reminder: ${eventData?.title} is coming up soon!`);
      setNotificationsEnabled(false); // Disable notifications after triggering
    }
  }, [notificationsEnabled, notificationTime, eventData]);

  // Set an interval to check notification time
  useEffect(() => {
    const interval = setInterval(checkNotificationTime, 10000); // Check every 10 seconds
    return () => clearInterval(interval); // Cleanup interval on component unmount
  }, [checkNotificationTime]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="bg-gray-200 dark:bg-gray-800 p-6 rounded-lg shadow-lg">
      <h3 className="text-xl font-bold mb-4">Notification Preferences</h3>
      <p>Manage your notification settings here:</p>
      <div className="mt-4">
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={notificationsEnabled}
            onChange={toggleNotifications}
            className="form-checkbox"
          />
          <span className="text-lg">Enable Event Notifications</span>
        </label>
      </div>

      {eventData && (
        <div className="mt-6">
          <h4 className="text-lg font-bold">{eventData.title}</h4>
          <p>{eventData.description}</p>
          <p>
            <strong>Event Date:</strong> {new Date(eventData.date).toLocaleDateString()}
          </p>
          {notificationTime && (
            <p>
              <strong>Notification Time:</strong> {notificationTime.toLocaleString()}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
