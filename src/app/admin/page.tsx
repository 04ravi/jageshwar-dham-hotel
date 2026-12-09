import type { Metadata, Viewport } from "next";
import AdminDashboardClient from "./AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Dashboard | Jageshwar Stays",
  description: "Private staff admin dashboard for Jageshwar Stays.",
  manifest: "/admin-manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Jageshwar Admin",
    statusBarStyle: "black-translucent",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export const viewport: Viewport = {
  themeColor: "#0B2B20",
  colorScheme: "dark light",
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
