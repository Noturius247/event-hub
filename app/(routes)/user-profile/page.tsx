"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes, deleteObject } from "firebase/storage";
import Image from "next/image";
import { FaUserCircle } from "react-icons/fa"; // Import a user icon from react-icons (or any icon library)

import { auth, firestore, storage } from "@/firebase/config";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/spinner";

const ProfilePage = () => {
  const [userData, setUserData] = useState<any | null>(null);
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [loading, setLoading] = useState(true);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null); // New state to show selected image

  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDoc = await getDoc(doc(firestore, "users", user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setUserData(data);
          setFirstName(data.firstName);
          setLastName(data.lastName);
          
          // Set profileImage as uploadphoto field from Firestore
          if (data.uploadphoto) {
            setProfileImage(data.uploadphoto); // Set the profile picture from Firestore
          }
        }
      } else {
        router.push("/sign-in");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  const handleSave = async () => {
    if (auth.currentUser) {
      const userRef = doc(firestore, "users", auth.currentUser.uid);
      await updateDoc(userRef, { firstName, lastName });
      setEditing(false);
    }
  };

  const handleProfileImageUpload = async (event: any) => {
    const file = event.target.files[0];
    if (!file) return;

    // Show the selected image immediately
    setSelectedImage(URL.createObjectURL(file));

    const storageRef = ref(storage, `profileImages/${auth.currentUser?.uid}`);
    try {
      // Upload the file to Firebase Storage
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      setProfileImage(downloadURL); // Set the state to display the uploaded image

      // Update the Firestore document with the new profile picture URL
      const userRef = doc(firestore, "users", auth.currentUser!.uid);
      await updateDoc(userRef, { uploadphoto: downloadURL });

    } catch (error) {
      console.error("Error uploading image:", error);
    }
  };

  const handleProfileImageDelete = async () => {
    const storageRef = ref(storage, `profileImages/${auth.currentUser?.uid}`);
    try {
      await deleteObject(storageRef);
      setProfileImage(null);

      // Remove the profile picture URL from Firestore
      const userRef = doc(firestore, "users", auth.currentUser!.uid);
      await updateDoc(userRef, { uploadphoto: "" });

    } catch (error) {
      console.error("Error deleting image:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center absolute inset-y-0 h-full w-full bg-background/80 z-50 md:pr-56">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-full flex justify-center items-center bg-gray-100 dark:bg-gray-900">
      <div className="relative w-full max-w-md p-8 border border-primary bg-white dark:bg-stone-950 rounded-lg shadow-lg backdrop-blur-lg">
        <div className="w-full flex justify-center mb-5">
          {selectedImage ? (
            <Image
              src={selectedImage}
              alt="Selected Profile Picture"
              width={100}
              height={100}
              className="rounded-full object-cover"
            />
          ) : profileImage ? (
            <div className="relative">
              <Image
                src={profileImage}
                alt="Profile Picture"
                width={100}
                height={100}
                className="rounded-full object-cover"
              />
              {/* Add delete button next to or below the profile image */}
              <button
                onClick={handleProfileImageDelete}
                className="mt-2 text-sm text-red-500 absolute right-0 top-0"
              >
                Delete Photo
              </button>
            </div>
          ) : (
            <FaUserCircle size={100} color="#888888" /> // Display user icon if no profile picture
          )}
        </div>

        <div className="mb-4 text-center">
          {profileImage ? (
            <button
              onClick={handleProfileImageDelete}
              className="text-sm text-red-500"
            >
              Delete Photo
            </button>
          ) : (
            <>
              <label htmlFor="profileImageUpload" className="sr-only">
                Upload Profile Image
              </label>
              <input
                type="file"
                id="profileImageUpload"
                accept="image/*" // Allows all image types (jpg, png, gif, etc.)
                onChange={handleProfileImageUpload}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white"
                title="Upload your profile picture"
              />
            </>
          )}
        </div>

        {editing ? (
          <form className="space-y-6">
            <div>
              <label
                htmlFor="firstName"
                className="block mb-2 text-sm font-medium text-primary dark:text-primary-foreground"
              >
                First Name
              </label>
              <input
                type="text"
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full p-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-foreground"
                placeholder="Enter your first name" // Accessibility: Add placeholder
              />
            </div>
            <div>
              <label
                htmlFor="lastName"
                className="block mb-2 text-sm font-medium text-primary dark:text-primary-foreground"
              >
                Last Name
              </label>
              <input
                type="text"
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full p-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-foreground"
                placeholder="Enter your last name" // Accessibility: Add placeholder
              />
            </div>

            <Button onClick={handleSave} className="w-full bg-primary text-white">
              Save Changes
            </Button>
          </form>
        ) : (
          <div className="space-y-4">
            <p className="text-center text-lg font-medium text-primary dark:text-primary-foreground">
              {userData?.firstName} {userData?.lastName}
            </p>
            <p className="text-center text-sm text-primary dark:text-primary-foreground">
              {auth.currentUser?.email}
            </p>
            <Button
              onClick={() => setEditing(true)}
              className="w-full bg-primary text-white"
            >
              Edit Profile
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
