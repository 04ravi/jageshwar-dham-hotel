import type { Metadata, Viewport } from "next";
import AdminLoginClient from "./AdminLoginClient";

export const metadata: Metadata = {
  title: "Admin Login | Jageshwar Stays",
  description: "Private staff admin login for Jageshwar Stays.",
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

export default function AdminLoginPage() {
  return <AdminLoginClient />;
}
