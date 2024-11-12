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
        const userDoc = await getDoc(doc(firestore, "users", user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setUserData(data);
          setFirstName(data.firstName);
          setLastName(data.lastName);
          if (data.profilePicture) setProfileImage(data.profilePicture);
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

  const handleProfileImageUpload = async () => {
    if (!selectedImage) return;
    const reader = new FileReader();
    reader.readAsDataURL(selectedImage);
    reader.onloadend = async () => {
      const base64data = reader.result as string;
      const userRef = doc(firestore, "users", auth.currentUser!.uid);
      await updateDoc(userRef, { profilePicture: base64data });
      setProfileImage(base64data);
      setSelectedImage(null);
      setPreviewImage(null);
      setSuccessMessage("Profile photo updated successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);
    };
  };

  const handleFileChange = (event: any) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleDeletePhoto = async () => {
    if (auth.currentUser) {
      const userRef = doc(firestore, "users", auth.currentUser.uid);
      await updateDoc(userRef, { profilePicture: "" });
      setProfileImage(null);
      setSelectedImage(null);
      setPreviewImage(null);
      setSuccessMessage("Profile photo deleted successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);
    }
  };

  const handleCancelUpload = () => {
    setSelectedImage(null);
    setPreviewImage(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-gray-100 dark:bg-gray-900 p-6 space-y-6">
      <div className="relative w-full max-w-md">
        {/* Spinner overlay for loading */}
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70 z-50">
            <Spinner size="lg" />
          </div>
        )}

        {/* Profile Section */}
        <div className={`p-6 bg-white dark:bg-stone-950 rounded-lg shadow-lg space-y-4 ${loading ? "blur-sm" : ""}`}>
          <div className="flex flex-col items-center space-y-4">
            {previewImage ? (
              <Image
                src={previewImage}
                alt="Selected Profile Picture"
                width={80}
                height={80}
                className="rounded-full object-cover"
              />
            ) : profileImage ? (
              <Image
                src={profileImage}
                alt="Profile Picture"
                width={80}
                height={80}
                className="rounded-full object-cover"
              />
            ) : (
              <FaUserCircle size={80} color="#888888" />
            )}

            {editing && (
              <div className="flex flex-col items-center space-y-2">
                <label
                  htmlFor="profileImageUpload"
                  className="text-primary text-sm font-medium p-2 bg-gray-200 rounded-full hover:bg-gray-300 cursor-pointer"
                >
                  Choose File
                  <input
                    type="file"
                    id="profileImageUpload"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                {selectedImage && (
                  <div className="flex space-x-2">
                    <Button onClick={handleProfileImageUpload} className="bg-primary text-white">
                      Upload Photo
                    </Button>
                    <Button onClick={handleCancelUpload} className="bg-gray-300 text-gray-700">
                      Cancel
                    </Button>
                  </div>
                )}
                {profileImage && !selectedImage && (
                  <Button onClick={handleDeletePhoto} className="bg-red-500 text-white">
                    Delete Photo
                  </Button>
                )}
              </div>
            )}
          </div>

          {successMessage && <p className="text-center text-green-500">{successMessage}</p>}

          {editing ? (
            <form className="space-y-4">
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First Name"
                className="w-full p-2 border rounded focus:ring-primary"
              />
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last Name"
                className="w-full p-2 border rounded focus:ring-primary"
              />
              <Button onClick={handleSave} className="w-full bg-primary text-white">
                Save
              </Button>
            </form>
          ) : (
            <div className="space-y-4 text-center">
              <p className="text-lg font-semibold">{firstName} {lastName}</p>
              <p className="text-gray-600">{auth.currentUser?.email}</p>
              <Button onClick={() => setEditing(true)} className="w-full bg-primary text-white">
                Edit Profile
              </Button>
            </div>
          )}
        </div>

        {/* Account Status Section */}
        <div className={`p-6 mt-6 bg-white dark:bg-stone-950 rounded-lg shadow-lg space-y-4 ${loading ? "blur-sm" : ""}`}>
          <h3 className="text-lg font-semibold">My xPay Accounts</h3>
          <div className="flex justify-between items-center">
            <p>Active Account</p>
            <Button className="bg-red-500 text-white rounded-full px-4">Block Account</Button>
          </div>
          <div className="flex justify-between items-center">
            <p>Blocked Account</p>
            <Button className="bg-green-500 text-white rounded-full px-4">Unblock Account</Button>
          </div>
        </div>

        {/* Bills Section */}
        <div className={`p-6 mt-6 bg-white dark:bg-stone-950 rounded-lg shadow-lg space-y-4 ${loading ? "blur-sm" : ""}`}>
          <h3 className="text-lg font-semibold">My Bills</h3>
          <div className="flex justify-between items-center">
            <p>Phone Bill</p>
            <span className="text-green-500">Bill Paid</span>
          </div>
          <div className="flex justify-between items-center">
            <p>Internet Bill</p>
            <span className="text-red-500">Not Paid</span>
          </div>
          <div className="flex justify-between items-center">
            <p>House Rent</p>
            <span className="text-green-500">Bill Paid</span>
          </div>
          <div className="flex justify-between items-center">
            <p>Income Tax</p>
            <span className="text-green-500">Bill Paid</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
