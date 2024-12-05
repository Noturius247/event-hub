import React, { useState, useEffect, useCallback } from 'react';
import { auth, firestore } from '../../../firebase/config';
import { getDoc, doc } from 'firebase/firestore';

export const Notification: React.FC = () => {
  const [eventData, setEventData] = useState<any>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [notificationTime, setNotificationTime] = useState<Date | null>(null);

  useEffect(() => {
    const loadEventData = async () => {
      const userId = auth.currentUser?.uid;
      if (userId) {
        try {
          const eventDoc = await getDoc(doc(firestore, 'event', 'Independence Day'));
          if (eventDoc.exists()) {
            const event = eventDoc.data();
            setEventData(event);

            if (event?.date) {
              const eventDate = new Date(event.date);
              if (isNaN(eventDate.getTime())) {
                console.error('Invalid event date format:', event.date);
                return;
              }
              const notificationTime = new Date(eventDate.getTime() - 5 * 60 * 1000);
              setNotificationTime(notificationTime);
            } else {
              console.error('Event date is missing');
            }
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
    setNotificationsEnabled((prev) => !prev);
    console.log('Notification preference saved:', !notificationsEnabled);
  };

  const showNotification = (message: string) => {
    if (!('Notification' in window)) {
      console.error('This browser does not support desktop notifications.');
      return;
    }

    if (window.Notification.permission === 'granted') {
      new window.Notification(message);
    } else if (window.Notification.permission !== 'denied') {
      window.Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          new window.Notification(message);
        } else {
          console.log('Notification permission denied.');
        }
      });
    }
  };

  const checkNotificationTime = useCallback(() => {
    if (notificationsEnabled && notificationTime && new Date() >= notificationTime) {
      showNotification(`Reminder: ${eventData?.title} is coming up soon!`);
      setNotificationsEnabled(false);
    }
  }, [notificationsEnabled, notificationTime, eventData]);

  useEffect(() => {
    const interval = setInterval(checkNotificationTime, 10000);
    return () => clearInterval(interval);
  }, [checkNotificationTime]);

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

      {eventData ? (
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
      ) : (
        <p>No event data available.</p>
      )}
    </div>
  );
};
