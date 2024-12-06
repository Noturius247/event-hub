import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, firestore } from "@/firebase/config";

// Shared user type
type AuthenticatedUser = {
  uid: string;
  email: string;
  role: string;
};

// Authenticate user (for user login)
export const authenticateUser = async (email: string, password: string): Promise<AuthenticatedUser> => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  if (!user.email) throw new Error("Email is missing from the authenticated user.");
  if (!user.emailVerified) throw new Error("Please verify your email before logging in.");

  const userDocRef = doc(firestore, "users", user.uid);
  const userDoc = await getDoc(userDocRef);

  if (!userDoc.exists()) throw new Error("User data not found in the database.");

  const userData = userDoc.data();
  if (!userData || userData.role !== "user") throw new Error("Access denied. This account does not have user access.");

  return { uid: user.uid, email: user.email, role: userData.role };
};

// Authenticate admin (for admin login)
export const authenticateAdmin = async (email: string, password: string): Promise<AuthenticatedUser> => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  if (!user.email) throw new Error("Email is missing from the authenticated user.");
  if (!user.emailVerified) throw new Error("Please verify your email before logging in.");

  const userDocRef = doc(firestore, "users", user.uid);
  const userDoc = await getDoc(userDocRef);

  if (!userDoc.exists()) throw new Error("Admin data not found in the database.");

  const userData = userDoc.data();
  if (!userData || userData.role !== "admin") throw new Error("Access denied. This account does not have admin access.");

  return { uid: user.uid, email: user.email, role: userData.role };
};
