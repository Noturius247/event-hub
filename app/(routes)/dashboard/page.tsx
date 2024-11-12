"use client";

// Imports
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation"; // Ensure you're importing the correct router
import { onAuthStateChanged } from "firebase/auth";
import { LayoutDashboard } from "lucide-react";
import { Bar, Line, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from "chart.js";
import { auth } from "@/firebase/config";
import { Spinner } from "@/components/spinner";
import { Heading } from "@/app/(routes)/_components/heading";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

// Helper function for CSS variables
const getCSSVariable = (variable: string): string => {
  if (typeof window === "undefined") return ""; // Ensure safe access in SSR
  return getComputedStyle(document.documentElement)
    .getPropertyValue(variable)
    .trim();
};

const DashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined") { // Ensure we're in a client-side environment
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (!user) {
          router.push("/sign-in");
        } else {
          setLoading(false);
        }
      });

      return () => unsubscribe();
    }
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center absolute inset-y-0 h-full w-full bg-background/80 z-50">
        <Spinner size="lg" />
      </div>
    );
  }

  // CSS variables
  const primaryColor = getCSSVariable("--primary") || "#3182CE";
  const primaryHoverColor = getCSSVariable("--primary-hover") || "#2B6CB0";
  const secondaryColor = getCSSVariable("--secondary") || "#48BB78";
  const secondaryHoverColor = getCSSVariable("--secondary-hover") || "#38A169";
  const purpleColor = getCSSVariable("--purple") || "#805AD5";
  const purpleHoverColor = getCSSVariable("--purple-hover") || "#6B46C1";

  // Chart data configurations
  const barData = {
    labels: ["January", "February", "March", "April", "May", "June", "July"],
    datasets: [
      {
        label: "Monthly Sales",
        data: [300, 500, 400, 600, 700, 800, 900],
        backgroundColor: primaryColor,
        borderColor: primaryHoverColor,
        borderWidth: 1,
      },
    ],
  };

  const lineData = {
    labels: ["January", "February", "March", "April", "May", "June", "July"],
    datasets: [
      {
        label: "Revenue Growth",
        data: [200, 400, 600, 800, 1000, 1200, 1400],
        borderColor: secondaryColor,
        backgroundColor: secondaryHoverColor,
        fill: true,
      },
    ],
  };

  const pieData = {
    labels: ["Product A", "Product B", "Product C"],
    datasets: [
      {
        label: "Product Distribution",
        data: [300, 200, 100],
        backgroundColor: [primaryColor, secondaryColor, purpleColor],
        borderColor: [primaryHoverColor, secondaryHoverColor, purpleHoverColor],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div>
      <div className="flex items-center gap-x-3 mr-auto pl-4">
        <LayoutDashboard className="w-10 h-10 text-primary" />
        <Heading title="Dashboard" description="Recent and Upcoming Events." />
      </div>
      <div className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="shadow-lg rounded-lg p-4">
            <Bar data={barData} options={{ maintainAspectRatio: false }} />
          </div>
          <div className="shadow-lg rounded-lg p-4">
            <Line data={lineData} options={{ maintainAspectRatio: false }} />
          </div>
          <div className="shadow-lg rounded-lg p-4">
            <Pie data={pieData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
