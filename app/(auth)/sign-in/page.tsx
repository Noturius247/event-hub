"use client";

import Link from "next/link";
import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { ChevronRight } from "lucide-react";
import Image from "next/image";

import { auth, firestore } from "@/firebase/config";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";

const SignInPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSignIn = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (user.emailVerified) {
        const registrationData = localStorage.getItem("registrationData");
        const { firstName = "", lastName = "" } = registrationData ? JSON.parse(registrationData) : {};

        const userDocRef = doc(firestore, "users", user.uid);
        const userDoc = await getDoc(userDocRef);

        if (!userDoc.exists()) {
          await setDoc(userDocRef, { firstName, lastName, email: user.email, role: "user" });
        }

        router.push("/dashboard");
      } else {
        setError("Please verify your email before logging in.");
      }
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes("wrong-password")) setError("Incorrect password.");
        else if (error.message.includes("user-not-found")) setError("No account found with this email.");
        else setError("An unknown error occurred.");
      } else {
        setError("An unknown error occurred.");
      }
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-b from-transparent via-gray-100 to-transparent dark:via-gray-900 text-black dark:text-white transition-colors duration-300">
      {/* Sign-in Form */}
      <form
        onSubmit={handleSignIn}
        className="w-full max-w-md p-8 bg-white/50 dark:bg-black/30 border border-gray-300 dark:border-gray-600 border-opacity-30 backdrop-blur-md rounded-lg"
      >
        <div className="absolute top-4 right-4">
          <ModeToggle />
        </div>

        {/* Logo */}
        <Link href="/" passHref>
          <div className="w-full flex justify-center mb-6">
            <Image
              src="/logodark.svg"
              alt="Event Hub Logo"
              width={120}
              height={0}
              className="object-contain"
            />
          </div>
        </Link>

        {/* Title and Description */}
        <h3 className="text-2xl font-semibold text-center mb-4">Log In</h3>
        <p className="text-sm text-center text-gray-700 dark:text-gray-400 mb-6">
          Enter your registered account to access Event Hub.
        </p>

        {/* Email Field */}
        <div>
          <label htmlFor="email" className="text-sm block mb-2">
            Email
          </label>
          <input
            type="email"
            id="email"
            placeholder="juandelacruz@gmail.com"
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
        {error && <p className="text-sm text-red-600">{error}</p>}

        {/* Sign-In Button */}
        <Button
          type="submit"
          className="w-full py-3 text-white bg-primary hover:bg-primary-dark rounded-lg transition mt-4"
        >
          Sign In
        </Button>

        {/* Additional Links */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-700 dark:text-gray-400">
            Don&apos;t have an account?{" "}
            <Link href="/sign-up" className="text-primary hover:underline">
              Register here
            </Link>
          </p>
          <Link href="/sign-up">
            <div
              role="button"
              className="mt-4 inline-flex items-center justify-center w-10 h-10 bg-primary text-white rounded-full hover:bg-primary-dark transition"
            >
              <ChevronRight className="w-6 h-6" />
            </div>
          </Link>
        </div>
      </form>
    </div>
  );
};

export default SignInPage;
