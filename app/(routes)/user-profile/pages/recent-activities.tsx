import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { firestore } from "@/firebase/config";
import { format } from "date-fns";

// Define the structure of a recent activity object
interface Activity {
  id: string;
  title: string;
  description: string;
  date: string;
}

const RecentActivities = () => {
  const [recentActivities, setRecentActivities] = useState<Activity[]>([]); // Use the Activity type here
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const activityCollection = collection(firestore, "recentActivities");
        const activitySnapshot = await getDocs(activityCollection);

        const activities = activitySnapshot.docs.map((doc) => {
          const data = doc.data() as Partial<Activity>;
          return {
            id: doc.id,
            title: data.title || "Untitled Activity",
            description: data.description || "No description available",
            date: data.date || format(new Date(), "yyyy-MM-dd"),
          };
        });

        setRecentActivities(activities);
      } catch (error) {
        console.error("Error fetching recent activities:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  return (
    <div className="p-8">
      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <h1 className="text-2xl font-bold mb-4">Recent Activities</h1>
          {recentActivities.length > 0 ? (
            <ul className="space-y-4">
              {recentActivities.map((activity) => (
                <li key={activity.id} className="border-b pb-4">
                  <h4 className="font-semibold text-lg">{activity.title}</h4>
                  <p>{activity.description}</p>
                  <p className="text-sm text-gray-500">Date: {activity.date}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p>No recent activities available.</p>
          )}
        </>
      )}
    </div>
  );
};

export default RecentActivities;
