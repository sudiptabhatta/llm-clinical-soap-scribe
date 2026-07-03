import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

// Register the Chart.js building blocks used across the dashboard once.
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const CHART_COLORS = {
  blue: "#0284c7",
  blueFill: "rgba(2, 132, 199, 0.15)",
  green: "#16a34a",
  red: "#dc2626",
  indigo: "#6366f1",
  purple: "#9333ea",
  orange: "#ea580c",
  amber: "#f59e0b",
  teal: "#0d9488",
  palette: [
    "#0284c7",
    "#9333ea",
    "#16a34a",
    "#ea580c",
    "#f59e0b",
    "#0d9488",
    "#dc2626",
    "#6366f1",
  ],
};

export default ChartJS;
