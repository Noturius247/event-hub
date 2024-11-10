"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import Image from "next/image";
import { FaUserCircle } from "react-icons/fa";

import { auth, firestore } from "@/firebase/config";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/spinner";

const UserProfile = () => {
  const [userData, setUserData] = useState<any | null>(null);
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [loading, setLoading] = useState(true);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        console.log("User is authenticated:", user.uid);
        const userDoc = await getDoc(doc(firestore, "users", user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setUserData(data);
          setFirstName(data.firstName);
          setLastName(data.lastName);
          
          if (data.profilePicture) {
            setProfileImage(data.profilePicture); // This will be a Base64 string
          }
        } else {
          console.error("User document does not exist in Firestore.");
        }
      } else {
        console.error("User is not authenticated. Redirecting to sign-in.");
        router.push("/sign-in");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  const handleSave = async () => {
    if (auth.currentUser) {
      const userRef = doc(firestore, "users", auth.currentUser.uid);
      console.log("Saving profile details:", { firstName, lastName });
      await updateDoc(userRef, { firstName, lastName });
      setEditing(false);
    } else {
      console.error("No authenticated user.");
    }
  };

  const handleProfileImageUpload = async () => {
    if (!selectedImage) {
      console.log("No file selected for upload.");
      return;
    }

    // Convert image to Base64
    const reader = new FileReader();
    reader.readAsDataURL(selectedImage);
    reader.onloadend = async () => {
      const base64data = reader.result as string;
      console.log("Base64 data created");

      try {
        // Update Firestore with Base64 string
        const userRef = doc(firestore, "users", auth.currentUser!.uid);
        await updateDoc(userRef, { profilePicture: base64data });

        // Update state and success message
        setProfileImage(base64data);
        setSelectedImage(null);
        setPreviewImage(null);

        setSuccessMessage("Profile photo updated successfully!");
        setTimeout(() => setSuccessMessage(null), 3000);
        console.log("Profile photo updated in Firestore.");
      } catch (error) {
        console.error("Error updating Firestore with Base64 image:", error);
      }
    };
    reader.onerror = (error) => {
      console.error("Error converting image to Base64:", error);
    };
  };

  const handleFileChange = (event: any) => {
    const file = event.target.files[0];
    if (file) {
      console.log("File selected for upload:", file.name);
      setSelectedImage(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleCancelUpload = () => {
    console.log("Upload canceled.");
    setSelectedImage(null);
    setPreviewImage(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center absolute inset-y-0 h-full w-full bg-background/80 z-50">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 dark:bg-gray-900 p-6">
      <div className="w-full max-w-md p-8 border border-primary bg-white dark:bg-stone-950 rounded-lg shadow-lg">
        
        <div className="w-full flex flex-col items-center mb-5">
          {previewImage ? (
            <Image
              src={previewImage}
              alt="Selected Profile Picture"
              width={100}
              height={100}
              className="rounded-full object-cover mb-4"
            />
          ) : profileImage ? (
            <Image
              src={profileImage}
              alt="Profile Picture"
              width={100}
              height={100}
              className="rounded-full object-cover"
            />
          ) : (
            <FaUserCircle size={100} color="#888888" />
          )}

          {selectedImage ? (
            <div className="flex space-x-2 mt-4">
              <Button onClick={handleProfileImageUpload} className="bg-primary text-white">
                Upload Photo
              </Button>
              <Button onClick={handleCancelUpload} className="bg-gray-300 text-gray-700">
                Cancel
              </Button>
            </div>
          ) : (
            <label
              htmlFor="profileImageUpload"
              className="w-full flex flex-col items-center mt-4 cursor-pointer"
            >
              <input
                type="file"
                id="profileImageUpload"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="text-primary text-sm font-medium p-2 bg-gray-200 rounded-full hover:bg-gray-300">
                Choose File
              </div>
            </label>
          )}
        </div>

        {/* Display Success Message */}
        {successMessage && (
          <div className="text-green-500 text-center mb-4">{successMessage}</div>
        )}

        {editing ? (
          <form className="space-y-6">
            <div>
              <label htmlFor="firstName" className="block mb-2 text-sm font-medium text-primary">
                First Name
              </label>
              <input
                type="text"
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full p-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-foreground"
                placeholder="Enter your first name"
              />
            </div>
            <div>
              <label htmlFor="lastName" className="block mb-2 text-sm font-medium text-primary">
                Last Name
              </label>
              <input
                type="text"
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full p-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-foreground"
                placeholder="Enter your last name"
              />
            </div>
            <Button onClick={handleSave} className="w-full bg-primary text-white">
              Save Changes
            </Button>
          </form>
        ) : (
          <div className="space-y-4">
            <p className="text-center text-lg font-medium text-primary">
              {userData?.firstName} {userData?.lastName}
            </p>
            <p className="text-center text-sm text-primary">
              {auth.currentUser?.email}
            </p>
            <Button onClick={() => setEditing(true)} className="w-full bg-primary text-white">
              Edit Profile
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
