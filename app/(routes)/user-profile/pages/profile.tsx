import React, { useState, useEffect } from "react";
import { FaUserCircle } from "react-icons/fa";
import Image from "next/image";
import { auth, firestore } from "@/firebase/config";
import { doc, getDoc, updateDoc } from "firebase/firestore";

const Profile = () => {
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [userData, setUserData] = useState<{
    firstName?: string;
    lastName?: string;
    profilePicture?: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          const userDoc = await getDoc(doc(firestore, "users", user.uid));
          const data = userDoc.data();
          setUserData(data || null);
          setProfileImage(data?.profilePicture || null);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleProfileImageUpdate = async (file: File) => {
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        if (auth.currentUser) {
          const userRef = doc(firestore, "users", auth.currentUser.uid);
          await updateDoc(userRef, { profilePicture: base64data });
          setProfileImage(base64data);
        }
      };
    } catch (error) {
      console.error("Error updating profile picture:", error);
    }
  };

  const handleRemoveProfileImage = async () => {
    try {
      if (auth.currentUser) {
        const userRef = doc(firestore, "users", auth.currentUser.uid);
        await updateDoc(userRef, { profilePicture: "" });
        setProfileImage(null);
      }
    } catch (error) {
      console.error("Error removing profile picture:", error);
    }
  };

  return (
    <div className="p-8">
      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <h1 className="text-2xl font-bold mb-4">Profile</h1>
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              {profileImage ? (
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
            <label className="cursor-pointer text-blue-600 hover:underline">
              Upload New Photo
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleProfileImageUpdate(file);
                  }
                }}
              />
            </label>
            {profileImage && (
              <button
                onClick={handleRemoveProfileImage}
                className="px-4 py-2 bg-red-500 text-white rounded-md shadow-md hover:scale-105"
              >
                Remove Photo
              </button>
            )}
            <h3 className="text-xl font-semibold">
              {userData?.firstName || "First Name"} {userData?.lastName || "Last Name"}
            </h3>
            <p className="text-sm text-gray-600">{auth.currentUser?.email}</p>
          </div>
        </>
      )}
    </div>
  );
};

export default Profile;
