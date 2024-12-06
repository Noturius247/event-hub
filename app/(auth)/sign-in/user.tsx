"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authenticateUser } from "@/app/(auth)/sign-in/authService";
import { signOut } from "firebase/auth";
import { collection, addDoc } from "firebase/firestore";
import { auth, db } from "@/firebase/config"; // Import your Firebase config
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";

const UserLoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignIn = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!email || !password) {
        throw new Error("Email and password fields cannot be empty.");
      }

      const user = await authenticateUser(email, password);

      if (user.role !== "user") {
        throw new Error("Access denied. This account does not have user access.");
      }

      // Log successful login to Firestore
      await addDoc(collection(db, "loginHistory"), {
        email: user.email,
        timestamp: new Date().toISOString(),
        status: "success",
        role: "user",
      });

      // Redirect to dashboard
      router.push("/dashboard");
    } catch (err: any) {
      // Log failed login attempt to Firestore
      await addDoc(collection(db, "loginHistory"), {
        email,
        timestamp: new Date().toISOString(),
        status: "failure",
        error: err.message || "Unknown error",
      });

      // Error handling
      if (err.code === "auth/invalid-email") {
        setError("Invalid email format. Please provide a valid email.");
      } else if (err.code === "auth/user-not-found") {
        setError("No account found with this email. Please register.");
      } else if (err.code === "auth/wrong-password") {
        setError("Incorrect password. Please try again.");
      } else if (err.code === "auth/network-request-failed") {
        setError("Network error. Please check your internet connection.");
      } else if (err.message === "Access denied. This account does not have user access.") {
        setError(err.message);
      } else {
        setError(err.message || "An unknown error occurred. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      signOut(auth)
        .then(() => {
          console.log("User logged out successfully");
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

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        router.push("/user-dashboard");
      }
    });

    return () => unsubscribe();
  }, [router]);

  return (
    <div className="min-h-screen flex justify-center items-center bg-transparent text-black dark:text-white transition-colors duration-300">
      <form
        onSubmit={handleSignIn}
        className="w-full max-w-lg p-6 bg-white/50 dark:bg-black/30 border border-gray-300 dark:border-gray-600 border-opacity-30 backdrop-blur-md rounded-lg"
      >
        {/* Back Button */}
        <div className="absolute top-4 left-4">
          <button
            type="button"
            onClick={() => router.push("/")}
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

        <h3 className="text-2xl font-semibold text-center mb-4">User Log In</h3>
        <p className="text-sm text-center text-gray-700 dark:text-gray-400 mb-6">
          Log in to access your Event Hub account.
        </p>

        {/* Email Field */}
        <div>
          <label htmlFor="email" className="text-sm block mb-2">
            Email
          </label>
          <input
            type="email"
            id="email"
            placeholder="example@example.com"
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

        {/* Register Link */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-700 dark:text-gray-400">
            Don&apos;t have an account?{" "}
            <Link href="/sign-up" className="text-primary hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
};

export default UserLoginPage;
