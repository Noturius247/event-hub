"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ArcElement,
} from "chart.js";
import { Bar, Line, Pie } from "react-chartjs-2";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/firebase/config";
import { LayoutDashboard } from "lucide-react";
import { Spinner } from "@/components/spinner";
import { Heading } from "@/app/(routes)/_components/heading";
import { useTheme } from "next-themes";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const DashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { theme } = useTheme();
  const chartRef = useRef<ChartJS | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.push("/sign-in");
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    // Cleanup the chart instance if it exists
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, []);

  const chartColors = {
    light: { primary: "#007bff", secondary: "#6c757d", tertiary: "#28a745" },
    dark: { primary: "#00f5d4", secondary: "#9b5de5", tertiary: "#f15bb5" },
  };

  const colors = theme === "dark" ? chartColors.dark : chartColors.light;

  const barData = {
    labels: ["January", "February", "March", "April", "May", "June", "July"],
    datasets: [
      {
        label: "Monthly Sales",
        data: [300, 500, 400, 600, 700, 800, 900],
        backgroundColor: colors.primary,
        borderColor: colors.secondary,
        borderWidth: 1,
      },
    ],
  };

  const lineData = {
    labels: ["January", "February", "March", "April", "May", "June", "July"],
    datasets: [
      {
        label: "Revenue Growth",
        data: [100, 200, 150, 300, 250, 400, 350],
        borderColor: colors.tertiary,
        backgroundColor: "transparent",
        tension: 0.4,
      },
    ],
  };

  const pieData = {
    labels: ["Electronics", "Groceries", "Clothing", "Accessories"],
    datasets: [
      {
        label: "Sales Distribution",
        data: [40, 25, 20, 15],
        backgroundColor: [
          colors.primary,
          colors.secondary,
          colors.tertiary,
          "#f87171",
        ],
        borderColor: "#fff",
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
  };

  return (
    <div
      className={`relative p-6 min-h-screen ${
        theme === "dark"
          ? "bg from-gray-900 via-black to-gray-900 text-white"
          : "bg from-white via-gray-100 to-white text-black"
      }`}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-opacity-50 bg-black">
          <Spinner size="lg" />
        </div>
      )}
      <div
        className={`relative transition-all duration-300 ${
          loading ? "blur-md opacity-50" : "blur-none opacity-100"
        }`}
      >
        <div className="relative z-10 flex items-center justify-between mb-6">
          <div className="flex items-center gap-x-3">
            <LayoutDashboard
              className={`w-12 h-12 ${
                theme === "dark" ? "text-blue-500" : "text-blue-500"
              }`}
            />
            <div>
              <h1 className="text-4xl font-bold text-blue-800 dark:text-white">
                Admin Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                Insights into your events and performance.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="shadow-xl rounded-lg p-4 bg-gray-200 dark:bg-gray-800">
            <h3
              className={`text-lg font-bold ${
                theme === "dark" ? "text-cyan-400" : "text-blue-500"
              }`}
            >
              Monthly Sales (Bar Chart)
            </h3>
            <div className="h-64">
              <Bar data={barData} options={chartOptions} />
            </div>
          </div>
          <div className="shadow-xl rounded-lg p-4 bg-gray-200 dark:bg-gray-800">
            <h3
              className={`text-lg font-bold ${
                theme === "dark" ? "text-cyan-400" : "text-blue-500"
              }`}
            >
              Revenue Growth (Line Chart)
            </h3>
            <div className="h-64">
              <Line data={lineData} options={chartOptions} />
            </div>
          </div>
          <div className="shadow-xl rounded-lg p-4 bg-gray-200 dark:bg-gray-800">
            <h3
              className={`text-lg font-bold ${
                theme === "dark" ? "text-cyan-400" : "text-blue-500"
              }`}
            >
              Sales Distribution (Pie Chart)
            </h3>
            <div className="h-64">
              <Pie data={pieData} options={chartOptions} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
