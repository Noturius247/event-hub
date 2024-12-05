"use client";
import { sendEmailVerification, updateEmail, reauthenticateWithCredential, EmailAuthProvider, User } from "firebase/auth";
import React, { useState, useEffect } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { firestore } from "@/firebase/config";

interface AccountProps {
  user: User | null;
  userName: string | null;
  setUserName: React.Dispatch<React.SetStateAction<string | null>>;
}

export const Account: React.FC<AccountProps> = ({ user, userName, setUserName }) => {
  const [firstName, setFirstName] = useState<string>(userName?.split(" ")[0] || "");
  const [lastName, setLastName] = useState<string>(userName?.split(" ")[1] || "");
  const [currentEmail, setCurrentEmail] = useState<string>(user?.email || "");
  const [newEmail, setNewEmail] = useState<string>("");
  const [currentPassword, setCurrentPassword] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (user?.email) {
      setCurrentEmail(user.email);
    }
  }, [user]);

  const validateEmail = (email: string) => {
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    return emailRegex.test(email);
  };

  const handleSaveChanges = async () => {
    if (user) {
      setIsSubmitting(true);
      try {
        const userRef = doc(firestore, "users", user.uid);
        await updateDoc(userRef, {
          firstName,
          lastName,
        });
        setUserName(`${firstName} ${lastName}`);
        setMessage("Profile updated successfully.");
        setError(null);
      } catch (error) {
        setError("Failed to update profile.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleSendVerificationEmail = async () => {
    if (!newEmail) {
      setError("Please provide a new email.");
      return;
    }

    if (!validateEmail(newEmail)) {
      setError("Please provide a valid new email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (user && user.email && currentPassword) {
        // Step 1: Reauthenticate the user with their current email and password
        const credential = EmailAuthProvider.credential(user.email, currentPassword);
        await reauthenticateWithCredential(user, credential);

        // Step 2: Update the email address to the new email (this will make it the "current" email)
        await updateEmail(user, newEmail);

        // Step 3: Send the verification email to the new email
        await sendEmailVerification(user);

        // Step 4: Inform the user to verify the new email address
        setVerificationSent(true);
        setMessage("Verification email sent to the new email address. Please verify it.");
        setError(null);
      } else {
        setError("Please provide your current password to proceed.");
      }
    } catch (error) {
      console.error("Error during email change process", error);
      setError("Failed to send verification email.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteEmailChange = async () => {
    if (!verificationSent) {
      setError("Please verify the new email address before completing the change.");
      return;
    }

    if (!currentPassword) {
      setError("Please provide your current password to proceed.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (user && user.email) {
        // Step 1: Reauthenticate the user with their current email and password
        const credential = EmailAuthProvider.credential(user.email, currentPassword);
        await reauthenticateWithCredential(user, credential);

        // Step 2: Update the email to the new email address
        await updateEmail(user, newEmail);

        // Step 3: Update Firestore with the new email
        const userRef = doc(firestore, "users", user.uid);
        await updateDoc(userRef, { email: newEmail });

        // Update UI state
        setCurrentEmail(newEmail);
        setNewEmail("");
        setCurrentPassword("");
        setVerificationSent(false);
        setMessage("Email successfully updated!");
        setError(null);
      } else {
        setError("No user is currently signed in.");
      }
    } catch (error) {
      console.error("Error completing email change", error);
      setError("Failed to complete email change. Please try again.");
    } finally {
      setIsSubmitting(false); // Enable button after submission
    }
  };

  return (
    <div className="bg-gray-200 dark:bg-gray-800 p-6 rounded-lg shadow-lg">
      <h3 className="text-xl font-bold mb-4">Account Information</h3>

      {/* Update first name and last name */}
      <div>
        <label htmlFor="firstName">First Name</label>
        <input
          id="firstName"
          type="text"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="w-full p-2 rounded-lg bg-gray-100 dark:bg-gray-700"
        />
      </div>
      <div className="mt-4">
        <label htmlFor="lastName">Last Name</label>
        <input
          id="lastName"
          type="text"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="w-full p-2 rounded-lg bg-gray-100 dark:bg-gray-700"
        />
      </div>
      <div className="mt-4 flex space-x-4">
        <button
          onClick={handleSaveChanges}
          className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg"
          disabled={isSubmitting}
        >
          {isSubmitting ? "" : "Save Changes"}
        </button>
      </div>

      {/* Change email section */}
      <div className="mt-8 bg-gray-300 dark:bg-gray-700 p-6 rounded-lg">
        <h4 className="text-lg font-bold mb-4">Change Email</h4>
        <div>
          <label htmlFor="currentEmail">Current Email</label>
          <input
            id="currentEmail"
            type="email"
            value={currentEmail}
            disabled
            className="w-full p-2 rounded-lg bg-gray-100 dark:bg-gray-700"
          />
        </div>
        <div className="mt-4">
          <label htmlFor="newEmail">New Email</label>
          <input
            id="newEmail"
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="w-full p-2 rounded-lg bg-gray-100 dark:bg-gray-700"
          />
        </div>
        <div className="mt-4">
          <label htmlFor="currentPassword">Current Password</label>
          <input
            id="currentPassword"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full p-2 rounded-lg bg-gray-100 dark:bg-gray-700"
          />
        </div>
        {error && <p className="text-red-500 mt-2">{error}</p>}
        {message && <p className="text-green-500 mt-2">{message}</p>}

        <div className="mt-4 flex space-x-4">
          <button
            onClick={handleSendVerificationEmail}
            className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg"
            disabled={isSubmitting}
          >
            {isSubmitting ? "" : "Send Verification Email"}
          </button>
          {verificationSent && (
            <button
              onClick={handleCompleteEmailChange}
              className="bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? "" : "Finalize Email Change"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
