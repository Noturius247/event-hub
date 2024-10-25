"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { Bar, Line, Pie } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement } from "chart.js";

import { auth } from "@/firebase/config";
import { Spinner } from "@/components/spinner";

// Register required Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement);

// Helper function to get CSS variables dynamically
const getCSSVariable = (variable: string): string => {
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
};

const DashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.push("/sign-in");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center absolute inset-y-0 h-full w-full bg-background/80 z-50">
        <Spinner size="lg" />
      </div>
    );
  }

  // Dynamically retrieve CSS variables for colors
  const primaryColor = getCSSVariable("--primary");
  const primaryHoverColor = getCSSVariable("--primary-hover");
  const secondaryColor = getCSSVariable("--secondary");
  const secondaryHoverColor = getCSSVariable("--secondary-hover");
  const purpleColor = getCSSVariable("--purple");
  const purpleHoverColor = getCSSVariable("--purple-hover");

  // Sample data for charts
  const barData = {
    labels: ["January", "February", "March", "April", "May", "June", "July"],
    datasets: [
      {
        label: "Monthly Sales",
        data: [300, 500, 400, 600, 700, 800, 900],
        backgroundColor: primaryColor, // Use dynamically extracted primary color
        borderColor: primaryHoverColor, // Use hover color for the border
      },
    ],
  };

  const lineData = {
    labels: ["January", "February", "March", "April", "May", "June", "July"],
    datasets: [
      {
        label: "Revenue Growth",
        data: [200, 400, 600, 800, 1000, 1200, 1400],
        borderColor: secondaryColor, // Use secondary color
        backgroundColor: secondaryHoverColor, // Fill color with hover state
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
        backgroundColor: [primaryColor, secondaryColor, purpleColor], // Use primary, secondary, and purple colors
        borderColor: [primaryHoverColor, secondaryHoverColor, purpleHoverColor], // Hover states for the border
      },
    ],
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Bar Chart */}
        <div className="shadow-lg rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-2">Monthly Sales</h2>
          <Bar data={barData} />
        </div>

        {/* Line Chart */}
        <div className="shadow-lg rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-2">Revenue Growth</h2>
          <Line data={lineData} />
        </div>

        {/* Pie Chart */}
        <div className="shadow-lg rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-2">Product Distribution</h2>
          <Pie data={pieData} />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
