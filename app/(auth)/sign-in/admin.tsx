"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, User } from "firebase/auth"; 
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import { auth, firestore } from "@/firebase/config";

export default function Page() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignIn = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    let isMounted = true; // Flag to check if the component is still mounted

    try {
      console.log("Attempting sign-in with email:", email);

      // Sign in the admin using Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const admin = userCredential.user as User;

      console.log("Admin signed in:", admin);

      if (admin.emailVerified) {
        console.log("Email verified:", admin.emailVerified);

        // Fetch the role from Firestore
        const userDocRef = doc(firestore, "users", admin.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          console.log("User data from Firestore:", userData);

          if (userData?.role === "admin") {
            console.log("Redirecting to admin dashboard...");
            if (isMounted) {
              // Push to the admin dashboard route after successful login
              router.push("/dashboard/admin-dashboard"); // Ensure correct path
            }
          } else {
            setError("Access denied. This account does not have admin access.");
          }
        } else {
          setError("User data not found.");
        }
      } else {
        setError("Please verify your email before logging in.");
      }
    } catch (err: any) {
      console.error("Error during sign-in:", err);

      if (err.code === "auth/invalid-email") {
        setError("Invalid email format. Please provide a valid email.");
      } else if (err.code === "auth/user-not-found") {
        setError("No account found with this email. Please register.");
      } else if (err.code === "auth/wrong-password") {
        setError("Incorrect password. Please try again.");
      } else if (err.code === "auth/network-request-failed") {
        setError("Network error. Please check your internet connection.");
      } else {
        setError(err.message || "An unknown error occurred.");
      }
    } finally {
      setLoading(false);
    }

    // Cleanup function to set isMounted to false when the component unmounts
    return () => {
      isMounted = false;
    };
  };

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      signOut(auth)
        .then(() => {
          console.log("Admin logged out successfully");
        })
        .catch((err) => {
          console.error("Error logging out:", err);
        });
      event.returnValue = "Are you sure you want to leave?";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  return (
    <div className="min-h-screen flex justify-center items-center bg-transparent text-black dark:text-white transition-colors duration-300">
      <form
        onSubmit={handleSignIn}
        className="w-full max-w-lg p-6 bg-transparent border border-gray-300 dark:border-gray-600 border-opacity-30 backdrop-blur-md rounded-lg"
      >
        {/* Back Button */}
        <div className="absolute top-4 left-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg p-2"
            aria-label="Go back"
          >
            Back
          </button>
        </div>

        {/* Mode Toggle */}
        <div className="absolute top-4 right-4">
          <ModeToggle />
        </div>

        {/* Logo */}
        <Link href="/" passHref>
          <div className="w-full flex justify-center mb-6" aria-label="Go to Home">
            <Image
              src="/logodark.svg"
              alt="Event Hub Logo"
              width={120}
              height={0}
              className="object-contain"
            />
          </div>
        </Link>

        <h3 className="text-2xl font-semibold text-center mb-4">Admin Log In</h3>
        <p className="text-sm text-center text-gray-700 dark:text-gray-400 mb-6">
          Log in to access your Event Hub Admin Dashboard.
        </p>

        {/* Email Field */}
        <div>
          <label htmlFor="email" className="text-sm block mb-2">
            Email
          </label>
          <input
            type="email"
            id="email"
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Password Field */}
        <div>
          <label htmlFor="password" className="text-sm block mb-2">
            Password
          </label>
          <input
            type="password"
            id="password"
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Error Message */}
        {error && <p className="text-sm text-red-600 mt-2">{error}</p>}

        {/* Sign-In Button */}
        <Button
          type="submit"
          className="w-full py-3 text-white bg-primary hover:bg-primary-dark rounded-lg transition mt-4"
          disabled={loading}
        >
          {loading ? "Signing In..." : "Sign In"}
        </Button>
      </form>
    </div>
  );
}
