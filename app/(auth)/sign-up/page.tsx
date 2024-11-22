"use client";

import Link from "next/link";
import { useState, FormEvent } from "react";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from "firebase/auth";
import { ChevronLeft } from "lucide-react";
import Image from "next/image"; // Import Image component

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

      // Temporarily store user data in local storage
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

      // Clear form fields
      setFirstName("");
      setLastName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      if (error instanceof Error) {
        // Provide more specific error messages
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
    <div className="min-h-full flex justify-center items-center bg-gray-100 dark:bg-gray-900">
      <div className="relative w-full max-w-md p-8 border border-primary bg-white dark:bg-stone-950  bg-opacity-50  dark:bg-opacity-50 rounded-lg shadow-lg backdrop-blur-lg">{/* Matched structure with Sign In page */}
        <div className="absolute top-4 right-4">
          <ModeToggle />
        </div>

        {/* Logo placed above the form */}
        <Link href="/">
          <div className="w-full flex justify-center mb-5">
            <Image src="/logodark.svg" alt="Event Hub Logo" width={200} height={60} className="object-contain" /> {/* Adjusted size to fit panel */}
          </div>
        </Link>

        <h3 className="w-full text-3xl font-normal text-center mb-2 ] *: text-primary dark:text-primary-foreground font-roboto">
          Registration Form
        </h3>
        <p className="w-full text-s font-extralight text-center text-primary dark:text-primary-foreground font-roboto mb-4">
          Please fill out the form to register an account.
        </p>

        <form onSubmit={handleSignUp} className="space-y-6">
          <div>
            <label htmlFor="firstName" className="text-sm font-medium block mb-2 text-primary dark:text-primary-foreground">
              First Name
            </label>
            <input
              type="text"
              id="firstName"
              placeholder="Juan"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              className="border-2 outline-none sm:text-sm rounded-lg focus:primary-foreground block w-full p-2.5 border-primary focus:border-primary-foreground placeholder-gray-400 text-gray-900 dark:text-gray-300"
            />
          </div>
          <div>
            <label htmlFor="lastName" className="text-sm font-medium block mb-2 text-primary dark:text-primary-foreground">
              Last Name
            </label>
            <input
              type="text"
              id="lastName"
              placeholder="Dela Cruz"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              className="border-2 outline-none sm:text-sm rounded-lg focus:primary-foreground block w-full p-2.5 border-primary focus:border-primary-foreground placeholder-gray-400 text-gray-900 dark:text-gray-300"
            />
          </div>
          <div>
            <label htmlFor="email" className="text-sm font-medium block mb-2 text-primary dark:text-primary-foreground">
              Email
            </label>
            <input
              type="email"
              id="email"
              placeholder="juandelacruz@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border-2 outline-none sm:text-sm rounded-lg focus:primary-foreground block w-full p-2.5 border-primary focus:border-primary-foreground placeholder-gray-400 text-gray-900 dark:text-gray-300"
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium block mb-2 text-primary dark:text-primary-foreground">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="border-2 outline-none sm:text-sm rounded-lg focus:primary-foreground block w-full p-2.5 border-primary focus:border-primary-foreground text-gray-900 dark:text-gray-300"
            />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="text-sm font-medium block mb-2 text-primary dark:text-primary-foreground">
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="border-2 outline-none sm:text-sm rounded-lg focus:primary-foreground block w-full p-2.5 border-primary focus:border-primary-foreground text-gray-900 dark:text-gray-300"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          {message && <p className="text-green-500 text-sm">{message}</p>}
          <Button type="submit" className="w-full flex justify-center bg-primary">
            Sign Up
          </Button>
        </form>

        <div className="flex flex-col items-center space-y-2 mt-6">
          <p className="text-sm font-medium text-primary dark:text-primary-foreground">
            Already have an account?{" "}
            <Link href="/sign-in" className="text-primary dark:text-primary-foreground hover:underline">
              Login here
            </Link>
          </p>
          <Link href="/sign-in">
            <div role="button" className="h-8 w-8 text-primary rounded-sm hover:bg-primary-foreground hover:text-white">
              <ChevronLeft className="h-8 w-8" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
