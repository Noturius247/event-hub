"use client";

import Link from "next/link";
import { useState, FormEvent } from "react";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from "firebase/auth";
import { ChevronLeft } from "lucide-react";
import Image from "next/image";

import { auth } from "@/firebase/config";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";

const SignUpPage = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleSignUp = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      await sendEmailVerification(user);

      localStorage.setItem(
        "registrationData",
        JSON.stringify({
          firstName,
          lastName,
          email,
        })
      );

      setMessage(
        "Registration successful! Please check your email for verification."
      );

      setFirstName("");
      setLastName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes("email-already-in-use")) {
          setError("Email is already in use.");
        } else if (error.message.includes("weak-password")) {
          setError("Password should be at least 6 characters.");
        } else {
          setError("An error occurred: " + error.message);
        }
      } else {
        setError("An unknown error occurred.");
      }
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 dark:bg-gray-900 text-black dark:text-white transition-colors duration-300">
      {/* Registration Form */}
      <form
        onSubmit={handleSignUp}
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
        <h3 className="text-2xl font-semibold text-center mb-4">Sign Up</h3>
        <p className="text-sm text-center text-gray-700 dark:text-gray-400 mb-6">
          Please fill out the form to create an account.
        </p>

        {/* First Name Field */}
        <div>
          <label htmlFor="firstName" className="text-sm block mb-2">
            First Name
          </label>
          <input
            type="text"
            id="firstName"
            placeholder="Juan"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Last Name Field */}
        <div>
          <label htmlFor="lastName" className="text-sm block mb-2">
            Last Name
          </label>
          <input
            type="text"
            id="lastName"
            placeholder="Dela Cruz"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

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

        {/* Confirm Password Field */}
        <div>
          <label htmlFor="confirmPassword" className="text-sm block mb-2">
            Confirm Password
          </label>
          <input
            type="password"
            id="confirmPassword"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Error and Message */}
        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-green-600">{message}</p>}

        {/* Submit Button */}
        <Button
          type="submit"
          className="w-full py-3 text-white bg-primary hover:bg-primary-dark rounded-lg transition mt-4"
        >
          Sign Up
        </Button>

        {/* Additional Links */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-700 dark:text-gray-400">
            Already have an account?{" "}
            <Link href="/sign-in" className="text-primary hover:underline">
              Log in here
            </Link>
          </p>
          <Link href="/sign-in">
            <div
              role="button"
              className="mt-4 inline-flex items-center justify-center w-10 h-10 bg-primary text-white rounded-full hover:bg-primary-dark transition"
            >
              <ChevronLeft className="w-6 h-6" />
            </div>
          </Link>
        </div>
      </form>
    </div>
  );
};

export default SignUpPage;
