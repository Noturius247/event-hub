import React, { useState, useEffect } from 'react';
import { auth, firestore } from '../../../firebase/config'; // Import Firebase services
import { getDoc, doc } from 'firebase/firestore';

export const Notification: React.FC = () => {
  const [eventData, setEventData] = useState<any>(null); // Store event data
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [notificationTime, setNotificationTime] = useState<Date | null>(null);

  useEffect(() => {
    const loadEventData = async () => {
      const userId = auth.currentUser?.uid;
      if (userId) {
        try {
          // Replace 'Independence Day' with the dynamic document ID you want to fetch
          const eventDoc = await getDoc(doc(firestore, 'event', 'Independence Day'));
          if (eventDoc.exists()) {
            const event = eventDoc.data();
            setEventData(event);

            // Parse the date field (e.g., "2025-06-26") into a Date object
            const eventDate = new Date(`${event.date}T00:00:00`); // Local timezone
            console.log('Event Date:', eventDate);

            // Calculate the notification time (5 minutes before the event)
            const notificationTime = new Date(eventDate.getTime() - 5 * 60 * 1000);
            console.log('Notification Time:', notificationTime);

            setNotificationTime(notificationTime);
          } else {
            console.error('Event document does not exist.');
          }
        } catch (error) {
          console.error('Error loading event data:', error);
        }
      }
      setLoading(false);
    };

    loadEventData();
  }, []);

  const toggleNotifications = async () => {
    const userId = auth.currentUser?.uid;
    if (userId) {
      try {
        setNotificationsEnabled(!notificationsEnabled); // Optimistic UI update
        console.log('Notification preference saved:', !notificationsEnabled);
      } catch (error) {
        console.error('Error updating notification settings:', error);
      }
    }
  };

  const showNotification = (message: string) => {
    if (window.Notification.permission === 'granted') {
      new window.Notification(message);
    } else if (window.Notification.permission !== 'denied') {
      window.Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          new window.Notification(message);
        }
      });
    }
  };

  const checkNotificationTime = () => {
    if (notificationsEnabled && notificationTime && new Date() >= notificationTime) {
      showNotification(`Reminder: ${eventData.title} is coming up soon!`);
      setNotificationsEnabled(false); // Disable notifications after triggering
    }
  };

  useEffect(() => {
    const interval = setInterval(checkNotificationTime, 10000); // Check every 10 seconds

    return () => clearInterval(interval); // Cleanup interval when component unmounts
  }, [checkNotificationTime, notificationTime, notificationsEnabled]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="bg-gray-200 dark:bg-gray-800 p-6 rounded-lg shadow-lg">
      <h3 className="text-xl font-bold mb-4">Notification Preferences</h3>
      <p>Manage your notification settings here</p>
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
